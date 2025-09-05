import {v2 as cloudinary} from "cloudinary"
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

// Debug: Check if environment variables are loaded
console.log("🔍 Environment Variables Check:");
console.log("CLOUDINARY_CLOUD_NAME:", process.env.CLOUDINARY_CLOUD_NAME ? "✅ Loaded" : "❌ Missing");
console.log("CLOUDINARY_API_KEY:", process.env.CLOUDINARY_API_KEY ? "✅ Loaded" : "❌ Missing");  
console.log("CLOUDINARY_API_SECRET:", process.env.CLOUDINARY_API_SECRET ? "✅ Loaded" : "❌ Missing");

// Show first few characters for verification (without exposing full keys)
if (process.env.CLOUDINARY_API_KEY) {
    console.log("API_KEY preview:", process.env.CLOUDINARY_API_KEY.substring(0, 6) + "...");
}

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

// Test configuration after setting
console.log("🔧 Cloudinary config set successfully");

export default cloudinary;