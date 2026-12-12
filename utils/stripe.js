import Stripe from "stripe";



export const createPaymentIntent = async (amount, orderId) => {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "egp",
      metadata: {
        orderId: orderId.toString(),
      },
    });

    return {
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
    };
  } catch (error) {
    throw new Error(`Stripe Error: ${error.message}`);
  }
};
