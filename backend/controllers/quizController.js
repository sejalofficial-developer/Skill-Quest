import QuizQuestion from "../models/QuizQuestion.js";
import Submission from "../models/Submission.js";
import User from "../models/User.js";

// LIST QUIZ QUESTIONS (never sends correctAnswer to client)
export const getQuizQuestions = async (req, res) => {
  try {
    const { category, difficulty } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (difficulty && ["Easy", "Medium", "Hard"].includes(difficulty)) {
      filter.difficulty = difficulty;
    }

    const [questions, categories] = await Promise.all([
      QuizQuestion.find(filter)
        .select("-correctAnswer -explanation")
        .sort({ difficulty: 1, category: 1, slug: 1 }),
      QuizQuestion.distinct("category"),
    ]);

    return res.status(200).json({
      questions: questions.map((q) => ({
        id: q._id,
        slug: q.slug,
        category: q.category,
        difficulty: q.difficulty,
        points: q.points,
        question: q.question,
        options: q.options,
      })),
      categories: categories.sort(),
    });
  } catch (error) {
    console.error("GetQuizQuestions error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// GRADE QUIZ SERVER-SIDE
export const submitQuiz = async (req, res) => {
  try {
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    const category = typeof req.body?.category === "string" ? req.body.category : "All";
    const difficulty =
      typeof req.body?.difficulty === "string" && ["Easy", "Medium", "Hard"].includes(req.body.difficulty)
        ? req.body.difficulty
        : "Mixed";

    if (answers.length === 0) {
      return res.status(400).json({ message: "At least one answer is required" });
    }

    const questionIds = answers
      .map((a) => a?.questionId)
      .filter((id) => typeof id === "string" && id.trim());

    const dbQuestions = await QuizQuestion.find({ _id: { $in: questionIds } });
    if (dbQuestions.length === 0) {
      return res.status(400).json({ message: "No matching quiz questions found" });
    }

    const answerMap = new Map(
      answers.map((a) => [String(a.questionId), typeof a.selectedOption === "string" ? a.selectedOption : ""])
    );

    let correctCount = 0;
    let pointsAwarded = 0;
    const review = dbQuestions.map((q) => {
      const selectedOption = answerMap.get(String(q._id)) || "";
      const isCorrect = selectedOption === q.correctAnswer;
      if (isCorrect) {
        correctCount += 1;
        pointsAwarded += q.points;
      }
      return {
        questionId: q._id,
        question: q.question,
        category: q.category,
        difficulty: q.difficulty,
        selectedOption,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        points: isCorrect ? q.points : 0,
      };
    });

    const totalCount = dbQuestions.length;
    const scorePercent = Math.round((correctCount / totalCount) * 100);
    const passed = scorePercent >= 60;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.totalPoints = (user.totalPoints || 0) + pointsAwarded;
    user.lastActiveAt = new Date();
    await user.save();

    await Submission.create({
      user: user._id,
      type: "quiz",
      title: category !== "All" ? `${category} MCQ Test` : "Programming MCQ Test",
      category: category !== "All" ? category : "Mixed",
      difficulty,
      passed,
      scorePercent,
      passedCount: correctCount,
      totalCount,
      pointsAwarded,
    });

    return res.status(200).json({
      message: `Quiz graded! You scored ${correctCount}/${totalCount} (${scorePercent}%).`,
      result: {
        correctCount,
        totalCount,
        scorePercent,
        passed,
        pointsAwarded,
        totalPoints: user.totalPoints,
        review,
      },
    });
  } catch (error) {
    console.error("SubmitQuiz error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
