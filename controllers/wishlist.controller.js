import Wishlist from "../models/Wishlist.model.js";
import Product from "../models/Product.model.js";

// 1. Get My Wishlist
export const getMyWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user._id
    });

    res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      data: wishlist ? wishlist.products : []
    });

  } catch (error) {
    next(error);
  }
};

// 2. Add Product To Wishlist
export const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);

    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $addToSet: { products: productId }
      },
      {
        new: true,
        upsert: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Product added to wishlist successfully",
      data: wishlist.products
    });

  } catch (error) {
    next(error);
  }
};
// remove
export const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $pull: { products: productId }
      },
      {
        new: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist successfully",
      data: wishlist ? wishlist.products : []
    });

  } catch (error) {
    next(error);
  }
};
// clear
export const clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: { products: [] }
      },
      {
        new: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully",
      data: wishlist ? wishlist.products : []
    });

  } catch (error) {
    next(error);
  }
};
