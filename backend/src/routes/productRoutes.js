const express = require("express");
const router  = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  createProduct, getProducts, getProductById,
  updateProduct, deleteProduct, searchProducts,
  getProductByBarcode, getLowStockProducts, bulkUpdatePrices
} = require("../controllers/productController");

router.get("/search",           searchProducts);
router.get("/barcode/:barcode", getProductByBarcode);
router.get("/low-stock",        getLowStockProducts);
router.get("/",                 getProducts);
router.get("/:id",              getProductById);

router.post("/create",          protect, authorizeRoles("admin"), createProduct);
router.post("/bulk-price",      protect, authorizeRoles("admin"), bulkUpdatePrices);
router.put("/:id",              protect, authorizeRoles("admin"), updateProduct);
router.delete("/:id",           protect, authorizeRoles("admin"), deleteProduct);

module.exports = router;
