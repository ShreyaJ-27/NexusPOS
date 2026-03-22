const express     = require("express");
const cors        = require("cors");
require("dotenv").config();

const connectDB      = require("./config/db");
const productRoutes  = require("./routes/productRoutes");
const orderRoutes    = require("./routes/orderRoutes");
const authRoutes     = require("./routes/authRoutes");
const reportRoutes   = require("./routes/reportRoutes");

const app = express();

connectDB();

// Allow POS (3000) and Admin Dashboard (3001) — and any localhost port for dev
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
  ],
  credentials: true,
}));

app.use(express.json());

app.use("/api/auth",     authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders",   orderRoutes);
app.use("/api/reports",  reportRoutes);

app.get("/", (req, res) => res.send("NexusPOS API Running ✅"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
