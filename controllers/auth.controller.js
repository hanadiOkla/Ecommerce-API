import User from "../models/User.model.js";
import OTP from "../models/OTP.model.js";
import JWT from "jsonwebtoken";
import { sendEmail } from "../utils/sendEmail.js";
import bcryptjs from "bcryptjs";
import generateToken from "../utils/generateToken.js"; // Added for Mostafa's task
import crypto from "crypto";

export const sendRegisterOtp = async (req, res) => {
  try {
    const { firstName, lastName, username, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("DEV REGISTER OTP:", otp);

    // delete old OTP
    await OTP.deleteMany({ email });

    await OTP.create({
      email,
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
      userData: {
        firstName,
        lastName,
        email,
        username,
        password,
        phone,
      },
    });

    // send Email (fallback gracefully in dev if SMTP credentials aren't configured)
    try {
      await sendEmail(
        email,
        "Verify Your Account", // subject
        `
        <div style="font-family: Arial; padding: 20px;">
          <h2>Email Verification</h2>

          <p>Your verification code is:</p>

          <h1 style="color:#2563eb;">
          ${otp}
          </h1>

          <p>
              This code will expire in 10 minutes.
          </p>
        </div>
        `
      );
    } catch (mailError) {
      console.warn("Email send skipped/failed in dev:", mailError.message);
    }

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Verify Register OTP & Create User
export const verifyRegisterOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const otpRecord = await OTP.findOne({ email });
    if (!otpRecord || otpRecord.expiresAt < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    const isMatch = await otpRecord.compareOtp(otp);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP code",
      });
    }

    // Create user using temporary userData
    const newUser = await User.create({
      ...otpRecord.userData,
      isVerified: true,
    });

    // Clean up OTP record
    await OTP.deleteOne({ _id: otpRecord._id });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Login User
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address first",
      });
    }

    const token = generateToken(user);

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    };
    res.cookie("token", token, cookieOptions);

    user.password = undefined;

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: { user, token },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Logout User
export const logout = async (req, res) => {
  try {
    res.cookie("token", "none", {
      expires: new Date(Date.now() + 10 * 1000), // expires in 10 seconds
      httpOnly: true,
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
      data: {},
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Forgot Password ------- Send OTP
export const forgotPasswordSendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const genericMessage = "If this email exists, a code was sent";

    const user = await User.findOne({ email: email?.toLowerCase().trim() });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("DEV RESET OTP:", otp);

    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    user.resetPasswordToken = hashedOtp;
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);

    await user.save({ validateBeforeSave: false });

    try {
      await sendEmail(
        user.email,
        "Reset Your Password",
        `
        <div style="font-family: Arial; padding: 20px;">
          <h2>Password Reset</h2>

          <p>Your password reset code is:</p>

          <h1 style="color:#2563eb;">
          ${otp}
          </h1>

          <p>
              This code will expire in 10 minutes.
          </p>
        </div>
        `
      );
    } catch (mailError) {
      console.warn("Reset email send skipped/failed in dev:", mailError.message);
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Reset Password - Verify OTP & Set New Password
export const resetPasswordVerifyOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email: email?.toLowerCase().trim(),
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+password");

    if (!user || !user.resetPasswordToken) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    const hashedOtp = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    if (hashedOtp !== user.resetPasswordToken) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
      data: {
        id: user._id,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 7. Get Current Logged-in User
export const me = async (req, res, next) => {
  try {
    const user = req.user.toObject();

    delete user.password;
    delete user.resetPasswordToken;
    delete user.resetPasswordExpire;

    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};