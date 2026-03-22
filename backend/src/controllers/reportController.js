const Order   = require("../models/orderModel");
const Product = require("../models/productModel");

const getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();

    const revenueAgg = await Order.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
    ]);
    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

    const totalProducts    = await Product.countDocuments();
    const lowStockProducts = await Product.find({ stock: { $lt: 10 } });

    // Today's revenue
    const todayStart = new Date(); todayStart.setHours(0,0,0,0);
    const todayEnd   = new Date(); todayEnd.setHours(23,59,59,999);
    const todayAgg   = await Order.aggregate([
      { $match: { createdAt: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, revenue: { $sum: "$totalAmount" }, count: { $sum: 1 } } }
    ]);
    const todayRevenue = todayAgg.length > 0 ? todayAgg[0].revenue : 0;
    const todayOrders  = todayAgg.length > 0 ? todayAgg[0].count  : 0;

    // Payment method split
    const payAgg = await Order.aggregate([
      { $group: { _id: "$paymentMethod", total: { $sum: "$totalAmount" }, count: { $sum: 1 } } }
    ]);

    // Last 7 days daily revenue
    const sevenDaysAgo = new Date(); sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dailyAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: {
          _id:     { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          orders:  { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Top products by revenue
    const topProductsAgg = await Order.aggregate([
      { $unwind: "$items" },
      { $group: {
          _id:      "$items.product",
          revenue:  { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          unitsSold: { $sum: "$items.quantity" }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
      { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
      { $unwind: "$product" },
      { $project: { name: "$product.name", sku: "$product.sku", category: "$product.category", revenue: 1, unitsSold: 1 } }
    ]);

    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    res.json({
      totalOrders,
      totalRevenue,
      totalProducts,
      lowStockProducts,
      todayRevenue,
      todayOrders,
      avgOrderValue,
      paymentSplit: payAgg,
      dailyRevenue: dailyAgg,
      topProducts:  topProductsAgg,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSalesByDate = async (req, res) => {
  try {
    const { date } = req.query;
    const start = new Date(date); start.setHours(0,0,0,0);
    const end   = new Date(date); end.setHours(23,59,59,999);

    const orders = await Order.find({ createdAt: { $gte: start, $lte: end } });
    const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);

    res.json({ date, totalOrders: orders.length, totalRevenue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getSalesByDate };
