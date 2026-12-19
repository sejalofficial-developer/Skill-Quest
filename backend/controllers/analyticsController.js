import Challenge from "../models/Challenge.js";
import Submission from "../models/Submission.js";
import User from "../models/User.js";

const maskEmail = (email) => {
  if (!email || !email.includes("@")) return "";
  const [local, domain] = email.split("@");
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
};

// LEADERBOARD
export const getLeaderboard = async (req, res) => {
  try {
    const [users, submissionStats] = await Promise.all([
      User.find({})
        .select("name email totalPoints solvedChallenges lastActiveAt")
        .sort({ totalPoints: -1, updatedAt: 1 })
        .limit(50),
      Submission.aggregate([
        {
          $group: {
            _id: "$user",
            totalAttempts: { $sum: 1 },
            passedAttempts: { $sum: { $cond: ["$passed", 1, 0] } },
            avgScore: { $avg: "$scorePercent" },
          },
        },
      ]),
    ]);

    const statsMap = new Map(submissionStats.map((s) => [String(s._id), s]));

    const ranked = users
      .map((u) => {
        const stats = statsMap.get(String(u._id));
        const solvedCount = Array.isArray(u.solvedChallenges) ? u.solvedChallenges.length : 0;
        const totalAttempts = stats?.totalAttempts || 0;
        const accuracy = stats?.avgScore ? Math.round(stats.avgScore) : 0;
        return {
          id: u._id,
          name: u.name || u.email.split("@")[0],
          emailMasked: maskEmail(u.email),
          totalPoints: u.totalPoints || 0,
          solvedCount,
          totalAttempts,
          accuracy,
          isCurrentUser: String(u._id) === String(req.userId),
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints || b.solvedCount - a.solvedCount || b.accuracy - a.accuracy)
      .map((entry, idx) => ({
        rank: idx + 1,
        ...entry,
      }));

    return res.status(200).json({ leaderboard: ranked });
  } catch (error) {
    console.error("GetLeaderboard error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// USER PERFORMANCE ANALYTICS
export const getAnalytics = async (req, res) => {
  try {
    const [user, allChallenges, userSubmissions, allUsers] = await Promise.all([
      User.findById(req.userId).select("name email totalPoints solvedChallenges lastActiveAt"),
      Challenge.find({}).select("slug difficulty category"),
      Submission.find({ user: req.userId }).sort({ createdAt: -1 }),
      User.find({}).select("totalPoints solvedChallenges").sort({ totalPoints: -1 }),
    ]);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const solvedSet = new Set(user.solvedChallenges || []);

    // Rank
    const rankIndex = allUsers.findIndex((u) => String(u._id) === String(user._id));
    const rank = rankIndex >= 0 ? rankIndex + 1 : allUsers.length;

    // Difficulty breakdown (challenges solved vs total)
    const difficultyLevels = ["Easy", "Medium", "Hard"];
    const difficultyBreakdown = difficultyLevels.map((level) => {
      const levelChallenges = allChallenges.filter((c) => c.difficulty === level);
      const solved = levelChallenges.filter((c) => solvedSet.has(c.slug)).length;
      return {
        difficulty: level,
        solved,
        total: levelChallenges.length,
        percent: levelChallenges.length > 0 ? Math.round((solved / levelChallenges.length) * 100) : 0,
      };
    });

    // Quiz & challenge summary
    const quizSubmissions = userSubmissions.filter((s) => s.type === "quiz");
    const challengeSubmissions = userSubmissions.filter((s) => s.type === "challenge");
    const avgQuizScore =
      quizSubmissions.length > 0
        ? Math.round(quizSubmissions.reduce((sum, s) => sum + s.scorePercent, 0) / quizSubmissions.length)
        : 0;
    const challengePassRate =
      challengeSubmissions.length > 0
        ? Math.round(
            (challengeSubmissions.filter((s) => s.passed).length / challengeSubmissions.length) * 100
          )
        : 0;

    // Category performance across all submissions
    const categoryBuckets = new Map();
    for (const sub of userSubmissions) {
      const key = sub.category || "General";
      const prev = categoryBuckets.get(key) || { category: key, attempts: 0, scoreSum: 0, passed: 0 };
      prev.attempts += 1;
      prev.scoreSum += sub.scorePercent;
      if (sub.passed) prev.passed += 1;
      categoryBuckets.set(key, prev);
    }
    const categoryPerformance = Array.from(categoryBuckets.values())
      .map((b) => ({
        category: b.category,
        attempts: b.attempts,
        passed: b.passed,
        avgScore: Math.round(b.scoreSum / b.attempts),
      }))
      .sort((a, b) => b.avgScore - a.avgScore);

    // Last 7 days activity trend
    const dailyActivity = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const daySubs = userSubmissions.filter((s) => {
        const ts = new Date(s.createdAt);
        return ts >= day && ts < nextDay;
      });

      dailyActivity.push({
        label: day.toLocaleDateString("en-US", { weekday: "short" }),
        date: day.toISOString().slice(0, 10),
        submissions: daySubs.length,
        points: daySubs.reduce((sum, s) => sum + (s.pointsAwarded || 0), 0),
      });
    }

    return res.status(200).json({
      summary: {
        name: user.name || user.email.split("@")[0],
        email: user.email,
        totalPoints: user.totalPoints || 0,
        rank,
        totalUsers: allUsers.length,
        solvedChallenges: solvedSet.size,
        totalChallenges: allChallenges.length,
        totalAttempts: userSubmissions.length,
        quizAttempts: quizSubmissions.length,
        avgQuizScore,
        challengePassRate,
      },
      difficultyBreakdown,
      categoryPerformance,
      dailyActivity,
      recentSubmissions: userSubmissions.slice(0, 12).map((s) => ({
        id: s._id,
        type: s.type,
        title: s.title,
        challengeSlug: s.challengeSlug,
        category: s.category,
        difficulty: s.difficulty,
        passed: s.passed,
        scorePercent: s.scorePercent,
        passedCount: s.passedCount,
        totalCount: s.totalCount,
        pointsAwarded: s.pointsAwarded,
        runtimeMs: s.runtimeMs,
        createdAt: s.createdAt,
      })),
    });
  } catch (error) {
    console.error("GetAnalytics error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
