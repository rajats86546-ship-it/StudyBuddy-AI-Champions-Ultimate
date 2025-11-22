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

      <div className="perspective-1000 mb-6">
        <Card
          data-testid="card-flashcard"
          onClick={handleFlip}
          className={`cursor-pointer transition-all duration-500 transform hover:scale-105 min-h-[400px] flex items-center justify-center ${
            isFlipped ? "rotate-y-180" : ""
          }`}
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          <CardContent className="pt-12 px-12 text-center" style={{ backfaceVisibility: "hidden" }}>
            <div className={isFlipped ? "hidden" : "block"}>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-4">Front</p>
              <p className="text-2xl font-semibold" data-testid="text-front">
                {card.front}
              </p>
              <p className="text-sm text-muted-foreground mt-8">Click to flip</p>
            </div>
            <div
              className={isFlipped ? "block" : "hidden"}
              style={{ transform: "rotateY(180deg)" }}
            >
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-4">Back</p>
              <p className="text-xl" data-testid="text-back">
                {card.back}
              </p>
              <p className="text-sm text-muted-foreground mt-8">Click to flip back</p>
            </div>
          </CardContent>
        </Card>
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
