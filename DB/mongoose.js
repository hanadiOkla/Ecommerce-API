import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// Keep one shared connection so every request on Vercel reuses it
let connectionPromise = null;

export const ConnectToDB = () => {
  // Already connected: nothing to do
  if (mongoose.connection.readyState === 1) return Promise.resolve();

  // First call starts the connection, later calls wait for the same one
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 8000 })
      .then(() => {
        console.log("DB is Connected Successfully!");
      })
      .catch((error) => {
        connectionPromise = null; // allow a retry on the next request
        console.log(`Error. : ${error}`);
        throw error;
      });
  }
  return connectionPromise;
};