import Cart from '../models/Cart.model.js';

export const getAdminCarts = async (req, res, next) => {
  try {
    const carts = await Cart.find({ 'items.0': { $exists: true } })
      .populate('user', 'username email')
      .populate('items.product', 'name title price images isActive')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: carts.length,
      data: carts,
    });
  } catch (error) {
    next(error);
  }
};