import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { localStorageManager } from "@/lib/localStorage";
import { apiRequest } from "@/lib/queryClient";
import { FileText, Upload, CheckCircle, XCircle, RotateCcw } from "lucide-react";
import confetti from "canvas-confetti";
import * as pdfjsLib from "pdfjs-dist";
import type { Quiz, QuizQuestion } from "@shared/schema";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const QUESTION_COUNTS = [5, 10, 20, 30, 40, 50, 100];

export default function QuizPage() {
  const [step, setStep] = useState<"upload" | "select" | "quiz" | "results">("upload");
  const [pdfText, setPdfText] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const { toast } = useToast();
  const { addXP, incrementQuizCount } = useUser();

  const extractTextFromPDF = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(" ");
      fullText += pageText + " ";
    }

    return fullText.trim();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid file",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
      return;
    }

    try {
      const text = await extractTextFromPDF(file);
      if (text.length < 100) {
        toast({
          title: "PDF too short",
          description: "Please upload a PDF with more content",
          variant: "destructive",
        });
        return;
      }

      setPdfText(text);
      setPdfName(file.name);
      setStep("select");
      toast({ title: "PDF uploaded successfully" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to extract text from PDF",
        variant: "destructive",
      });
    }
  };

  const generateQuizMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/quiz/generate", {
        pdfText,
        questionCount,
      });
    },
    onSuccess: (data) => {
      const newQuiz: Quiz = {
        id: Date.now().toString(),
        pdfName,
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
    
    const xpEarned = Math.max(10, Math.round(score / 2));
    addXP(xpEarned);

    if (score >= 80) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }

    setStep("results");
  };

  const handleRestart = () => {
    setStep("upload");
    setPdfText("");
    setPdfName("");
    setQuiz(null);
    setCurrentQuestion(0);
    setSelectedAnswers({});
  };

  if (step === "upload") {
    return (
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          PDF Quiz Generator
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          Upload a PDF to generate custom quizzes
        </p>

        <Card className="border-2 border-dashed border-primary/30 hover-elevate">
          <CardContent className="flex flex-col items-center justify-center p-12">
            <Upload className="w-16 h-16 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload PDF Document</h3>
            <p className="text-sm text-muted-foreground mb-6 text-center">
              Choose a PDF file to generate questions from
            </p>
            <label htmlFor="pdf-upload">
              <Button data-testid="button-upload" asChild>
                <span>Select PDF File</span>
              </Button>
            </label>
            <input
              id="pdf-upload"
              data-testid="input-pdf"
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "select") {
    return (
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">Select Question Count</h2>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">PDF: {pdfName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-muted-foreground">
              How many questions would you like to generate?
            </p>
            <div className="grid grid-cols-4 gap-3">
              {QUESTION_COUNTS.map((count) => (
                <Button
                  key={count}
                  data-testid={`button-count-${count}`}
                  variant={questionCount === count ? "default" : "outline"}
                  onClick={() => setQuestionCount(count)}
                  className="h-16 text-lg font-semibold"
                >
                  {count}
                </Button>
              ))}
            </div>
            <div className="flex gap-3">
              <Button
                data-testid="button-back"
                variant="outline"
                onClick={() => setStep("upload")}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                data-testid="button-generate"
                onClick={() => generateQuizMutation.mutate()}
                disabled={generateQuizMutation.isPending}
                className="flex-1"
              >
                {generateQuizMutation.isPending ? "Generating..." : "Generate Quiz"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "quiz" && quiz) {
    const question = quiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;
    const allAnswered = Object.keys(selectedAnswers).length === quiz.questions.length;

    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </span>
            <span className="text-sm text-muted-foreground">{pdfName}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl" data-testid="text-question">
              {question.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {question.options.map((option, idx) => (
              <Button
                key={idx}
                data-testid={`button-option-${idx}`}
                variant={selectedAnswers[currentQuestion] === idx ? "default" : "outline"}
                className="w-full justify-start text-left h-auto py-4 px-6"
                onClick={() => handleAnswerSelect(idx)}
              >
                <span className="font-semibold mr-3">{String.fromCharCode(65 + idx)}.</span>
                <span>{option}</span>
              </Button>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button
            data-testid="button-previous"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>
          <Button
            data-testid="button-next"
            variant="outline"
            onClick={handleNext}
            disabled={currentQuestion === quiz.questions.length - 1}
            className="flex-1"
          >
            Next
          </Button>
          <Button
            data-testid="button-submit"
            onClick={handleSubmit}
            disabled={!allAnswered}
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

    return (
      <div className="max-w-3xl mx-auto">
        <Card className="mb-6 bg-gradient-to-br from-primary/10 to-purple-500/10 border-primary/20">
          <CardContent className="pt-6 text-center">
            <div className="text-6xl font-bold text-primary mb-2" data-testid="text-score">
              {score}%
            </div>
            <p className="text-xl mb-4">
              {correctCount} out of {quiz.questions.length} correct
            </p>
            <p className="text-muted-foreground">
              {score >= 80 ? "Excellent work!" : score >= 60 ? "Good job!" : "Keep practicing!"}
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4 mb-6">
          {quiz.questions.map((q, idx) => {
            const userAnswer = selectedAnswers[idx];
            const isCorrect = userAnswer === q.correctAnswer;

            return (
              <Card key={idx} className={isCorrect ? "border-green-500/50" : "border-red-500/50"}>
                <CardHeader>
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                    )}
                    <CardTitle className="text-base">{q.question}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <span className="font-medium">Your answer: </span>
                    <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                      {q.options[userAnswer]}
                    </span>
                  </div>
                  {!isCorrect && (
                    <div className="text-sm">
                      <span className="font-medium">Correct answer: </span>
                      <span className="text-green-600">{q.options[q.correctAnswer]}</span>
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
          className="w-full"
          size="lg"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Take Another Quiz
        </Button>
      </div>
    );
  }

  return null;
}
