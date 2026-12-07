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

    const updatedReviews = [
      ...product.reviews,
      {
        user: req.user._id,
        username: req.user.username,
        rating: Number(rating),
        comment,
      },
    ];

    const numReviews = updatedReviews.length;
    const averageRating =
      numReviews > 0
        ? updatedReviews.reduce((acc, item) => acc + Number(item.rating), 0) / numReviews
        : 0;

    const updateFields = {
      reviews: updatedReviews,
      averageRating,
      numReviews,
    };

    if (!product.createdBy || typeof product.createdBy !== "object" || product.createdBy.$oid) {
      updateFields.createdBy = product.createdBy?.$oid || req.user._id;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: false }
    );

    const addedReview = updatedProduct.reviews[updatedProduct.reviews.length - 1];

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: {
        review: addedReview,
        averageRating: updatedProduct.averageRating,
        numReviews: updatedProduct.numReviews,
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

    const remainingReviews = product.reviews.filter(
      (rev) => rev._id.toString() !== rid.toString()
    );

    const numReviews = remainingReviews.length;
    const averageRating =
      numReviews > 0
        ? remainingReviews.reduce((acc, item) => acc + Number(item.rating), 0) / numReviews
        : 0;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        $set: {
          reviews: remainingReviews,
          averageRating,
          numReviews,
        },
      },
      { new: true, runValidators: false }
    );

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
      data: {
        averageRating: updatedProduct.averageRating,
        numReviews: updatedProduct.numReviews,
      },
    });
  } catch (error) {
    next(error);
  }
};