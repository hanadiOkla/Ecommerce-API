import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { ConnectToDB } from "./DB/mongoose.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import orderRoutes from "./routes/order.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import docsRoutes from "./routes/docs.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";



const app = express();
const port = process.env.PORT || 3000;

// Vercel sits behind a proxy: needed so rate limit sees the real user IP
app.set("trust proxy", 1);

// Middlewares
app.use(helmet({ contentSecurityPolicy: false })); // CSP off so the tester page can run its script
app.use(cors({ origin: true, credentials: true }));
// Stripe webhook needs the raw body to check the signature. Must stay BEFORE express.json()
app.use("/orders/webhook", express.raw({ type: "application/json" }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));



// Root: short welcome so opening the base URL is not a 404
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ecommerce API is running",
    docs: "https://github.com/hanadiOkla/Ecommerce-API#readme",
    health: "/health",
  });
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

// API docs (Swagger UI) - before the DB middleware, it does not need the database
app.use("/api-docs", docsRoutes);

// Wait for the DB connection before any route runs (fixes cold start on Vercel)
app.use(async (req, res, next) => {
  try {
    await ConnectToDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Max 100 requests every 15 minutes per IP on /auth (protects login and OTP from guessing)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later" },
});

// Routes
app.use("/auth", authLimiter, authRoutes);
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/carts", cartRoutes);
app.use("/wishlists", wishlistRoutes);
app.use("/orders", orderRoutes);
app.use("/admin", adminRoutes);

// Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});
app.use(errorHandler);


// Start server
const startServer = async () => {
  try {
    await ConnectToDB();
    app.listen(port, () => {
      console.log(`app is running on port : ${port}`);
    });
  } catch (error) {
    console.error("Server not started:", error.message);
    process.exit(1);
  }
};

if (process.env.VERCEL) {
    ConnectToDB().catch(() => {}); // start connecting early; requests will wait for it
} else {
  startServer();
}

export default app;
