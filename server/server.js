import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
import { Server } from "socket.io";

dotenv.config();

// ✅ Ensure JWT_SECRET exists
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET missing in .env file");
  process.exit(1);
}

const app = express();
const server = http.createServer(app);

// Allowed frontend origins (local + deployed)
const allowedOrigins = [
  "http://localhost:5173",
  "https://chatapp-frontend-eight-puce.vercel.app",
];

// ✅ Configure Socket.IO with multiple origins
export const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

// Store online users
export const userSocketMap = {}; // userid : socketid

// Socket.IO connection handler
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log("User connected", userId);

  if (userId) userSocketMap[userId] = socket.id;

  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("User disconnected", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

// ✅ Middlewares
app.use(express.json({ limit: "4mb" }));

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

// ✅ Handle all preflight requests
app.options("*", cors());

// ✅ Routes
app.get("/api/status", (req, res) => {
  res.send("API is running...");
});
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

// ✅ Connect DB
connectDB();

// ✅ Start server locally, let Vercel handle prod
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log("Server running on port", PORT);
  });
}

// ✅ Export for Vercel
export default server;
