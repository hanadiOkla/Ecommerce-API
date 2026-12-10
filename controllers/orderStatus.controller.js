import mongoose from "mongoose";
import Order from "../models/Order.model.js";
import Product from "../models/Product.model.js";
import { sendOrderStatusEmail } from "../utils/emails/orderStatus.js";

const ALLOWED_TRANSITIONS = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

const restoreOrderStock = async (items = [], session) => {
  for (const item of items) {
    if (item.product && item.quantity > 0) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } },
        { session }
      );
    }
  }
};

// PATCH /orders/my/:id/cancel
export const cancelMyOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const userId = (req.user._id || req.user.id).toString();
    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id)
        .populate("user", "username email")
        .session(session);

      if (!order || !order.user || order.user._id.toString() !== userId) {
        const err = new Error("Order not found");
        err.statusCode = 404;
        throw err;
      }

      if (!["pending", "confirmed"].includes(order.status)) {
        const err = new Error(
          `Cannot cancel order when status is "${order.status}"`
        );
        err.statusCode = 400;
        throw err;
      }

      order.status = "cancelled";
      await restoreOrderStock(order.items, session);
      await order.save({ session });
      updatedOrder = order;
    });

    await sendOrderStatusEmail({
      to: updatedOrder.user?.email || req.user.email,
      username: updatedOrder.user?.username || req.user.username,
      orderId: updatedOrder._id,
      status: updatedOrder.status,
    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: { order: updatedOrder },
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }
    next(err);
  } finally {
    await session.endSession();
  }
};

// PATCH /orders/admin/:id/status
export const updateOrderStatusByAdmin = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id)
        .populate("user", "username email")
        .session(session);

      if (!order) {
        const err = new Error("Order not found");
        err.statusCode = 404;
        throw err;
      }

      if (["cancelled", "returned"].includes(order.status)) {
        const err = new Error(
          `Cannot update order status when current status is "${order.status}"`
        );
        err.statusCode = 400;
        throw err;
      }

      const allowedNext = ALLOWED_TRANSITIONS[order.status] || [];
      if (!allowedNext.includes(status)) {
        const err = new Error(
          `Invalid transition from "${order.status}" to "${status}"`
        );
        err.statusCode = 400;
        throw err;
      }

      if (status === "cancelled") {
        await restoreOrderStock(order.items, session);
      }

      order.status = status;
      if (typeof adminNote === "string") {
        order.adminNote = adminNote;
      }

      await order.save({ session });
      updatedOrder = order;
    });

    await sendOrderStatusEmail({
      to: updatedOrder.user?.email,
      username: updatedOrder.user?.username,
      orderId: updatedOrder._id,
      status: updatedOrder.status,
      adminNote: updatedOrder.adminNote,
    });

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: { order: updatedOrder },
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }
    next(err);
  } finally {
    await session.endSession();
  }
};