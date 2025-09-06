import express from "express";
import { protectRoute } from "../middleware/auth.js";
import { 
  getMessages, 
  getUsersForSidebar, 
  markMessageAsSeen, 
  sendMessage 
} from "../controllers/messageController.js";

const messageRouter = express.Router();

// ✅ Specific routes FIRST
messageRouter.get("/users", protectRoute, getUsersForSidebar);

// ✅ Routes with parameters
messageRouter.get("/:id", protectRoute, getMessages);
messageRouter.put("/mark/:id", protectRoute, markMessageAsSeen);
messageRouter.post("/send/:id", protectRoute, sendMessage);

export default messageRouter;