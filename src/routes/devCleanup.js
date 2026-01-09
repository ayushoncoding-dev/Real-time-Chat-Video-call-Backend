import express from "express";
import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";

const router = express.Router();

router.delete("/cleanup-friend-requests", async (req, res) => {
  try {
    const allUserIds = await User.distinct("_id");

    const result = await FriendRequest.deleteMany({
      $or: [
        { sender: { $nin: allUserIds } },
        { recipient: { $nin: allUserIds } },
      ],
    });

    res.json({ message: "Cleanup complete", deleted: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
