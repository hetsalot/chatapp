import Message from "../models/Message.js";
import User from "../models/user.js"
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

//get all users except logged in user
export const getUsersForSidebar = async (req, res) => {
    try {
        const userId = req.user._id; // ✅ FIXED: was req.user_id
        const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password")

        //count number of messages not seen
        const unseenMessages = {}
        const promises = filteredUsers.map(async (user) => { // ✅ FIXED: renamed map to user
            const messages = await Message.find({ senderId: user._id, recieverId: userId, seen: false })
            if (messages.length > 0) {
                unseenMessages[user._id] = messages.length; // ✅ FIXED: was userId._id
            }
        })
        await Promise.all(promises);
        res.json({ success: true, users: filteredUsers, unseenMessages })
    } catch (err) {
        console.log(err.message) // ✅ FIXED: was err.messsage
        res.json({ success: false, message: err.message }) // ✅ FIXED: was messasge
    }
}

//get all messages for selected user
export const getMessages = async (req, res) => {
    try {
        const { id: selectedUserId } = req.params;
        const myId = req.user._id;
        const messages = await Message.find({
            $or: [
                { senderId: myId, recieverId: selectedUserId },
                { senderId: selectedUserId, recieverId: myId }
            ]
        })
        await Message.updateMany({ senderId: selectedUserId, recieverId: myId, seen: false }, { seen: true })
        res.json({ success: true, messages })
    } catch (err) {
        console.log(err.message)
        res.json({ success: false, message: err.message })
    }
}

//api to mark messages seen
export const markMessageAsSeen = async (req, res) => {
    try {
        const { id } = req.params;
        await Message.findByIdAndUpdate(id, { seen: true })
        res.json({ success: true })
    } catch (err) {
        console.log(err.message)
        res.json({ success: false, message: err.message })
    }
}

//send message to selected user
export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const recieverId = req.params.id;
        const senderId = req.user._id;

        let imageUrl;
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }

        const newMessage = await Message.create({
            senderId, recieverId, text, image: imageUrl
        })

        //emit the new msg to the reciever
        const recieverSocketId = userSocketMap[recieverId]
        if (recieverSocketId) {
            io.to(recieverSocketId).emit("newMessage", newMessage) // ✅ FIXED: was .event
        }

        res.json({ success: true, newMessage });

    } catch (err) {
        console.log(err.message)
        res.json({ success: false, message: err.message })
    }
}