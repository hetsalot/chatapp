import React, { useContext, useState } from "react";
import assets from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import toast from "react-hot-toast";

const Profile = () => {
  const [selectedImg, setSelectedImg] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { authUser, updateProfile } = useContext(AuthContext);

  const [name, setName] = useState(authUser?.fullName || "");
  const [bio, setBio] = useState(authUser?.bio || "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let profileData = { fullName: name, bio };

      if (selectedImg) {
        const base64Image = await convertToBase64(selectedImg);
        profileData.profilePic = base64Image;
      }

      console.log("Submitting profile data:", {
        ...profileData,
        profilePic: profileData.profilePic ? "Image data provided" : "No image",
      });

      const res = await updateProfile(profileData);

      console.log("Update response:", res);

      if (res?.success) {
        navigate("/");
      } else {
        toast.error(res?.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error("An error occurred while updating profile");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to convert file to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle file selection with validation
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size should be less than 10MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image file");
        return;
      }

      console.log("Selected file:", {
        name: file.name,
        size: file.size,
        type: file.type,
      });

      setSelectedImg(file);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-no-repeat flex items-center justify-center">
      <div className="w-5/6 max-w-2xl backdrop-blur-2xl text-gray-300 border-2 border-gray-600 flex items-center justify-center max-sm:flex-col-reverse rounded-lg">
        <form
          className="flex flex-col gap-5 p-10 flex-1"
          onSubmit={handleSubmit}
        >
          <h3 title="Profile Details" className="text-lg">
            Profile Details
          </h3>
          <label
            htmlFor="avatar"
            className="flex items-center gap-3 cursor-pointer"
          >
            <input
              accept=".png, .jpg, .jpeg"
              hidden
              type="file"
              id="avatar"
              onChange={handleFileSelect}
            />
            <img
              src={
                selectedImg
                  ? URL.createObjectURL(selectedImg)
                  : authUser?.profilePic || assets.avatar_icon
              }
              alt="avatar"
              className="w-12 h-12 rounded-full object-cover"
            />
            upload profile image
          </label>
          <input
            required
            type="text"
            placeholder="Enter your name.."
            className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            required
            rows={4}
            placeholder="Enter your bio.."
            className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          ></textarea>
          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-purple-400 to-violet-600 text-white p-2 rounded-full text-lg cursor-pointer disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </form>
        <img
          src={authUser?.profilePic || assets.logo_icon}
          className={`max-w-44 aspect-square rounded-full mx-10 max-sm:mt-10 ${
            selectedImg ? "rounded-full" : ""
          }`}
          alt="logo"
        />
      </div>
    </div>
  );
};

export default Profile;
