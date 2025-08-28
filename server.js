const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve Images
app.use("/Images", express.static(path.join(__dirname, "Images"))); // folder where images are present

// ---------------- MongoDB Connection ----------------
mongoose
  .connect("mongodb+srv://tejaswinijb8:50iP2zlCFcLAuRUS@freshbasket.89k43t4.mongodb.net/productdb?retryWrites=true&w=majority&appName=FreshBasket", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ---------------- Schemas ----------------

// Product Schema
const productSchema = new mongoose.Schema({
  productId: { type: Number, unique: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  description: String,
  price: Number,
});
const Product = mongoose.model("Product", productSchema);

// Cart Schema
const cartSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  productName: String,
  description: String,
  image: String,
  price: Number,
  quantity: { type: Number, default: 1 },
});
const Cart = mongoose.model("Cart", cartSchema);

// Checkout Schema
const checkoutSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});
const Checkout = mongoose.model("Checkout", checkoutSchema);

// ---------------- Routes ----------------

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// Get product by ID
app.get("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  try {
    let product = !isNaN(id)
      ? await Product.findOne({ productId: Number(id) })
      : await Product.findById(id);

    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Add item to cart (update quantity if exists)
app.post("/api/cart", async (req, res) => {
  try {
    const { productId, productName, description, image, price, quantity } = req.body;

    let existingItem = await Cart.findOne({ productId });

    if (existingItem) {
      existingItem.quantity += Number(quantity);
      await existingItem.save();
      res.json({ message: "Quantity updated in cart" });
    } else {
      const cartItem = new Cart({ productId, productName, description, image, price, quantity });
      await cartItem.save();
      res.json({ message: "Added to cart" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add to cart" });
  }
});

// Get cart items
app.get("/api/cart", async (req, res) => {
  try {
    const items = await Cart.find().select("_id productName description image price quantity");
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch cart" });
  }
});

// Remove item from cart
app.delete("/api/cart/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Cart.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Cart item not found" });
    res.json({ message: "Cart item removed" });
  } catch (err) {
    res.status(500).json({ error: "Failed to remove item from cart" });
  }
});

// Save checkout details
app.post("/api/checkout", async (req, res) => {
  try {
    const { Name, Address, Phone } = req.body;

    const checkout = new Checkout({
      name: Name,
      address: Address,
      phone: Phone,
    });

    await checkout.save();
    res.json({ message: "Checkout saved successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save checkout" });
  }
});

// ---------------- Server ----------------
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
