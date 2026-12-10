import Product from "../models/Product.model.js";
import { deleteFromCloudinary,uploadToCloudinary } from "../utils/cloudinary.js";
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

// GET /products (Public)
export const getAllProducts  = async (req, res, next ) => {
  try{
    const {
      category, brand, minPrice, maxPrice, sort = "-createdAt",
      page = 1 , limit = 10
    } = req.query;

    //1. Only active products
    const filter =  { isActive : true };

    //2. Filtrs 
    if (category) filter.category = category.toLowerCase();
    if (brand) filter.brand = brand;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    // 3. Pagination (limit max 100)
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;
    // 4. Sort: "-price" or "price,-createdAt"
    const sortOption = sort.split(",").join(" ");
    // 5. Query + count together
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

// GET /products/:id (Public) 
export const getProductById  = async(req, res, next ) => {
  try{
    const product = await Product.findById(req.params.id);
    if(!product){
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      data: product,
    });
  }catch(error){
    next(error);
  }
};
// DELETE /products/:id (Admin)
export const deleteProduct =  async (req, res, next ) => {
  try{
    const product = await Product.findById(req.params.id);

    if(!product){
      return res.status(404).json({
        success: false,
        message:  "Product not found",
      });
    }

    // 1. Delete all images from Cloudinary first
    await Promise.all(
      product.images.map((image) => deleteFromCloudinary(image.public_id))
    );

    // 2. Then delete the product from the database
    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: null,
    });


  }catch(error){
    next(error);
  }

}


// POST /products (Admin)
export const createProduct = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required",
      });
    }

    const images = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer))
    );

    const {
      name,
      shortDescription,
      description,
      price,
      discountPrice,
      stock,
      sku,
      category,
      subcategory,
      brand,
      tags,
      featured,
      isActive,
    } = req.body;

    const product = await Product.create({
      name,
      shortDescription,
      description,
      price,
      discountPrice,
      stock,
      sku,
      category,
      subcategory,
      brand,
      tags,
      featured,
      isActive,
      images,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });

  } catch (error) {
    next(error);
  }
};


// PUT /products/update/:id (Admin)
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    let { deleteImages = [] } = req.body;

    if (typeof deleteImages === "string") {
      deleteImages = [deleteImages];
    }
    deleteImages = deleteImages.map(id => id.trim());

    const remainingImages = product.images.filter(
      (image) => !deleteImages.includes(image.public_id)
    );

    if (remainingImages.length + (req.files?.length || 0) === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required",
      });
    }

    const newImages = await Promise.all(
      (req.files || []).map((file) =>
        uploadToCloudinary(file.buffer)
      )
    );

    const imagesToDelete = product.images.filter(
      (image) => deleteImages.includes(image.public_id)
    );

    const fields = [
      "name", "shortDescription", "description",
      "price", "discountPrice", "stock", "sku",
      "category", "subcategory", "brand",
      "tags", "featured", "isActive",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    product.images = [...remainingImages, ...newImages];

    await product.save();

    await Promise.all(
      imagesToDelete.map((image) =>
        deleteFromCloudinary(image.public_id)
      )
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });

  } catch (error) {
    next(error);
  }
};