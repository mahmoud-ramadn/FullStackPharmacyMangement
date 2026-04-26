import Medicine from "../models/Medicines.js";
import Sales from "../models/Sales.js";
import Supplier from "../models/suppliers.js";
import User from "../models/user.model.js";

export const getStats = async (req, res) => {
  try {
    const now = new Date();

    // ── Date boundaries ───────────────────────────────────────────────────────
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // ── Run all queries in parallel ───────────────────────────────────────────
    const [
      totalMedicines,
      outOfStockCount,
      lowStockMedicines,
      totalSuppliers,
      totalUsers,

      // Sales – this month
      thisMonthSales,
      // Sales – last month (for % change)
      lastMonthSales,

      // Today's sales count
      todaySalesCount,

      // Recent sales (last 5)
      recentSales,

      // Low stock items (quantity < 20)
      lowStockItems,
    ] = await Promise.all([
      Medicine.countDocuments(),
      Medicine.countDocuments({ storeStatus: "OutOfStock" }),
      Medicine.countDocuments({ quantity: { $gt: 0, $lt: 20 } }),
      Supplier.countDocuments(),
      User.countDocuments(),

      // Total revenue this month
      Sales.aggregate([
        { $match: { date: { $gte: startOfThisMonth } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),

      // Total revenue last month
      Sales.aggregate([
        { $match: { date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),

      // Sales count today
      Sales.countDocuments({ date: { $gte: startOfToday } }),

      // Recent 5 sales
      Sales.find().sort({ createdAt: -1 }).limit(5).lean(),

      // Low stock medicines (quantity > 0 but < 20)
      Medicine.find({ quantity: { $gt: 0, $lt: 20 } })
        .select("name quantity")
        .limit(5)
        .lean(),
    ]);

    // ── Compute revenue change % ──────────────────────────────────────────────
    const revenueThisMonth = thisMonthSales[0]?.total ?? 0;
    const revenueLastMonth = lastMonthSales[0]?.total ?? 0;
    const revenueChange =
      revenueLastMonth === 0
        ? 100
        : (((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100).toFixed(1);

    res.status(200).json({
      success: true,
      data: {
        // Summary cards
        totalRevenue: revenueThisMonth,
        revenueChange: Number(revenueChange),
        revenueLastMonth,

        salesToday: todaySalesCount,

        totalMedicines,
        outOfStockCount,
        lowStockCount: lowStockMedicines,

        totalSuppliers,
        totalUsers,

        // Tables
        recentSales,
        lowStockItems,
      },
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
};
