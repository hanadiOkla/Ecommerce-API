import Stripe from "stripe";
import Order from "../models/Order.model.js";

// @desc    Stripe Webhook
// @route   POST /orders/webhook
// @access  Public
export const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    // Invalid signature -> 400
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === "payment_intent.succeeded" || event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object;
    const orderId = paymentIntent.metadata.orderId;

    try {
      const order = await Order.findById(orderId);
      
      if (order) {
        // Idempotency: Prevent double processing
        if (order.paymentStatus === "paid") {
          return res.status(200).json({ received: true, message: "Already processed" });
        }

        if (event.type === "payment_intent.succeeded") {
          order.paymentStatus = "paid";
          order.transactionId = paymentIntent.id;
        } else {
          order.paymentStatus = "failed";
        }

        await order.save(); // MUST use save() to trigger the paidAt pre-save hook
      }
    } catch (error) {
      console.error("Webhook DB Error:", error);
      return res.status(500).json({ error: "Database error" });
    }
  }

  res.status(200).json({ received: true });
};