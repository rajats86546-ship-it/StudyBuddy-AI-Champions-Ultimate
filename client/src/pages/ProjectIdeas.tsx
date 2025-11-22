import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { apiRequest } from "@/lib/queryClient";
import {
  Lightbulb,
  Zap,
  BookOpen,
  Code,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const DIFFICULTIES = [
  { id: "beginner", label: "Beginner", color: "from-green-500 to-emerald-500", icon: Lightbulb },
  { id: "intermediate", label: "Intermediate", color: "from-blue-500 to-cyan-500", icon: Zap },
  { id: "advanced", label: "Advanced", color: "from-purple-500 to-pink-500", icon: Code },
];

export default function ProjectIdeas() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [projects, setProjects] = useState<Array<any> | null>(null);
  const { toast } = useToast();
  const { addXP } = useUser();

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/projects/generate", {
        topic,
        difficulty,
      });
    },
    onSuccess: (data) => {
      setProjects(data.projects || []);
      addXP(20);
      toast({ title: "Project ideas generated!" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate project ideas. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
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

  return (
    <motion.div
      className="max-w-6xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6 pb-4 border-b border-primary/20">
        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-yellow-600 to-orange-600 rounded-xl">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          Project Idea Generator
        </h2>
        <p className="text-sm text-muted-foreground">Generate awesome project ideas for any topic</p>
      </div>

      {!projects ? (
        <Card className="border-2 border-primary/30 bg-gradient-to-br from-yellow-500/10 to-orange-500/10">
          <CardContent className="pt-8">
            <div className="space-y-6">
              {/* Topic Input */}
              <div>
                <label className="block text-sm font-medium mb-2">Enter a Topic</label>
                <Input
                  data-testid="input-project-topic"
                  placeholder="e.g., Web Development, Data Science, AI/ML..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="text-lg h-12"
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                />
              </div>

              {/* Difficulty Selection */}
              <div>
                <label className="block text-sm font-medium mb-3">Choose Difficulty</label>
                <div className="grid grid-cols-3 gap-4">
                  {DIFFICULTIES.map((diff) => {
                    const Icon = diff.icon;
                    return (
                      <Button
                        key={diff.id}
                        data-testid={`button-difficulty-${diff.id}`}
                        onClick={() => setDifficulty(diff.id as any)}
                        variant="outline"
                        className={`h-auto p-4 flex flex-col items-center gap-2 transition-all ${
                          difficulty === diff.id ? "ring-2 ring-primary" : ""
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-sm font-medium">{diff.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Generate Button */}
              <Button
                data-testid="button-generate-projects"
                onClick={handleGenerate}
                disabled={!topic.trim() || generateMutation.isPending}
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
                size="lg"
              >
                {generateMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating Ideas...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Generate Project Ideas
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-foreground">{topic}</h3>
              <Badge className="bg-yellow-600/20 text-yellow-700 dark:text-yellow-300 mt-2">
                {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </Badge>
            </div>
            <Button
              data-testid="button-new-topic"
              variant="outline"
              onClick={() => {
                setProjects(null);
                setTopic("");
              }}
            >
              New Topic
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project: any) => (
              <Card
                key={project.id}
                className="border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-500/5 to-orange-500/5 hover-elevate transition-all"
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-start justify-between gap-2">
                    <span>{project.title}</span>
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {project.description}
                  </p>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">Key Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {(project.skills || []).map((skill: string, idx: number) => (
                        <Badge
                          key={idx}
                          className="bg-blue-600/20 text-blue-700 dark:text-blue-300"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button
                    data-testid={`button-start-project-${project.id}`}
                    variant="outline"
                    className="w-full text-xs hover-elevate"
                  >
                    <ArrowRight className="w-3 h-3 mr-1" />
                    Start Project
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
