import Product from "../models/Product.model.js";

// GET /products/:id/reviews (Public)
export const getProductReviews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).select("reviews averageRating numReviews");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reviews fetched successfully",
      data: {
        reviews: product.reviews || [],
        averageRating: product.averageRating,
        numReviews: product.numReviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /products/:id/reviews (User)
export const createProductReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const alreadyReviewed = product.reviews.some(
      (rev) => rev.user?.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    product.reviews.push({
      user: req.user._id,
      username: req.user.username,
      rating,
      comment,
    });

    product.calcAverageRating();
    await product.save();

    const addedReview = product.reviews[product.reviews.length - 1];

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: {
        review: addedReview,
        averageRating: product.averageRating,
        numReviews: product.numReviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /products/:id/reviews/:rid (User/Admin)
export const deleteProductReview = async (req, res, next) => {
  try {
    const { id, rid } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const review = product.reviews.id(rid);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const isOwner = review.user?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      });
    }

    product.reviews.pull(rid);
    product.calcAverageRating();
    
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
      data: {
        averageRating: product.averageRating,
        numReviews: product.numReviews,
      },
    });
  } catch (error) {
    next(error);
  }
};