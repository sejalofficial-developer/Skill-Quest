import express from "express";
import { getChallenges, getChallengeBySlug, submitChallenge } from "../controllers/challengeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getChallenges);
router.get("/:slug", getChallengeBySlug);
router.post("/:slug/submit", submitChallenge);

export default router;
