import Order from "../models/Order.model.js";
import User from "../models/User.model.js";

export const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const startOfLastMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    const endOfLastMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const startOfLast7Days = new Date();
    startOfLast7Days.setDate(now.getDate() - 6);
    startOfLast7Days.setHours(0, 0, 0, 0);

    const excludedStatuses = ["cancelled", "returned"];

    const [
      totalRevenue,
      thisMonthRevenue,
      lastMonthRevenue,
      ordersByStatus,
      topProducts,
      last7Days,
      latestOrders,
      totalCustomers,
    ] = await Promise.all([
      // Total Revenue
      Order.aggregate([
        { $match: { status: { $nin: excludedStatuses } } },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),

      // Current Month Revenue
      Order.aggregate([
        {
          $match: {
            status: { $nin: excludedStatuses },
            createdAt: { $gte: startOfMonth },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),

      // Last Month Revenue
      Order.aggregate([
        {
          $match: {
            status: { $nin: excludedStatuses },
            createdAt: {
              $gte: startOfLastMonth,
              $lt: endOfLastMonth,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),

      // Orders By Status
      Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // Top 5 Products
      Order.aggregate([
        { $match: { status: { $nin: excludedStatuses } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.name" },
            quantitySold: { $sum: "$items.quantity" },
            revenue: {
              $sum: {
                $multiply: ["$items.price", "$items.quantity"],
              },
            },
          },
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 5 },
      ]),

      // Revenue and Orders in Last 7 Days
      Order.aggregate([
        {
          $match: {
            status: { $nin: excludedStatuses },
            createdAt: {
              $gte: startOfLast7Days,
              $lte: now,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Africa/Cairo",
              },
            },
            revenue: { $sum: "$totalPrice" },
            orderCount: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Latest 5 Orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "username email"),

      // Total Customers
            User.countDocuments({ role: { $ne: "admin" } }),
    ]);

    // Complete Last 7 Days (including days with zero orders)
    const last7DaysData = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfLast7Days);
      date.setDate(date.getDate() + i);

      const dateString = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const existingDay = last7Days.find(
        (day) => day._id === dateString
      );last7DaysData.push({
        _id: dateString,
        revenue: existingDay?.revenue || 0,
        orderCount: existingDay?.orderCount || 0,
      });
    }

    const currentRevenue = thisMonthRevenue[0]?.total || 0;
    const previousRevenue = lastMonthRevenue[0]?.total || 0;

    const growthRate =
      previousRevenue === 0
        ? currentRevenue > 0
          ? 100
          : 0
        : ((currentRevenue - previousRevenue) / previousRevenue) * 100;

    res.status(200).json({
      success: true,
      message: "Dashboard fetched successfully",
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        thisMonthRevenue: currentRevenue,
        lastMonthRevenue: previousRevenue,
        growthRate: Number(growthRate.toFixed(2)),
        ordersByStatus,
        topProducts,
        last7Days: last7DaysData,
        latestOrders,
        totalCustomers,
      },
    });
  } catch (error) {
    next(error);
  }
};
