const Product = require("../models/productModel");

const createProduct = async (req, res) => {
  try {
    const { name, sku, category, price, stock, barcode, description } = req.body;
    const product = new Product({ name, sku, category, price, stock, barcode, description });
    const saved = await product.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip  = (page - 1) * limit;

    const products      = await Product.find().skip(skip).limit(limit).sort({ createdAt: -1 });
    const totalProducts = await Product.countDocuments();

    res.json({ totalProducts, currentPage: page, totalPages: Math.ceil(totalProducts / limit), products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const searchProducts = async (req, res) => {
  try {
    const { keyword = "", page = 1, limit = 50 } = req.query;
    const query = keyword
      ? { $or: [
          { name:     { $regex: keyword, $options: "i" } },
          { sku:      { $regex: keyword, $options: "i" } },
          { category: { $regex: keyword, $options: "i" } },
        ]}
      : {};
    const products = await Product.find(query).limit(limit * 1).skip((page - 1) * limit);
    const count    = await Product.countDocuments(query);
    res.status(200).json({ totalProducts: count, currentPage: page, totalPages: Math.ceil(count / limit), products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductByBarcode = async (req, res) => {
  try {
    const product = await Product.findOne({ barcode: req.params.barcode });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLowStockProducts = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;
    const products  = await Product.find({ stock: { $lt: threshold } });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Bulk price update — used by Admin Dashboard pricing page
const bulkUpdatePrices = async (req, res) => {
  try {
    // body: { updates: [{ _id, price }] }
    const { updates } = req.body;
    if (!Array.isArray(updates)) return res.status(400).json({ message: "updates array required" });

    const ops = updates.map(u =>
      Product.findByIdAndUpdate(u._id, { price: u.price }, { new: true })
    );
    const results = await Promise.all(ops);
    res.json({ updated: results.length, products: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProducts,
  getProductByBarcode,
  getLowStockProducts,
  bulkUpdatePrices,
};
