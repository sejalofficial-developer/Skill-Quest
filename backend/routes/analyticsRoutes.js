import express from "express";
import { getLeaderboard, getAnalytics } from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/leaderboard", getLeaderboard);
router.get("/analytics", getAnalytics);

export default router;
