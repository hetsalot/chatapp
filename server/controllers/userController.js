import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/user.js"
import bcrypt from "bcryptjs"

//Signup new user
export const signUp = async (req,res)=>{
    const {email,fullName,password,bio}=req.body;
    try{
        //check if user already exists
        if( !email || !fullName || !password || !bio){
            return res.json({success:false,message:"Missing details"})
        }
        const user=await User.findOne({email});

        if(user){
            return res.json({success:false,message:"User already exists"})
        }

        const salt=await bcrypt.genSalt(10);
        const hashedPassword=await bcrypt.hash(password,salt);

        const newUser=await User.create({
            email,fullName,password:hashedPassword,bio
        })

        const token=generateToken(newUser._id);
        res.json({success:true,message:"User created successfully",userData:newUser,token})

    }catch(err){
        console.log(err.message)
        res.json({success:false,message:err.message})
    }
}

//login fn
export const login=async(req,res)=>{

    try{
        const {email,password}=req.body;
        const userData=await User.findOne({email})
        
        if(!userData){
            return res.json({success:false,message:"User not found"})
        }
        
        const isPasswordCorrect=await bcrypt.compare(password,userData.password)

        if(!isPasswordCorrect){
            return res.json({success:false,message:"Invalid credentials"})
        }
        const token=generateToken(userData._id);
        res.json({success:true,message:"Login successful",userData,token})

    }catch(err){
        console.log(err.message)
        res.json({success:false,message:err.message})
    }
}

//controller to check if user is authenticated
export const checkAuth=async(req,res)=>{
    res.json({success:true,message:"User is authenticated",user:req.user})
}

//controller to update user profile
export const updateProfile = async (req, res) => {
  try {
    const { profilePic, bio, fullName } = req.body;
    const userId = req.user?._id;

    console.log("Update profile request:", { profilePic: profilePic ? "Image provided" : "No image", bio, fullName, userId });

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Check if user exists first
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const updateData = { bio, fullName };

    if (profilePic) {
      try {
        console.log("Attempting to upload to Cloudinary...");
        console.log("Image data preview:", profilePic.substring(0, 100) + "...");
        
        // Validate base64 format
        if (!profilePic.startsWith('data:image/')) {
          console.error("Invalid image format - not a proper base64 data URL");
          return res.json({ 
            success: false, 
            message: "Invalid image format. Please select a valid image file." 
          });
        }
        
        const upload = await cloudinary.uploader.upload(profilePic, {
          folder: "profiles",
          resource_type: "image",
          transformation: [
            { width: 500, height: 500, crop: "limit" },
            { quality: "auto" },
          ],
        });
        
        console.log("Cloudinary upload successful:", upload.secure_url);
        updateData.profilePic = upload.secure_url;
        
      } catch (uploadError) {
        console.error("Detailed Cloudinary upload error:", {
          message: uploadError.message,
          error: uploadError.error,
          http_code: uploadError.http_code,
          name: uploadError.name
        });
        
        let errorMessage = "Failed to upload image. ";
        if (uploadError.message) {
          errorMessage += uploadError.message;
        } else {
          errorMessage += "Please try again with a smaller image.";
        }
        
        return res.json({ 
          success: false, 
          message: errorMessage
        });
      }
    }

    console.log("Updating user with data:", updateData);

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
    }).select("-password"); // Don't return password

    if (!updatedUser) {
      return res.json({ success: false, message: "Failed to update user" });
    }

    console.log("User updated successfully:", updatedUser._id);

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
    
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error occurred. Please try again." 
    });
  }
};