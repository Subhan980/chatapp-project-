import { Router } from "express";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = Router();
router.get("/", auth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.userId } }).select("username email").sort({ username: 1 });
  res.json(users.map(u => ({ id: u._id, username: u.username, email: u.email })));
});
export default router;
