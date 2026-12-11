import Cart from "../models/Cart.model.js";
import Product from "../models/Product.model.js";

//-----------------Get cart----------------

export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

//--------------Add item to cart----------------

export const addItemToCart = async (req, res, next) => {
  try {
    const { productId } = req.body || {};
    const quantity = Number(req.body?.quantity ?? 1);

    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid productId and quantity (1 or more) are required",
      });
    }

    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: productId,
        isActive: true,
        stock: { $gte: quantity },
      },
      {
        $inc: { stock: -quantity },
      },
      { returnDocument: "after" }
    );

    if (!updatedProduct) {
      const existingProduct = await Product.findById(productId);
      if (!existingProduct || !existingProduct.isActive) {
        return res.status(404).json({
          success: false,
          message: "Product not found or inactive",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Insufficient stock for the requested quantity",
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    const effectivePrice =
      updatedProduct.discountPrice && updatedProduct.discountPrice > 0
        ? updatedProduct.discountPrice
        : updatedProduct.price;

    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity;
      cart.items[existingItemIndex].price = effectivePrice;
      cart.items[existingItemIndex].name = updatedProduct.name;
      cart.items[existingItemIndex].image = updatedProduct.images?.[0]?.url || "";
    } else {
      cart.items.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.images?.[0]?.url || "",
        price: effectivePrice,
        quantity,
      });
    }

    // Save cart inside its own try/catch to rollback stock if saving fails
    try {
      await cart.save();
    } catch (saveError) {
      await Product.findOneAndUpdate(
        { _id: productId },
        { $inc: { stock: quantity } },
        { returnDocument: "after" }
      );
      if (!saveError.statusCode) saveError.statusCode = 400;
      throw saveError;
    }

    return res.status(200).json({
      success: true,
      message: "Item added to cart successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// -----   Update item quantity in cart-----------------

export const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { productId } = req.body || {};
    const newQuantity = Number(req.body?.quantity);

    if (!productId || !Number.isInteger(newQuantity) || newQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid productId and quantity (1 or more) are required",
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    const oldQuantity = cart.items[itemIndex].quantity;
    const diff = newQuantity - oldQuantity;
    let stockDelta = 0;

    if (diff > 0) {
      stockDelta = -diff;
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: diff },
        },
        {
          $inc: { stock: stockDelta },
        },
        { returnDocument: "after" }
      );

      if (!updatedProduct) {
        const existingProduct = await Product.findById(productId);
        if (!existingProduct || !existingProduct.isActive) {
          return res.status(404).json({
            success: false,
            message: "Product not found or inactive",
          });
        }

        return res.status(400).json({
          success: false,
          message: "Insufficient stock to increase item quantity",
        });
      }
    } else if (diff < 0) {
      stockDelta = Math.abs(diff);
      await Product.findOneAndUpdate(
        { _id: productId },
        { $inc: { stock: stockDelta } },
        { returnDocument: "after" }
      );
    }

    cart.items[itemIndex].quantity = newQuantity;

    // Save cart inside its own try/catch to reverse the diff on stock if saving fails
    try {
      await cart.save();
    } catch (saveError) {
      if (stockDelta !== 0) {
        await Product.findOneAndUpdate(
          { _id: productId },
          { $inc: { stock: -stockDelta } },
          { returnDocument: "after" }
        );
      }
      if (!saveError.statusCode) saveError.statusCode = 400;
      throw saveError;
    }

    return res.status(200).json({
      success: true,
      message: "Cart item quantity updated successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// Remove item from cart and restore its quantity to product stock

export const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    const removedQuantity = cart.items[itemIndex].quantity;

    await Product.findOneAndUpdate(
      { _id: productId },
      { $inc: { stock: removedQuantity } },
      { returnDocument: "after" }
    );

    cart.items.splice(itemIndex, 1);

    try {
      await cart.save();
    } catch (saveError) {
      await Product.findOneAndUpdate(
        { _id: productId },
        { $inc: { stock: -removedQuantity } },
        { returnDocument: "after" }
      );
      if (!saveError.statusCode) saveError.statusCode = 400;
      throw saveError;
    }

    return res.status(200).json({
      success: true,
      message: "Item removed from cart successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------- Coupons & Clear Cart ----------------

// Static coupons map (percentage and fixed EGP)
const COUPONS = {
  SAVE10: { code: "SAVE10", discountType: "percentage", discountValue: 10 },
  SAVE20: { code: "SAVE20", discountType: "percentage", discountValue: 20 },
  SAVE50: { code: "SAVE50", discountType: "percentage", discountValue: 50 },
  SAVE80: { code: "SAVE80", discountType: "percentage", discountValue: 80 },
  OFF50: { code: "OFF50", discountType: "fixed", discountValue: 50 },
};

// Apply coupon to cart -> POST /carts/coupon
export const applyCoupon = async (req, res, next) => {
  try {
    const rawCode = req.body?.code;
    const normalizedCode =
      typeof rawCode === "string" ? rawCode.trim().toUpperCase() : "";

    if (!normalizedCode) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    const couponConfig = COUPONS[normalizedCode];
    if (!couponConfig) {
      return res.status(400).json({
        success: false,
        message: "Invalid or unsupported coupon code",
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot apply coupon to an empty cart",
      });
    }

    cart.coupon = {
      code: couponConfig.code,
      discountType: couponConfig.discountType,
      discountValue: couponConfig.discountValue,
    };

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// Remove coupon from cart -> DELETE /carts/coupon
export const removeCoupon = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (!cart.coupon || !cart.coupon.code) {
      return res.status(400).json({
        success: false,
        message: "No coupon applied to cart",
      });
    }

    cart.coupon = undefined;
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Coupon removed successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// Clear cart and restore stock for all items -> DELETE /carts/clear
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const previousItems = cart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
    }));

    for (const item of previousItems) {
      if (item.product && item.quantity > 0) {
        await Product.findOneAndUpdate(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { returnDocument: "after" }
        );
      }
    }

    cart.items = [];
    cart.coupon = undefined;

    try {
      await cart.save();
    } catch (saveError) {
      for (const item of previousItems) {
        if (item.product && item.quantity > 0) {
          await Product.findOneAndUpdate(
            { _id: item.product },
            { $inc: { stock: -item.quantity } },
            { returnDocument: "after" }
          );
        }
      }
      if (!saveError.statusCode) saveError.statusCode = 400;
      throw saveError;
    }

    return res.status(200).json({
      success: true,
      message: "Cart cleared and product stock restored successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};