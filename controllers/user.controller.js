import User from "../models/User.model.js";

// Add a new user by admin
export const addUser = async (req, res, next) => {
  try {
    const { username, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const user = await User.create({
      username,
      email,
      password,
      phone,
      isVerified: true,
    });

    const userData = user.toObject();
    delete userData.password;

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userData,
    });

  } catch (error) {
    next(error);
  }
};

// Get all users with pagination
export const getAllUsers = async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (!Number.isInteger(page) ||!Number.isInteger(limit) ||page < 1 ||limit < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const skip = (page - 1) * limit;
    const users = await User.find().select("-resetPasswordToken -resetPasswordExpire").skip(skip).limit(limit);

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data:  users,
    });

  } catch (error) {
    next(error);
  }
};

// Get one user by ID
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-resetPasswordToken -resetPasswordExpire");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User retrieved successfully",
      data: user,
    });

  } catch (error) {
    next(error);
  }
};

// Delete a user by ID
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: null,
    });

  } catch (error) {
    next(error);
  }
};