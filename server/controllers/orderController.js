import Cart from "../models/Cart.js";
import Order from "../models/Order.js";

export const checkout = async (req, res) => {
  try {
    const { shippingAddress, phone } = req.body;

    if (!shippingAddress || !phone) {
      return res.status(400).json({ message: "shippingAddress and phone are required" });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // ✅ Stock check
    for (const item of cart.items) {
      const product = item.product;
      if (!product) {
        return res.status(400).json({ message: "A product in cart no longer exists" });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for ${product.title}. Available: ${product.stock}`,
        });
      }
    }

    // build order items + total
    const items = cart.items.map((i) => ({
      product: i.product._id,
      title: i.product.title,
      price: i.product.price,
      quantity: i.quantity,
    }));

    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // ✅ Stock decrement
    for (const item of cart.items) {
      item.product.stock = item.product.stock - item.quantity;
      await item.product.save();
    }

    const order = await Order.create({
      user: req.user.id,
      items,
      totalAmount,
      shippingAddress,
      phone,
    });

    // clear cart after checkout
    cart.items = [];
    await cart.save();

    // ✅ populate user for frontend (optional)
    const createdOrder = await Order.findById(order._id);

    res.status(201).json({ message: "Order placed ✅", order: createdOrder });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

export const myOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = ["Pending", "Shipped", "Delivered"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    await order.save();

    res.json({ message: "Status updated ✅", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
