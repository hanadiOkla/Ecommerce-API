import Joi from "joi";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export const createOrderSchema = Joi.object({
  shippingAddress: Joi.object({
    fullName: Joi.string().trim().min(1).required().messages({
      "string.empty": "Full name is required",
      "any.required": "Full name is required",
    }),
    phone: Joi.string().trim().min(1).required().messages({
      "string.empty": "Phone is required",
      "any.required": "Phone is required",
    }),
    country: Joi.string().trim().min(1).required().messages({
      "string.empty": "Country is required",
      "any.required": "Country is required",
    }),
    city: Joi.string().trim().min(1).required().messages({
      "string.empty": "City is required",
      "any.required": "City is required",
    }),
    address: Joi.string().trim().min(1).required().messages({
      "string.empty": "Address is required",
      "any.required": "Address is required",
    }),
    postalCode: Joi.string().trim().min(1).required().messages({
      "string.empty": "Postal code is required",
      "any.required": "Postal code is required",
    }),
  })
    .required()
    .messages({
      "any.required": "Shipping address is required",
      "object.base": "Shipping address must be an object",
    }),
  paymentMethod: Joi.string()
    .trim()
    .valid("cash", "stripe")
    .default("cash")
    .messages({
      "any.only": "Payment method must be either cash or stripe",
    }),
  customerNote: Joi.string().trim().max(1000).allow("", null).messages({
    "string.max": "Customer note cannot exceed 1000 characters",
  }),
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .trim()
    .valid(...ORDER_STATUSES)
    .required()
    .messages({
      "any.only": `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
      "any.required": "Status is required",
    }),
  adminNote: Joi.string().trim().max(1000).allow("", null).messages({
    "string.max": "Admin note cannot exceed 1000 characters",
  }),
});

export const adminOrderFiltersSchema = Joi.object({
  status: Joi.string()
    .trim()
    .valid(...ORDER_STATUSES),
  paymentStatus: Joi.string()
    .trim()
    .valid(...PAYMENT_STATUSES),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  fromDate: Joi.date().iso(),
  toDate: Joi.date().iso().min(Joi.ref("fromDate")),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref("startDate")),
});