import mongoose from 'mongoose';
import Order from '../models/Order.model.js';
import Cart from '../models/Cart.model.js';
import { sendEmail } from '../utils/sendEmail.js';
import orderConfirmationTemplate from '../utils/emails/orderConfirmation.js';
import { createPaymentIntent } from '../utils/stripe.js'; 
 
const ALLOWED_PAYMENT_METHODS = ['cash', 'stripe'];

export const createOrder = async (req, res, next) => {
  const { shippingAddress, paymentMethod, customerNote } = req.body;

  try {
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method. Only "cash" and "stripe" are allowed',
      });
    }

    // 1. Fetch user's cart and verify it is not empty
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty, cannot create an order',
      });
    }

    // 2. Verify every product exists and is active (isActive) before starting the Transaction
    for (const item of cart.items) {
      if (!item.product) {
        return res.status(400).json({
          success: false,
          message: 'One of the products in the cart no longer exists',
        });
      }

      if (item.product.isActive === false) {
        return res.status(400).json({
          success: false,
          message: `Product "${item.product.name || item.product.title}" is currently unavailable`,
        });
      }
    }

    // 3. Build order items snapshot (name, first image, actual price, quantity)
    const orderItems = cart.items.map((item) => {
      const product = item.product;
      const firstImage =
        Array.isArray(product.images) && product.images.length > 0
          ? typeof product.images[0] === 'string'
            ? product.images[0]
            : product.images[0]?.url || ''
          : product.image || '';

      return {
        product: product._id,
        name: product.name || product.title,
        image: firstImage,
        price: item.price ?? product.price,
        quantity: item.quantity,
      };
    });

    // Discount from coupon if present (model calculates subtotal, shippingFee, tax, and totalPrice)
    const discount = cart.discountAmount ?? cart.discount ?? 0;

    // 4. Create order and clear cart inside a Transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    let createdOrder;

    try {
      const [order] = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            paymentMethod,
            customerNote,
            discount,
          },
        ],
        { session }
      );

      // Clear cart and remove coupon
      cart.items = [];
      if ('coupon' in cart) cart.coupon = undefined;
      if ('couponCode' in cart) cart.couponCode = undefined;
      if ('discountAmount' in cart) cart.discountAmount = 0;
      if ('discount' in cart) cart.discount = 0;

      await cart.save({ session });

      await session.commitTransaction();
      createdOrder = order;
    } catch (txError) {
      await session.abortTransaction();
      throw txError;
    } finally {
      session.endSession();
    }

    // 5. Stripe integration when paymentMethod is 'stripe' (after utils/stripe.js and transactionId are merged)
    let clientSecret = null;

    if (paymentMethod === 'stripe') {
      const paymentIntent = await createPaymentIntent(createdOrder.totalPrice, createdOrder._id.toString());
      createdOrder.transactionId = paymentIntent.id;
      await createdOrder.save();
      clientSecret = paymentIntent.clientSecret;
    }

    // 6. Send confirmation email (email failure must not fail the order)
    try {
      if (req.user?.email) {
        const html = orderConfirmationTemplate(createdOrder, req.user);
        await sendEmail(
          req.user.email,
          `Order Confirmation #${createdOrder._id}`,
          html
        );
      }
    } catch (emailError) {
      console.error('Failed to send order confirmation email:', emailError);
    }

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: createdOrder,
      ...(clientSecret ? { clientSecret } : {}),
    });
  } catch (error) {
    next(error);
  }
};