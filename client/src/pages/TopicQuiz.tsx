import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { localStorageManager } from "@/lib/localStorage";
import { apiRequest } from "@/lib/queryClient";
import { 
  Brain, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Zap,
  Star,
  Trophy,
  Sparkles,
  Rocket,
  Target,
  BookOpen,
  Beaker,
  Globe,
  Calculator,
  Lightbulb
} from "lucide-react";
import confetti from "canvas-confetti";
import type { Quiz, QuizQuestion } from "@shared/schema";

const DIFFICULTIES = [
  { 
    id: "easy", 
    label: "Easy", 
    color: "from-green-500 to-emerald-500",
    icon: Target,
    description: "Perfect for beginners"
  },
  { 
    id: "medium", 
    label: "Medium", 
    color: "from-blue-500 to-cyan-500",
    icon: Zap,
    description: "Challenge yourself"
  },
  { 
    id: "hard", 
    label: "Hard", 
    color: "from-purple-500 to-pink-500",
    icon: Trophy,
    description: "Expert level"
  },
];

const CATEGORIES = [
  { id: "science", label: "Science", icon: Beaker, color: "from-blue-400 to-cyan-400" },
  { id: "history", label: "History", icon: BookOpen, color: "from-amber-400 to-orange-400" },
  { id: "literature", label: "Literature", icon: BookOpen, color: "from-purple-400 to-pink-400" },
  { id: "mathematics", label: "Math", icon: Calculator, color: "from-green-400 to-emerald-400" },
  { id: "geography", label: "Geography", icon: Globe, color: "from-teal-400 to-blue-400" },
  { id: "technology", label: "Technology", icon: Rocket, color: "from-indigo-400 to-purple-400" },
  { id: "general", label: "General", icon: Lightbulb, color: "from-yellow-400 to-orange-400" },
];

const QUESTION_COUNTS = [5, 10, 15, 20];

export default function TopicQuiz() {
  const [step, setStep] = useState<"setup" | "quiz" | "results">("setup");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [category, setCategory] = useState<string>("general");
  const [questionCount, setQuestionCount] = useState(10);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const { toast } = useToast();
  const { addXP, incrementQuizCount } = useUser();

  const generateQuizMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/quiz/topic", {
        topic,
        difficulty,
        category,
        questionCount,
      });
    },
    onSuccess: (data) => {
      const newQuiz: Quiz = {
        id: Date.now().toString(),
        pdfName: `${topic} (${difficulty})`,
        questions: data.questions,
      };
      setQuiz(newQuiz);
      setStep("quiz");
      setCurrentQuestion(0);
      setSelectedAnswers({});
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: answerIndex });
  };

  const handleNext = () => {
    if (currentQuestion < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    if (!quiz) return;

    let correctCount = 0;
    quiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const completedQuiz: Quiz = {
      ...quiz,
      score,
      completedAt: Date.now(),
    };

    setQuiz(completedQuiz);
    localStorageManager.addQuiz(completedQuiz);
    incrementQuizCount();
    
    const difficultyMultiplier = { easy: 1, medium: 1.5, hard: 2 }[difficulty];
    const xpEarned = Math.max(15, Math.round((score / 2) * difficultyMultiplier));
    addXP(xpEarned);

    if (score >= 80) {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981'],
      });
    }

    setStep("results");
  };

  const handleRestart = () => {
    setStep("setup");
    setTopic("");
    setQuiz(null);
    setCurrentQuestion(0);
    setSelectedAnswers({});
  };

  if (step === "setup") {
    const selectedCategory = CATEGORIES.find(c => c.id === category);
    
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Topic Quiz Generator
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Generate AI-powered quizzes on any topic
          </p>
        </div>

        <div className="space-y-8">
          {/* Topic Input */}
          <Card className="border-2 border-primary/20 animate-slide-up" style={{ animationDelay: "100ms" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Choose Your Topic
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                data-testid="input-topic"
                placeholder="e.g., Ancient Rome, Photosynthesis, Machine Learning..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="text-lg h-12"
              />
            </CardContent>
          </Card>

          {/* Difficulty Selection */}
          <div className="animate-slide-up" style={{ animationDelay: "200ms" }}>
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              Select Difficulty
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DIFFICULTIES.map((diff) => {
                const Icon = diff.icon;
                return (
                  <Button
                    key={diff.id}
                    data-testid={`button-difficulty-${diff.id}`}
                    onClick={() => setDifficulty(diff.id as any)}
                    variant="outline"
                    className={`h-auto p-0 overflow-hidden hover-elevate active-elevate-2 transition-all duration-300 ${
                      difficulty === diff.id ? "ring-2 ring-primary" : ""
                    }`}
                  >
                    <div className={`w-full p-6 bg-gradient-to-br ${diff.color} ${difficulty === diff.id ? "opacity-100" : "opacity-70"}`}>
                      <Icon className="w-10 h-10 text-white mb-2" />
                      <h4 className="text-xl font-bold text-white mb-1">{diff.label}</h4>
                      <p className="text-sm text-white/90">{diff.description}</p>
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Category Selection */}
          <div className="animate-slide-up" style={{ animationDelay: "300ms" }}>
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              Choose Category
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Button
                    key={cat.id}
                    data-testid={`button-category-${cat.id}`}
                    onClick={() => setCategory(cat.id)}
                    variant={category === cat.id ? "default" : "outline"}
                    className="h-20 flex flex-col gap-2 hover-elevate active-elevate-2 transition-all"
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{cat.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Question Count */}
          <div className="animate-slide-up" style={{ animationDelay: "400ms" }}>
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Number of Questions
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {QUESTION_COUNTS.map((count) => (
                <Button
                  key={count}
                  data-testid={`button-count-${count}`}
                  variant={questionCount === count ? "default" : "outline"}
                  onClick={() => setQuestionCount(count)}
                  className="h-16 text-lg font-semibold hover-elevate active-elevate-2"
                >
                  {count}
                </Button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <div className="animate-slide-up" style={{ animationDelay: "500ms" }}>
            <Button
              data-testid="button-generate"
              onClick={() => generateQuizMutation.mutate()}
              disabled={!topic.trim() || generateQuizMutation.isPending}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              size="lg"
            >
              {generateQuizMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Quiz...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Generate Quiz
                </div>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "quiz" && quiz) {
    const question = quiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;
    const allAnswered = Object.keys(selectedAnswers).length === quiz.questions.length;
    const selectedDiff = DIFFICULTIES.find(d => d.id === difficulty);

    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${selectedDiff?.color} text-white`}>
                {difficulty.toUpperCase()}
              </span>
            </div>
            <span className="text-sm text-muted-foreground">{topic}</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        <Card className="mb-6 border-2 border-primary/20 animate-scale-in bg-gradient-to-br from-white to-purple-50/30 dark:from-gray-900 dark:to-purple-900/20">
          <CardHeader>
            <CardTitle className="text-2xl" data-testid="text-question">
              {question.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {question.options.map((option, idx) => {
              const isSelected = selectedAnswers[currentQuestion] === idx;
              return (
                <Button
                  key={idx}
                  data-testid={`button-option-${idx}`}
                  variant={isSelected ? "default" : "outline"}
                  className={`w-full justify-start text-left h-auto py-5 px-6 transition-all duration-300 ${
                    isSelected 
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent scale-105" 
                      : "hover-elevate active-elevate-2"
                  }`}
                  onClick={() => handleAnswerSelect(idx)}
                >
                  <div className="flex items-center gap-4 w-full">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      isSelected ? "bg-white/20" : "bg-primary/10"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{option}</span>
                    {isSelected && <CheckCircle className="w-5 h-5" />}
                  </div>
                </Button>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button
            data-testid="button-previous"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="hover-elevate active-elevate-2"
          >
            Previous
          </Button>
          <Button
            data-testid="button-next"
            variant="outline"
            onClick={handleNext}
            disabled={currentQuestion === quiz.questions.length - 1}
            className="flex-1 hover-elevate active-elevate-2"
          >
            Next
          </Button>
          <Button
            data-testid="button-submit"
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
          >
            Submit Quiz
          </Button>
        </div>
      </div>
    );
  }

  if (step === "results" && quiz) {
    const score = quiz.score || 0;
    const correctCount = quiz.questions.filter((q, idx) => selectedAnswers[idx] === q.correctAnswer).length;
    const selectedDiff = DIFFICULTIES.find(d => d.id === difficulty);

    return (
      <div className="max-w-4xl mx-auto">
        <Card className="mb-8 border-4 border-primary/30 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 animate-scale-in">
          <CardContent className="pt-8 text-center">
            <div className="mb-4">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 animate-bounce" />
            </div>
            <div className="text-7xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2" data-testid="text-score">
              {score}%
            </div>
            <p className="text-2xl mb-2 font-semibold">
              {correctCount} out of {quiz.questions.length} correct
            </p>
            <div className={`inline-block px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r ${selectedDiff?.color} text-white mb-4`}>
              {difficulty.toUpperCase()} Difficulty
            </div>
            <p className="text-xl text-muted-foreground">
              {score >= 90 ? "🎉 Outstanding! You're a champion!" : 
               score >= 80 ? "⭐ Excellent work!" : 
               score >= 60 ? "👍 Good job!" : 
               "💪 Keep practicing!"}
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4 mb-6">
          {quiz.questions.map((q, idx) => {
            const userAnswer = selectedAnswers[idx];
            const isCorrect = userAnswer === q.correctAnswer;

            return (
              <Card key={idx} className={`border-2 transition-all hover-elevate ${
                isCorrect 
                  ? "border-green-500/50 bg-green-50/50 dark:bg-green-900/10" 
                  : "border-red-500/50 bg-red-50/50 dark:bg-red-900/10"
              }`}>
                <CardHeader>
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1 animate-pulse" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1 animate-pulse" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-muted-foreground">Question {idx + 1}</span>
                      </div>
                      <CardTitle className="text-lg">{q.question}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <span className="font-medium">Your answer: </span>
                    <span className={`font-semibold ${isCorrect ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                      {q.options[userAnswer]}
                    </span>
                  </div>
                  {!isCorrect && (
                    <div className="text-sm">
                      <span className="font-medium">Correct answer: </span>
                      <span className="font-semibold text-green-600 dark:text-green-400">{q.options[q.correctAnswer]}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Button
          data-testid="button-restart"
          onClick={handleRestart}
          className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          size="lg"
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          Create New Quiz
        </Button>
      </div>
    );
  }

  return null;
}
