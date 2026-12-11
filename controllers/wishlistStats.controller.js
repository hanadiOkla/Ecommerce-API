import Wishlist from "../models/Wishlist.model.js";

export const getWishlistStats = async (req, res, next) => {
  try {
    const stats = await Wishlist.aggregate([
      {
        $unwind: "$products"
      },
      {
        $group: {
          _id: "$products",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product"
        }
      },
      {
        $unwind: "$product"
      },
      {
        $project: {
          _id: 0,
          productId: "$_id",
          name: "$product.name",
          price: "$product.price",
          image: { $arrayElemAt: ["$product.images", 0] },
          count: 1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: "Wishlist statistics retrieved successfully",
      data: stats
    });

  } catch (error) {
    next(error);
  }
};