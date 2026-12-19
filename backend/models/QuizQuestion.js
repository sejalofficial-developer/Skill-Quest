import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },
    points: { type: Number, required: true, min: 1 },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: String, required: true },
    explanation: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("QuizQuestion", quizQuestionSchema);
