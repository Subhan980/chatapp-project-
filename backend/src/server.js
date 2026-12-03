import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import mongoose from "mongoose";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Message from "./models/Message.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import messageRoutes from "./routes/messages.js";

const required = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing ${key} in backend/.env`);
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL, methods: ["GET", "POST"] } });

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = payload.userId;
    next();
  } catch {
    next(new Error("Invalid socket token"));
  }
});

io.on("connection", socket => {
  socket.join(socket.userId);

  socket.on("private_message", async (payload, callback) => {
    try {
      const recipient = String(payload?.recipient || "");
      const text = String(payload?.text || "").trim();
      if (!mongoose.isValidObjectId(recipient) || !text || text.length > 4000) {
        return callback?.({ error: "A valid recipient and message (1–4000 characters) are required" });
      }
      const message = await Message.create({ sender: socket.userId, recipient, text });
      const outgoing = {
        id: message._id, sender: socket.userId, recipient, text: message.text,
        createdAt: message.createdAt
      };
      io.to(socket.userId).to(recipient).emit("new_message", outgoing);
      callback?.({ message: outgoing });
    } catch {
      callback?.({ error: "Message could not be sent" });
    }
  });
});

const port = process.env.PORT || 5000;
await mongoose.connect(process.env.MONGO_URI);
server.listen(port, "0.0.0.0", () => {
  console.log(`API and Socket.IO listening on port ${port}`);
});
