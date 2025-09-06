import cloudinary from "../lib/cloudinary.js"; 
import { generateToken } from "../lib/utils.js";
import User from "../models/user.js";
import bcrypt from "bcryptjs";

// ✅ Signup
export const signUp = async (req, res) => {
  try {
    const { email, fullName, password, bio } = req.body;
    if (!email || !fullName || !password || !bio) {
      return res.status(400).json({ success: false, message: "Missing details" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ email, fullName, password: hashedPassword, bio });

    const token = generateToken(newUser._id);
    res.status(201).json({
      success: true,
      message: "User created successfully",
      userData: { ...newUser.toObject(), password: undefined },
      token,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ success: false, message: "Server error during signup" });
  }
};

// ✅ Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const userData = await User.findOne({ email });
    if (!userData) return res.status(404).json({ success: false, message: "User not found" });

    const isMatch = await bcrypt.compare(password, userData.password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = generateToken(userData._id);
    res.json({
      success: true,
      message: "Login successful",
      userData: { ...userData.toObject(), password: undefined },
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

// ✅ Auth check
export const checkAuth = async (req, res) => {
  res.json({ success: true, message: "User is authenticated", user: req.user });
};

// ✅ Update profile
export const updateProfile = async (req, res) => {
  try {
    const { profilePic, bio, fullName } = req.body;
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

    const existingUser = await User.findById(userId);
    if (!existingUser) return res.status(404).json({ success: false, message: "User not found" });

    const updateData = { bio, fullName };

    if (profilePic && profilePic.startsWith("data:image/")) {
      try {
        const upload = await cloudinary.uploader.upload(profilePic, {
          folder: "profiles",
          resource_type: "image",
          transformation: [{ width: 500, height: 500, crop: "limit" }, { quality: "auto" }],
        });
        updateData.profilePic = upload.secure_url;
      } catch (uploadErr) {
        console.error("Cloudinary error:", uploadErr);
        return res.status(400).json({ success: false, message: "Image upload failed" });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).select("-password");
    res.json({ success: true, message: "Profile updated successfully", user: updatedUser });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ success: false, message: "Server error during profile update" });
  }
};
