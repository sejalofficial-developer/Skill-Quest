import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["challenge", "quiz"],
      required: true,
    },
    challengeSlug: { type: String, default: "" },
    title: { type: String, required: true },
    category: { type: String, default: "General" },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard", "Mixed"],
      default: "Easy",
    },
    passed: { type: Boolean, default: false },
    scorePercent: { type: Number, required: true, min: 0, max: 100 },
    passedCount: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
    pointsAwarded: { type: Number, default: 0 },
    runtimeMs: { type: Number, default: 0 },
    code: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Submission", submissionSchema);
