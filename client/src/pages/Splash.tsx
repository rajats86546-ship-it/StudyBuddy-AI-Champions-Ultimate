import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { localStorageManager } from "@/lib/localStorage";
import { Sparkles, Brain, Zap } from "lucide-react";

interface SplashProps {
  onComplete: (name: string) => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setIsSubmitting(true);
      setTimeout(() => {
        const progress = {
          name: name.trim(),
          xp: 0,
          streak: 0,
          quizzesTaken: 0,
          lastStudyDate: new Date().toISOString(),
        };
        localStorageManager.setUserProgress(progress);
        onComplete(name.trim());
      }, 600);
    }
  };

  const floatingVariants = {
    animate: {
      y: [0, -20, 0],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  const rotateVariants = {
    animate: {
      rotateY: [0, 360],
      transition: {
        duration: 8,
        repeat: Infinity,
        ease: "linear",
      },
    },
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4 overflow-hidden relative">
      {/* 3D Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-20 w-48 h-48 bg-blue-400/20 rounded-full blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 right-20 w-64 h-64 bg-pink-400/20 rounded-full blur-3xl"
          animate={{
            x: [0, -50, 0],
            y: [0, 50, 0],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-1/2 left-1/3 w-40 h-40 bg-purple-400/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 3D Rotating Logo */}
        <motion.div
          className="text-center mb-8"
          variants={itemVariants}
        >
          <motion.div
            className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-xl border border-white/40 mb-6"
            variants={rotateVariants}
            animate="animate"
            style={{
              perspective: 1000,
            }}
          >
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            >
              <Sparkles className="w-16 h-16 text-white" />
            </motion.div>
          </motion.div>

          <motion.h1
            className="text-5xl font-bold text-white mb-2 drop-shadow-lg"
            variants={itemVariants}
          >
            StudyBuddy AI
          </motion.h1>
          <motion.p className="text-xl text-white/90" variants={itemVariants}>
            Champions Ultimate
          </motion.p>
        </motion.div>

        {/* 3D Card with Depth */}
        <motion.div
          className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/30 p-8 shadow-2xl relative overflow-hidden"
          variants={itemVariants}
          whileHover={{
            scale: 1.02,
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          }}
        >
          {/* Animated gradient overlay */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <motion.div variants={itemVariants}>
              <motion.label
                htmlFor="name-input"
                className="block text-white text-sm font-medium mb-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <span className="flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  Welcome! What's your name?
                </span>
              </motion.label>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              >
                <Input
                  id="name-input"
                  data-testid="input-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:border-white focus:ring-white text-base py-6"
                  required
                  disabled={isSubmitting}
                />
              </motion.div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <motion.div
                whileHover={{ scale: isSubmitting ? 1 : 1.05 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
              >
                <Button
                  data-testid="button-start"
                  type="submit"
                  className="w-full bg-gradient-to-r from-white via-blue-100 to-white text-purple-600 hover:from-blue-50 hover:to-blue-50 font-bold text-lg py-6 relative overflow-hidden disabled:opacity-50"
                  disabled={!name.trim() || isSubmitting}
                >
                  <motion.span
                    className="flex items-center justify-center gap-2"
                    animate={isSubmitting ? { opacity: 0.5 } : {}}
                  >
                    {isSubmitting ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Zap className="w-5 h-5" />
                        </motion.div>
                        Preparing...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        Start Learning
                      </>
                    )}
                  </motion.span>
                </Button>
              </motion.div>
            </motion.div>
          </form>
        </motion.div>

        {/* Floating feature icons */}
        <motion.div
          className="mt-8 flex justify-center gap-4"
          variants={itemVariants}
        >
          {[
            { icon: Brain, label: "AI Tutor", color: "blue" },
            { icon: Zap, label: "Quick Quiz", color: "purple" },
            { icon: Sparkles, label: "Smart Cards", color: "pink" },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                variants={floatingVariants}
                animate="animate"
                transition={{ delay: idx * 0.2 }}
              >
                <div className="flex flex-col items-center gap-1">
                  <motion.div
                    className={`w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center cursor-pointer`}
                    whileHover={{
                      scale: 1.2,
                      boxShadow: "0 0 20px rgba(255,255,255,0.3)",
                    }}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </motion.div>
                  <span className="text-xs text-white/70">{item.label}</span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.p className="text-center text-white/70 text-sm mt-8" variants={itemVariants}>
          Your AI-powered study companion ✨
        </motion.p>
      </motion.div>
    </div>
  );
}
