// Seed test products with REAL images on Cloudinary.
// Run: npm run seed
// Safe to run again: it deletes the old seed products (sku starts with "SEED-") first.

import dotenv from "dotenv";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.model.js";
import User from "../models/User.model.js";
import Order from "../models/Order.model.js";

dotenv.config();

// Public sample images (any image URL works)
const products = [
  {
    name: "Seed iPhone 15",
    shortDescription: "Apple phone",
    description: "Apple iPhone 15, 128GB, black",
    price: 900,
    stock: 10,
    category: "electronics",
    subcategory: "phones",
    brand: "Apple",
    tags: ["phone", "apple"],
    sku: "SEED-001",
    imageUrls: [
      "https://firebasestorage.googleapis.com/v0/b/popsy-assets/o/catalog%2Fsmartphone%2Fapple%2Fiphone-13-pro%2Fsierra-blue%2F3.webp?alt=media",
      "https://firebasestorage.googleapis.com/v0/b/popsy-assets/o/catalog%2Fsmartphone%2Fapple%2Fiphone-13-pro%2Fsierra-blue%2F1.webp?alt=media",
    ],
  },
  {
    name: "Seed Galaxy S24",
    shortDescription: "Samsung phone",
    description: "Samsung Galaxy S24, 256GB",
    price: 1500,
    discountPrice: 1300,
    stock: 5,
    category: "electronics",
    subcategory: "phones",
    brand: "Samsung",
    tags: ["phone", "android"],
    sku: "SEED-002",
    imageUrls: ["https://firebasestorage.googleapis.com/v0/b/popsy-assets/o/catalog%2Fsmartphone%2Fsamsung%2Fgalaxy-s24-5g%2Fonyx-black%2F1.webp?alt=media"],
  },
  {
    name: "Seed Clean Code",
    shortDescription: "Programming book",
    description: "Clean Code by Robert C. Martin",
    price: 300,
    stock: 20,
    category: "books",
    brand: "Prentice Hall",
    tags: ["book", "programming"],
    sku: "SEED-003",
    imageUrls: ["https://tse2.mm.bing.net/th/id/OIP.RyT6miZMitLm-ejwCdPNDAAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3"],
  },
];

// Test orders: different statuses, spread over the last 7 days.
// They do NOT touch stock (seed data only). Old seed orders are deleted on every run.
const SEED_CUSTOMER_EMAIL = "seed.customer@example.com";

const seedOrders = async (created) => {
  let customer = await User.findOne({ email: SEED_CUSTOMER_EMAIL });
  if (!customer) {
    customer = new User({
      username: "Seed Customer",
      email: SEED_CUSTOMER_EMAIL,
      password: process.env.SEED_CUSTOMER_PASSWORD || "Seed@12345",
      isVerified: true,
    });
    await customer.save(); // the model hashes the password
    console.log(`Created seed customer: ${SEED_CUSTOMER_EMAIL}`);
  }

  const removed = await Order.deleteMany({ user: customer._id });
  console.log(`Removed ${removed.deletedCount} old seed orders`);

  const [iphone, galaxy, book] = created;
  const item = (p, quantity) => ({
    product: p._id,
    name: p.name,
    image: p.images[0].url,
    price: p.discountPrice > 0 ? p.discountPrice : p.price,
    quantity,
  });
  const shippingAddress = {
    fullName: "Seed Customer",
    phone: "0500000000",
    country: "Egypt",
    city: "Cairo",
    address: "Test street 1",
    postalCode: "11511",
  };

  // [items, status, paymentStatus, days ago]
  const plans = [
    [[item(iphone, 1)], "delivered", "paid", 6],
    [[item(book, 2)], "delivered", "paid", 5],
    [[item(galaxy, 1)], "shipped", "pending", 3],
    [[item(book, 1), item(iphone, 1)], "confirmed", "pending", 2],
    [[item(galaxy, 1)], "cancelled", "pending", 1],
    [[item(book, 3)], "pending", "pending", 0],
  ];

  for (const [items, status, paymentStatus, daysAgo] of plans) {
    const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const order = new Order({
      user: customer._id,
      items,
      shippingAddress,
      paymentMethod: "cash",
      paymentStatus,
      status,
      createdAt: date,
      updatedAt: date,
      ...(status === "delivered" && { deliveredAt: date }),
      ...(status === "cancelled" && { cancelledAt: date }),
      ...(paymentStatus === "paid" && { paidAt: date }),
    });
    // timestamps: false keeps our createdAt (the 7 days spread) instead of "now"
    await order.save({ timestamps: false }); // the model calculates subtotal, shipping, tax and total
    console.log(`Created order ${order._id}: ${status}, total ${order.totalPrice}`);
  }
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URL);
  console.log("Connected to DB");

  // 1. Products need a creator: use the first admin
  const admin = await User.findOne({ role: "admin" });
  if (!admin) throw new Error("No admin user found. Make a user admin first.");

  // 2. Remove old seed products and their images
  const old = await Product.find({ sku: /^SEED-/ });
  for (const p of old) {
    for (const img of p.images) await cloudinary.uploader.destroy(img.public_id);
    await p.deleteOne();
  }
  console.log(`Removed ${old.length} old seed products`);

  // 3. Upload images to Cloudinary, then create each product with save()
  const created = [];
  for (const { imageUrls, ...data } of products) {
    const images = [];
    for (const url of imageUrls) {
      const result = await cloudinary.uploader.upload(url, { folder: "ecommerce/seed" });
      images.push({ public_id: result.public_id, url: result.secure_url });
    }
    const product = new Product({ ...data, images, createdBy: admin._id });
    await product.save(); // runs the slug hook and the model validation
    console.log(`Created: ${product.name} (${product._id}) with ${images.length} image(s)`);
    created.push(product);
  }

  // 4. Seed customer + test orders (for "my orders", admin orders and the dashboard)
  await seedOrders(created);

  await mongoose.disconnect();
  console.log("Done");
};

run().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});