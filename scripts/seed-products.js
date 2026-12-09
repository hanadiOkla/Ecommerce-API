// Seed test products with REAL images on Cloudinary.
// Run: npm run seed
// Safe to run again: it deletes the old seed products (sku starts with "SEED-") first.

import dotenv from "dotenv";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.model.js";
import User from "../models/User.model.js";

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
  for (const { imageUrls, ...data } of products) {
    const images = [];
    for (const url of imageUrls) {
      const result = await cloudinary.uploader.upload(url, { folder: "ecommerce/seed" });
      images.push({ public_id: result.public_id, url: result.secure_url });
    }
    const product = new Product({ ...data, images, createdBy: admin._id });
    await product.save(); // runs the slug hook and the model validation
    console.log(`Created: ${product.name} (${product._id}) with ${images.length} image(s)`);
  }

  await mongoose.disconnect();
  console.log("Done");
};

run().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
