import { Router } from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/:userId", auth, async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: "Invalid user id" });
  const otherUser = await User.findById(userId);
  if (!otherUser) return res.status(404).json({ message: "User not found" });

  const messages = await Message.find({
    $or: [
      { sender: req.userId, recipient: userId },
      { sender: userId, recipient: req.userId }
    ]
  }).sort({ createdAt: 1 }).lean();

  res.json(messages.map(m => ({
    id: m._id, sender: m.sender.toString(), recipient: m.recipient.toString(),
    text: m.text, createdAt: m.createdAt
  })));
});

export default router;
