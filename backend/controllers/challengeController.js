import Challenge from "../models/Challenge.js";
import Submission from "../models/Submission.js";
import User from "../models/User.js";

// LIST CHALLENGES
export const getChallenges = async (req, res) => {
  try {
    const { difficulty, category, search } = req.query;
    const filter = {};

    if (difficulty && ["Easy", "Medium", "Hard"].includes(difficulty)) {
      filter.difficulty = difficulty;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: escaped, $options: "i" };
    }

    const [challenges, user] = await Promise.all([
      Challenge.find(filter).sort({ order: 1, title: 1 }).select("-testCases"),
      User.findById(req.userId).select("solvedChallenges"),
    ]);

    const solvedSet = new Set(user?.solvedChallenges || []);
    const allCategories = await Challenge.distinct("category");

    return res.status(200).json({
      challenges: challenges.map((c) => ({
        id: c._id,
        slug: c.slug,
        title: c.title,
        difficulty: c.difficulty,
        category: c.category,
        points: c.points,
        description: c.description,
        solved: solvedSet.has(c.slug),
      })),
      categories: allCategories.sort(),
    });
  } catch (error) {
    console.error("GetChallenges error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// GET SINGLE CHALLENGE
export const getChallengeBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const [challenge, user] = await Promise.all([
      Challenge.findOne({ slug }),
      User.findById(req.userId).select("solvedChallenges"),
    ]);

    if (!challenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    const solved = Boolean(user?.solvedChallenges?.includes(challenge.slug));

    return res.status(200).json({
      challenge: {
        id: challenge._id,
        slug: challenge.slug,
        title: challenge.title,
        difficulty: challenge.difficulty,
        category: challenge.category,
        points: challenge.points,
        description: challenge.description,
        constraints: challenge.constraints,
        examples: challenge.examples,
        functionName: challenge.functionName,
        starterCode: challenge.starterCode,
        testCases: challenge.testCases,
        solved,
      },
    });
  } catch (error) {
    console.error("GetChallengeBySlug error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// SUBMIT CHALLENGE RESULT
export const submitChallenge = async (req, res) => {
  try {
    const { slug } = req.params;
    const challenge = await Challenge.findOne({ slug });
    if (!challenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    const totalTests = challenge.testCases.length;
    const rawPassed = Number(req.body?.passedTests);
    const passedCount = Number.isFinite(rawPassed)
      ? Math.max(0, Math.min(totalTests, Math.floor(rawPassed)))
      : 0;
    const runtimeMs = Number.isFinite(Number(req.body?.runtimeMs))
      ? Math.max(0, Math.round(Number(req.body.runtimeMs)))
      : 0;
    const code = typeof req.body?.code === "string" ? req.body.code.slice(0, 10000) : "";

    const passed = totalTests > 0 && passedCount === totalTests;
    const scorePercent = totalTests > 0 ? Math.round((passedCount / totalTests) * 100) : 0;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const alreadySolved = user.solvedChallenges.includes(challenge.slug);
    let pointsAwarded = 0;

    if (passed && !alreadySolved) {
      pointsAwarded = challenge.points;
      user.totalPoints = (user.totalPoints || 0) + pointsAwarded;
      user.solvedChallenges.push(challenge.slug);
    }

    user.lastActiveAt = new Date();
    await user.save();

    const submission = await Submission.create({
      user: user._id,
      type: "challenge",
      challengeSlug: challenge.slug,
      title: challenge.title,
      category: challenge.category,
      difficulty: challenge.difficulty,
      passed,
      scorePercent,
      passedCount,
      totalCount: totalTests,
      pointsAwarded,
      runtimeMs,
      code,
    });

    return res.status(200).json({
      message: passed
        ? alreadySolved
          ? "All test cases passed! (Already solved — no extra points)"
          : `Challenge solved! +${pointsAwarded} points earned.`
        : `Passed ${passedCount}/${totalTests} test cases. Keep trying!`,
      submission: {
        id: submission._id,
        passed,
        scorePercent,
        passedCount,
        totalCount: totalTests,
        pointsAwarded,
        runtimeMs,
        alreadySolved,
      },
      totalPoints: user.totalPoints,
      solvedChallenges: user.solvedChallenges,
    });
  } catch (error) {
    console.error("SubmitChallenge error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
