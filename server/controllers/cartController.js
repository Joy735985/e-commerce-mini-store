import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// GET /api/cart (protected)
export const getMyCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
  res.json({ cart: cart || { user: req.user.id, items: [] } });
};

// POST /api/cart/add (protected)
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });

    const index = cart.items.findIndex((i) => i.product.toString() === productId);

    if (index > -1) {
      cart.items[index].quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity) });
    }

    await cart.save();
    const updated = await Cart.findOne({ user: req.user.id }).populate("items.product");

    res.json({ message: "Added to cart ✅", cart: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/cart/update (protected)
export const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: "productId and quantity are required" });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    item.quantity = Number(quantity);
    cart.items = cart.items.filter((i) => i.quantity > 0);

    await cart.save();
    const updated = await Cart.findOne({ user: req.user.id }).populate("items.product");

    res.json({ message: "Cart updated ✅", cart: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/cart/remove/:productId (protected)
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter((i) => i.product.toString() !== productId);

    await cart.save();
    const updated = await Cart.findOne({ user: req.user.id }).populate("items.product");

    res.json({ message: "Removed ✅", cart: updated });
  } catch (error) {
    console.error(error);
console.error("CART ERROR =>", error);
res.status(500).json({ message: error.message });
  }
};
