// Run: node src/seed.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const Product  = require("./models/productModel");
const User     = require("./models/userModel");

const PRODUCTS = [
  { name: "Basmati Rice 5kg",      sku: "GRC-001", category: "Grocery",       price: 450, stock: 120, barcode: "8901234560001" },
  { name: "Tata Salt 1kg",          sku: "GRC-002", category: "Grocery",       price: 24,  stock: 300, barcode: "8901234560002" },
  { name: "Surf Excel 1kg",         sku: "HOM-001", category: "Home Care",     price: 195, stock: 85,  barcode: "8901234560003" },
  { name: "Amul Milk 1L",           sku: "DAI-001", category: "Dairy",         price: 68,  stock: 60,  barcode: "8901234560004" },
  { name: "Lays Classic 78g",       sku: "SNK-001", category: "Snacks",        price: 20,  stock: 200, barcode: "8901234560005" },
  { name: "Colgate 300g",           sku: "PER-001", category: "Personal Care", price: 115, stock: 140, barcode: "8901234560006" },
  { name: "Ariel Liquid 1L",        sku: "HOM-002", category: "Home Care",     price: 310, stock: 45,  barcode: "8901234560007" },
  { name: "Maggi Noodles 70g",      sku: "SNK-002", category: "Snacks",        price: 14,  stock: 500, barcode: "8901234560008" },
  { name: "Dettol Soap 75g",        sku: "PER-002", category: "Personal Care", price: 45,  stock: 220, barcode: "8901234560009" },
  { name: "Sunflower Oil 1L",       sku: "GRC-003", category: "Grocery",       price: 180, stock: 90,  barcode: "8901234560010" },
  { name: "Bisleri 1L",             sku: "BEV-001", category: "Beverages",     price: 20,  stock: 400, barcode: "8901234560011" },
  { name: "Red Label Tea 500g",     sku: "BEV-002", category: "Beverages",     price: 290, stock: 75,  barcode: "8901234560012" },
  { name: "Britannia Bread",        sku: "BAK-001", category: "Bakery",        price: 55,  stock: 30,  barcode: "8901234560013" },
  { name: "Haldiram Bhujia 400g",   sku: "SNK-004", category: "Snacks",        price: 110, stock: 95,  barcode: "8901234560014" },
  { name: "Pantene Shampoo 340ml",  sku: "PER-003", category: "Personal Care", price: 349, stock: 55,  barcode: "8901234560015" },
  { name: "Paperboat Aamras 200ml", sku: "BEV-003", category: "Beverages",     price: 30,  stock: 180, barcode: "8901234560016" },
];

const USERS = [
  { name: "Admin User",    email: "admin@nexusmart.in",   password: "admin123",   role: "admin"   },
  { name: "Cashier One",   email: "cashier@nexusmart.in", password: "cashier123", role: "cashier" },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    await User.deleteMany({});
    console.log("Cleared existing data");

    await Product.insertMany(PRODUCTS);
    console.log(`Seeded ${PRODUCTS.length} products`);

    for (const u of USERS) {
      await User.create(u);
    }
    console.log(`Seeded ${USERS.length} users`);

    console.log("\n✅ Seed complete!");
    console.log("   Admin login:   admin@nexusmart.in   / admin123");
    console.log("   Cashier login: cashier@nexusmart.in / cashier123");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

seed();
