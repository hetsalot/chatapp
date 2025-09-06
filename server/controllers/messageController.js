import Message from "../models/message.js";
import User from "../models/user.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

// ✅ Get all users except logged-in user
export const getUsersForSidebar = async (req, res) => {
  try {
    const userId = req.user._id;

    const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password");

    // count unseen messages for each user
    const unseenMessages = {};
    await Promise.all(
      filteredUsers.map(async (user) => {
        const messages = await Message.find({
          senderId: user._id,
          receiverId: userId,
          seen: false,
        });
        if (messages.length > 0) unseenMessages[user._id] = messages.length;
      })
    );

    res.json({ success: true, users: filteredUsers, unseenMessages });
  } catch (err) {
    console.error("Sidebar users error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
};

// ✅ Get all messages with a user
export const getMessages = async (req, res) => {
  try {
    const { id: selectedUserId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: selectedUserId },
        { senderId: selectedUserId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    await Message.updateMany(
      { senderId: selectedUserId, receiverId: myId, seen: false },
      { seen: true }
    );

    res.json({ success: true, messages });
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch messages" });
  }
};

// ✅ Mark a single message as seen
export const markMessageAsSeen = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Message.findByIdAndUpdate(id, { seen: true }, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Message not found" });
    }
    res.json({ success: true, message: "Message marked as seen" });
  } catch (err) {
    console.error("Mark seen error:", err);
    res.status(500).json({ success: false, message: "Failed to update message" });
  }
};

// ✅ Send a new message
export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params.id;
    const senderId = req.user._id;

    let imageUrl;
    if (image && image.startsWith("data:image/")) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(image, {
          folder: "messages",
          resource_type: "image",
          transformation: [{ width: 800, crop: "limit" }, { quality: "auto" }],
        });
        imageUrl = uploadResponse.secure_url;
      } catch (uploadErr) {
        console.error("Cloudinary upload error:", uploadErr);
        return res.status(400).json({ success: false, message: "Image upload failed" });
      }
    }

    const newMessage = await Message.create({ senderId, receiverId, text, image: imageUrl });

    // emit message in realtime
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json({ success: true, newMessage });
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ success: false, message: "Failed to send message" });
  }
};
