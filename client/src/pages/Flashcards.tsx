import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { localStorageManager } from "@/lib/localStorage";
import { apiRequest } from "@/lib/queryClient";
import { Brain, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import type { FlashcardSet } from "@shared/schema";

export default function Flashcards() {
  const [topic, setTopic] = useState("");
  const [flashcardSet, setFlashcardSet] = useState<FlashcardSet | null>(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const { toast } = useToast();
  const { addXP } = useUser();

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/flashcards/generate", { topic });
    },
    onSuccess: (data) => {
      const newSet: FlashcardSet = {
        id: Date.now().toString(),
        topic,
        cards: data.cards,
        createdAt: Date.now(),
      };
      setFlashcardSet(newSet);
      localStorageManager.addFlashcardSet(newSet);
      setCurrentCard(0);
      setIsFlipped(false);
      addXP(15);
      toast({ title: "Flashcards generated!" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate flashcards. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast({
        title: "Empty topic",
        description: "Please enter a topic",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate();
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (flashcardSet && currentCard < flashcardSet.cards.length - 1) {
      setCurrentCard(currentCard + 1);
      setIsFlipped(false);
    }
  };

  const handlePrevious = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1);
      setIsFlipped(false);
    }
  };

  const handleReset = () => {
    setFlashcardSet(null);
    setTopic("");
    setCurrentCard(0);
    setIsFlipped(false);
  };

  if (!flashcardSet) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 pb-4 border-b border-primary/20">
          <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-orange-600 to-red-600 rounded-xl">
              <Brain className="w-5 h-5 text-white" />
            </div>
            Flashcard Maker
          </h2>
          <p className="text-sm text-muted-foreground">Generate AI-powered flashcards on any topic</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleGenerate} className="space-y-6">
              <div>
                <label htmlFor="topic-input" className="block text-sm font-medium mb-2">
                  Enter a topic
                </label>
                <Input
                  id="topic-input"
                  data-testid="input-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., World War II, Photosynthesis, Algebra..."
                  disabled={generateMutation.isPending}
                />
              </div>
              <Button
                data-testid="button-generate"
                type="submit"
                className="w-full"
                size="lg"
                disabled={!topic.trim() || generateMutation.isPending}
              >
                {generateMutation.isPending ? "Generating 10 Flashcards..." : "Generate Flashcards"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const card = flashcardSet.cards[currentCard];

  return (
    <motion.div
      className="max-w-3xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6 pb-4 border-b border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-orange-600 to-red-600 rounded-xl">
                <Brain className="w-5 h-5 text-white" />
              </div>
              {flashcardSet.topic}
            </h2>
            <p className="text-sm text-muted-foreground">Card {currentCard + 1} of {flashcardSet.cards.length}</p>
          </div>
          <Button
            data-testid="button-new-set"
            variant="outline"
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            New Topic
          </Button>
        </div>
      </div>

      <div className="mb-6 perspective" style={{ perspective: "1000px" }}>
        <div
          data-testid="card-flashcard"
          onClick={handleFlip}
          className="relative w-full min-h-[400px] cursor-pointer transition-transform duration-500 transform hover:scale-105"
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front side */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-xl p-8 flex items-center justify-center shadow-lg"
            style={{
              backfaceVisibility: "hidden",
            }}
          >
            <div className="text-center">
              <p className="text-xs text-white/70 uppercase tracking-widest mb-4 font-semibold">Question</p>
              <p className="text-3xl font-bold text-white mb-6" data-testid="text-front">
                {card.front}
              </p>
              <p className="text-sm text-white/80">Click to reveal answer</p>
            </div>
          </div>

          {/* Back side */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 rounded-xl p-8 flex items-center justify-center shadow-lg"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-center">
              <p className="text-xs text-white/70 uppercase tracking-widest mb-4 font-semibold">Answer</p>
              <p className="text-2xl font-bold text-white" data-testid="text-back">
                {card.back}
              </p>
              <p className="text-sm text-white/80 mt-6">Click to see question</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Button
          data-testid="button-previous"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentCard === 0}
          size="lg"
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          Previous
        </Button>
        <span className="text-sm text-muted-foreground min-w-[100px] text-center">
          {currentCard + 1} / {flashcardSet.cards.length}
        </span>
        <Button
          data-testid="button-next"
          variant="outline"
          onClick={handleNext}
          disabled={currentCard === flashcardSet.cards.length - 1}
          size="lg"
        >
          Next
          <ChevronRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </motion.div>
  );
}
