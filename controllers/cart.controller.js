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
      message: "Cart retrieved successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};
//--------------Add item to cart----------------

export const addItemToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity ?? 1);

    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid productId and quantity (1 or more) are required",
      });
    }

    // Atomically check active product & sufficient stock, then decrement stock
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: productId,
        isActive: true,
        stock: { $gte: quantity },
      },
      {
        $inc: { stock: -quantity },
      },
      { new: true }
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

    // Use discountPrice if greater than 0, otherwise use price
    const unitPrice =
      updatedProduct.discountPrice && updatedProduct.discountPrice > 0
        ? updatedProduct.discountPrice
        : updatedProduct.price;

    // Extract first image URL to satisfy required string field in cartItemSchema
    const productImage =
      updatedProduct.images?.[0]?.url ||
      updatedProduct.images?.[0] ||
      "";

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: productImage,
        price: unitPrice,
        quantity,
      });
    }

    await cart.save();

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

    if (diff > 0) {
      
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: diff },
        },
        {
          $inc: { stock: -diff },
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
      
      await Product.findOneAndUpdate(
        { _id: productId },
        { $inc: { stock: Math.abs(diff) } },
        { returnDocument: "after" }
      );
    }

    cart.items[itemIndex].quantity = newQuantity;
    await cart.save();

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

    // Restore stock back to the product
    await Product.findOneAndUpdate(
      { _id: productId },
      { $inc: { stock: removedQuantity } },
      { returnDocument: "after" }
    );

    cart.items.splice(itemIndex, 1);
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Item removed from cart successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};