import Product from "../models/Product.model.js";
export const searchProducts = async (req, res, next) => {
  try {
    const {
      q,
      category,
      subcategory,
      brand,
      tags,
      minPrice,
      maxPrice,
      sort = "-createdAt",
      page = 1,
      limit = 10,
    } = req.query;

    // 1. Only active products
    const filter = { isActive: true };

    // 2. Full-text search (uses the text index)
    if (q && q.trim()) {
      filter.$text = { $search: q.trim() };
    }

    // 3. Simple equality filters
    if (category) filter.category = category.toLowerCase();
    if (subcategory) filter.subcategory = subcategory.toLowerCase();
    if (brand) filter.brand = brand;

    // 4. Tags — "a,b,c" → ["a","b","c"]
    if (tags) {
      const tagsArray = tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      if (tagsArray.length) filter.tags = { $in: tagsArray };
    }

    // 5. Price range
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // 6. Pagination — cap limit at 100
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // 7. Sort — "-price" or "price,-createdAt"
    const sortOption = sort.split(",").join(" ");

    // 8. Query
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: {
        products,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error); 
  }
};