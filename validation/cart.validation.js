import Joi from "joi";

const objectIdField = Joi.string()
  .trim()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .required()
  .messages({
    "string.empty": "Product ID is required",
    "string.pattern.base": "Product ID must be a valid 24-character hex string",
    "any.required": "Product ID is required",
  });

const positiveIntegerField = Joi.alternatives()
  .try(
    Joi.number().integer().min(1),
    Joi.string()
      .trim()
      .pattern(/^\d+$/)
      .custom((value, helpers) => {
        const parsed = Number.parseInt(value, 10);
        if (parsed < 1) return helpers.error("number.min", { limit: 1 });
        return parsed;
      })
  )
  .required()
  .messages({
    "alternatives.match": "Quantity must be an integer of at least 1",
    "number.integer": "Quantity must be an integer",
    "number.min": "Quantity must be at least 1",
    "any.required": "Quantity is required",
  });

export const addItemSchema = Joi.object({
  productId: objectIdField,
  quantity: positiveIntegerField,
});

export const updateItemSchema = Joi.object({
  productId: objectIdField,
  quantity: positiveIntegerField,
});

export const couponSchema = Joi.object({
  code: Joi.string().trim().min(1).required().messages({
    "string.empty": "Coupon code is required",
    "any.required": "Coupon code is required",
  }),
});