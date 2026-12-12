import Joi from "joi";

const parseNumber = (min) => (value, helpers) => {
  if (typeof value === "boolean" || value === null || value === "") {
    return helpers.error("number.base");
  }
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (Number.isNaN(num)) {
    return helpers.error("number.base");
  }
  if (min !== undefined && num < min) {
    return helpers.error("number.min", { limit: min });
  }
  return num;
};

const parseInteger = (min, max) => (value, helpers) => {
  if (typeof value === "boolean" || value === null || value === "") {
    return helpers.error("number.integer");
  }
  const str = String(value).trim();
  if (!/^-?\d+$/.test(str)) {
    return helpers.error("number.integer");
  }
  const num = Number.parseInt(str, 10);
  if (min !== undefined && num < min) {
    return helpers.error("number.min", { limit: min });
  }
  if (max !== undefined && num > max) {
    return helpers.error("number.max", { limit: max });
  }
  return num;
};

const parseBoolean = (value, helpers) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;
  }
  return helpers.error("boolean.base");
};

const stringArraySchema = Joi.alternatives()
  .try(
    Joi.array().items(Joi.string().trim().min(1)),
    Joi.string().trim().allow("")
  )
  .custom((value) => {
    if (Array.isArray(value)) {
      return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (!value || !value.trim()) return [];
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  });

export const createProductSchema = Joi.object({
  name: Joi.string().trim().max(200).required().messages({
    "string.empty": "Product name is required",
    "string.max": "Product name cannot exceed 200 characters",
    "any.required": "Product name is required",
  }),
  shortDescription: Joi.string().trim().max(500).required().messages({
    "string.empty": "Short description is required",
    "string.max": "Short description cannot exceed 500 characters",
    "any.required": "Short description is required",
  }),
  description: Joi.string().trim().required().messages({
    "string.empty": "Description is required",
    "any.required": "Description is required",
  }),
  price: Joi.any()
    .custom(parseNumber(0))
    .required()
    .messages({
      "number.base": "Price must be a valid number",
      "number.min": "Price cannot be negative",
      "any.required": "Price is required",
    }),
  discountPrice: Joi.any()
    .custom(parseNumber(0))
    .default(0)
    .messages({
      "number.base": "Discount price must be a valid number",
      "number.min": "Discount price cannot be negative",
    }),
  stock: Joi.any()
    .custom(parseInteger(0))
    .required()
    .messages({
      "number.integer": "Stock must be an integer",
      "number.min": "Stock cannot be negative",
      "any.required": "Stock is required",
    }),
  sku: Joi.string().trim().allow("", null),
  category: Joi.string().trim().required().messages({
    "string.empty": "Category is required",
    "any.required": "Category is required",
  }),
  subcategory: Joi.string().trim().allow("", null),
  brand: Joi.string().trim().allow("", null),
  tags: stringArraySchema,
  featured: Joi.any().custom(parseBoolean).messages({
    "boolean.base": "Featured must be a boolean value",
  }),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().trim().max(200).messages({
    "string.empty": "Product name cannot be empty",
    "string.max": "Product name cannot exceed 200 characters",
  }),
  shortDescription: Joi.string().trim().max(500).messages({
    "string.empty": "Short description cannot be empty",
    "string.max": "Short description cannot exceed 500 characters",
  }),
  description: Joi.string().trim().messages({
    "string.empty": "Description cannot be empty",
  }),
  price: Joi.any()
    .custom(parseNumber(0))
    .messages({
      "number.base": "Price must be a valid number",
      "number.min": "Price cannot be negative",
    }),
  discountPrice: Joi.any()
    .custom(parseNumber(0))
    .messages({
      "number.base": "Discount price must be a valid number",
      "number.min": "Discount price cannot be negative",
    }),
  stock: Joi.any()
    .custom(parseInteger(0))
    .messages({
      "number.integer": "Stock must be an integer",
      "number.min": "Stock cannot be negative",
    }),
  sku: Joi.string().trim().allow("", null),
  category: Joi.string().trim().messages({
    "string.empty": "Category cannot be empty",
  }),
  subcategory: Joi.string().trim().allow("", null),
  brand: Joi.string().trim().allow("", null),
  tags: stringArraySchema,
  deleteImages: stringArraySchema,
  featured: Joi.any().custom(parseBoolean).messages({
    "boolean.base": "Featured must be a boolean value",
  }),
  isActive: Joi.any().custom(parseBoolean).messages({
    "boolean.base": "isActive must be a boolean value",
  }),
});

export const reviewSchema = Joi.object({
  rating: Joi.any()
    .custom(parseInteger(1, 5))
    .required()
    .messages({
      "number.integer": "Rating must be an integer between 1 and 5",
      "number.min": "Rating must be at least 1",
      "number.max": "Rating cannot exceed 5",
      "any.required": "Rating is required",
    }),
  comment: Joi.string().trim().min(1).required().messages({
    "string.empty": "Comment is required",
    "string.min": "Comment cannot be empty",
    "any.required": "Comment is required",
  }),
});