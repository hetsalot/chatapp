import express from 'express';
import dotenv from "dotenv";   // ✅ explicit dotenv import
dotenv.config();

// check if JWT_SECRET is loaded
if (!process.env.JWT_SECRET) {
    console.error("❌ JWT_SECRET missing in .env file");
    process.exit(1);
}

import cors from "cors";
import http from "http";
import { connectDB } from './lib/db.js';
import userRouter from './routes/userRoutes.js';
import messageRouter from './routes/messageRoutes.js';
import { Server } from 'socket.io';

//create express app using http server
const app = express();
const server = http.createServer(app);

//initialize socket.io server
export const io = new Server(server, {
    cors: { origin: "*" }
});

//store online users
export const userSocketMap = {}; // userid : socketid

//socket.io connection handler
io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log("User connected", userId);

    if (userId) userSocketMap[userId] = socket.id;

    //emit online users to all connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("disconnect", () => {
        console.log("User disconnected", userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

//middlewares
app.use(express.json({ limit: "4mb" }));
app.use(cors());

//routes
app.use("/api/status", (req, res) => {
    res.send("API is running...");
});
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

//connect to db
await connectDB();

if(process.env.NODE_ENV!=="production"){
    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
        console.log('Server is running on port', PORT);
    });
}

//exporting server for vercel
export default server;