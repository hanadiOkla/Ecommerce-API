import Order from "../models/Order.model.js";

// @desc    Get all orders (Admin)
// @route   GET /orders/admin
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, paymentStatus, startDate, endDate, page = 1, limit = 10 } = req.query;

    // Build filter object
    let filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    // Query
    const orders = await Order.find(filter)
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNum)
      .populate("user", "username email"); // Get user name and email

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: {
        orders,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order details (Admin)
// @route   GET /orders/admin/:id
// @access  Private/Admin
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "username email");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.status(200).json({
      success: true,
      message: "Order details fetched successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};