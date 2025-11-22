import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { localStorageManager } from "@/lib/localStorage";
import { apiRequest } from "@/lib/queryClient";
import { Send, Volume2, Sparkles, Trash2 } from "lucide-react";
import type { ChatMessage } from "@shared/schema";

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { addXP } = useUser();

  useEffect(() => {
    const history = localStorageManager.getChatHistory();
    setMessages(history);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      return await apiRequest("POST", "/api/chat", { 
        message,
        conversationHistory: messages.slice(-10),
      });
    },
    onSuccess: (data) => {
      const aiMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content: data.response,
        followUpQuestions: data.followUpQuestions || [],
        timestamp: Date.now(),
      };
      
      setMessages((prev) => [...prev, aiMessage]);
      localStorageManager.addChatMessage(aiMessage);
      addXP(10);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    localStorageManager.addChatMessage(userMessage);
    chatMutation.mutate(input.trim());
    setInput("");
  };

  const handleFollowUp = (question: string) => {
    setInput(question);
  };

  const handleSpeak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleClear = () => {
    setMessages([]);
    localStorageManager.clearChatHistory();
    toast({ title: "Chat cleared" });
  };

  return (
    <motion.div
      className="flex flex-col h-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4 pb-4 border-b border-primary/20">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              AI Tutor Chat
            </h2>
            <p className="text-sm text-muted-foreground">Ask anything, get instant study help</p>
          </div>
          {messages.length > 0 && (
            <Button
              data-testid="button-clear-chat"
              variant="outline"
              size="sm"
              onClick={handleClear}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Start a conversation with your AI tutor</p>
          </div>
        )}

        {messages.map((message, idx) => (
          <motion.div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.3 }}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground ml-auto"
                  : "bg-card border border-card-border"
              }`}
            >
              {message.role === "assistant" && (
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge variant="secondary" className="text-xs">
                    AI Tutor
                  </Badge>
                  <Button
                    data-testid={`button-speak-${message.id}`}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => handleSpeak(message.content)}
                  >
                    <Volume2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <p className="text-sm whitespace-pre-wrap" data-testid={`message-${message.role}`}>
                {message.content}
              </p>
              
              {message.role === "assistant" && message.followUpQuestions && message.followUpQuestions.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border space-y-2">
                  <p className="text-xs text-muted-foreground mb-2">Follow-up questions:</p>
                  <div className="flex flex-wrap gap-2">
                    {message.followUpQuestions.map((q, idx) => (
                      <Button
                        key={idx}
                        data-testid={`button-followup-${idx}`}
                        variant="outline"
                        size="sm"
                        onClick={() => handleFollowUp(q)}
                        className="text-xs"
                      >
                        {q}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {chatMutation.isPending && (
          <div className="flex justify-start animate-slide-up">
            <div className="bg-card border border-card-border rounded-2xl p-4 max-w-[80%]">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="bg-card/50 backdrop-blur-sm border border-card-border rounded-xl p-4">
        <div className="flex gap-2">
          <Textarea
            data-testid="input-message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a question..."
            className="resize-none min-h-[60px]"
            disabled={chatMutation.isPending}
          />
          <Button
            data-testid="button-send"
            onClick={handleSend}
            disabled={!input.trim() || chatMutation.isPending}
            size="icon"
            className="h-[60px] w-[60px]"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
