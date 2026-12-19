import express from "express";
import { getQuizQuestions, submitQuiz } from "../controllers/quizController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/questions", getQuizQuestions);
router.post("/submit", submitQuiz);

export default router;
