import mongoose from "mongoose";
import Order from "../models/Order.model.js";

// GET /orders/my
export const getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
    const skip = (page - 1) * limit;

    const filter = { user: userId };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalOrders / limit) || 1;

    return res.status(200).json({
      success: true,
      data: {
        orders,
        page,
        limit,
        totalOrders,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /orders/my/:id
export const getMyOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const userId = (req.user._id || req.user.id).toString();
    const order = await Order.findById(id);

    if (!order || order.user.toString() !== userId) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: { order },
    });
  } catch (err) {
    next(err);
  }
};