import mongoose from "mongoose";

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    args: { type: [mongoose.Schema.Types.Mixed], required: true },
    expected: { type: mongoose.Schema.Types.Mixed, required: true },
    hidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    points: { type: Number, required: true, min: 1 },
    order: { type: Number, default: 0 },
    description: { type: String, required: true },
    constraints: { type: [String], default: [] },
    examples: { type: [exampleSchema], default: [] },
    functionName: { type: String, required: true },
    starterCode: { type: String, required: true },
    testCases: { type: [testCaseSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Challenge", challengeSchema);
