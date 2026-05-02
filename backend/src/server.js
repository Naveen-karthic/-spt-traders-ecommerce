const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Database Connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/spt-traders")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// Routes
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const fertilizerCategoryRoutes = require("./routes/fertilizerCategoryRoutes");
const fertilizerProductRoutes = require("./routes/fertilizerProductRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const billRoutes = require("./routes/billRoutes");
const businessSettingsRoutes = require("./routes/businessSettingsRoutes");
const customerRoutes = require('./routes/customerRoutes');

app.use("/api/auth", authRoutes);
app.use("/api/item-master", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/fertilizer-categories", fertilizerCategoryRoutes);
app.use("/api/fertilizer-products", fertilizerProductRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/business-settings", businessSettingsRoutes);
app.use("/api/admin", adminRoutes);
app.use('/api', customerRoutes);
// Basic Route
app.get("/", (req, res) => {
  res.send("SPT Traders E-Commerce API is running...");
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
