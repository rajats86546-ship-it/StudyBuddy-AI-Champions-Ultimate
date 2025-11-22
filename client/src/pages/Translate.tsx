import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { apiRequest } from "@/lib/queryClient";
import { Languages, ArrowRight } from "lucide-react";

const LANGUAGES = [
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
];

export default function Translate() {
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("es");
  const { toast } = useToast();
  const { addXP } = useUser();

  const translateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/translate", {
        text: sourceText,
        targetLanguage,
      });
    },
    onSuccess: (data) => {
      setTranslatedText(data.translation);
      addXP(5);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to translate. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      toast({
        title: "Empty text",
        description: "Please enter text to translate",
        variant: "destructive",
      });
      return;
    }
    try {
      await translateMutation.mutateAsync();
    } catch (error) {
      console.error("Translation failed:", error);
    }
  };

  return (
    <motion.div
      className="max-w-6xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6 pb-4 border-b border-primary/20">
        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl">
            <Languages className="w-5 h-5 text-white" />
          </div>
          AI Translator
        </h2>
        <p className="text-sm text-muted-foreground">Instantly translate text to any language</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span className="text-2xl">🇬🇧</span>
              English
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              data-testid="input-source"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Enter text to translate..."
              className="min-h-[300px] resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Translation</CardTitle>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger data-testid="select-language" className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              data-testid="text-translated"
              value={translatedText}
              readOnly
              placeholder="Translation will appear here..."
              className="min-h-[300px] resize-none bg-muted/50"
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex justify-center">
        <Button
          data-testid="button-translate"
          onClick={handleTranslate}
          disabled={!sourceText.trim() || translateMutation.isPending}
          size="lg"
          className="w-full lg:w-auto"
        >
          {translateMutation.isPending ? (
            "Translating..."
          ) : (
            <>
              Translate <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}
