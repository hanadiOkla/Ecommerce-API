import Wishlist from "../models/Wishlist.model.js";

export const getAdminWishlists = async (req, res, next) => {
  try {
    // Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      100
    );

    const skip = (page - 1) * limit;

    // Get wishlists and total count
    const [wishlists, totalWishlists] = await Promise.all([
      Wishlist.find()
        .populate("user", "username email")
        .skip(skip)
        .limit(limit),

      Wishlist.countDocuments(),
    ]);

    const totalPages = Math.ceil(totalWishlists / limit);

    res.status(200).json({
      success: true,
      message: "Wishlists fetched successfully",
      data: {
        wishlists,
        pagination: {
          totalWishlists,
          currentPage: page,
          limit,
          totalPages,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};