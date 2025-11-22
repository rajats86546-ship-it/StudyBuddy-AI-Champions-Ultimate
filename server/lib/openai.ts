import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function chatWithAI(
  message: string,
  conversationHistory: Array<{ role: string; content: string }>
): Promise<{ response: string; followUpQuestions: string[] }> {
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content:
        "You are a helpful AI tutor for students. Provide clear, educational responses to study questions. After each response, suggest 3 relevant follow-up questions the student might ask to deepen their understanding. Format your response as JSON with 'response' and 'followUpQuestions' fields.",
    },
    ...conversationHistory.slice(-10).map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    })),
    { role: "user", content: message },
  ];

  const completion = await openai.chat.completions.create({
    model: "gpt-5",
    messages,
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return {
    response: result.response || "I'm here to help! Could you please rephrase your question?",
    followUpQuestions: result.followUpQuestions?.slice(0, 3) || [],
  };
}

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  const languageNames: Record<string, string> = {
    es: "Spanish",
    fr: "French",
    de: "German",
    hi: "Hindi",
    zh: "Chinese (Simplified)",
    ja: "Japanese",
    ko: "Korean",
  };

  const completion = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are a professional translator. Translate the given text to ${languageNames[targetLanguage] || targetLanguage}. Provide only the translation without any explanations.`,
      },
      {
        role: "user",
        content: text,
      },
    ],
  });

  return completion.choices[0].message.content || text;
}

export async function generateQuiz(
  pdfText: string,
  questionCount: number
): Promise<{
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
  }>;
}> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are a quiz generator. Based STRICTLY on the provided PDF text content, generate ${questionCount} multiple-choice questions. Each question should have 4 options with one correct answer. IMPORTANT: Generate questions ONLY from the content provided - do not use external knowledge. Return a JSON object with a 'questions' array. Each question should have: id (string), question (string), options (array of 4 strings), and correctAnswer (number 0-3 indicating the correct option index).`,
      },
      {
        role: "user",
        content: `PDF Content:\n\n${pdfText.slice(0, 50000)}\n\nGenerate ${questionCount} quiz questions based STRICTLY on this content.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return {
    questions:
      result.questions?.map((q: any, idx: number) => ({
        ...q,
        id: `q-${idx}-${Date.now()}`,
      })) || [],
  };
}

export async function generateFlashcards(
  topic: string
): Promise<{
  cards: Array<{
    id: string;
    front: string;
    back: string;
  }>;
}> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content:
          "You are a flashcard generator. Create exactly 10 educational flashcards on the given topic. Each card should have a 'front' (question or term) and 'back' (answer or definition). Return a JSON object with a 'cards' array. Each card should have: front (string) and back (string).",
      },
      {
        role: "user",
        content: `Generate 10 flashcards about: ${topic}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return {
    cards:
      result.cards?.slice(0, 10).map((card: any, idx: number) => ({
        id: `card-${idx}-${Date.now()}`,
        front: card.front || "",
        back: card.back || "",
      })) || [],
  };
}

export async function generateTopicQuiz(
  topic: string,
  difficulty: string,
  category: string,
  questionCount: number
): Promise<{
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
  }>;
}> {
  const difficultyDescriptions = {
    easy: "beginner-friendly with straightforward questions",
    medium: "intermediate difficulty with moderately challenging questions",
    hard: "advanced difficulty with complex, thought-provoking questions"
  };

  const completion = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an expert quiz generator. Create ${questionCount} ${difficultyDescriptions[difficulty as keyof typeof difficultyDescriptions]} about ${topic} in the ${category} category. Each question should have exactly 4 options with one correct answer. Make the questions engaging, educational, and appropriate for the ${difficulty} level. Return a JSON object with a 'questions' array. Each question should have: id (string), question (string), options (array of 4 strings), and correctAnswer (number 0-3 indicating the correct option index).`,
      },
      {
        role: "user",
        content: `Generate ${questionCount} ${difficulty} difficulty quiz questions about "${topic}" in the ${category} category.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return {
    questions:
      result.questions?.slice(0, questionCount).map((q: any, idx: number) => ({
        ...q,
        id: `q-${idx}-${Date.now()}`,
      })) || [],
  };
}

export async function generateProjectIdeas(
  topic: string,
  difficulty: string
): Promise<{
  projects: Array<{
    id: string;
    title: string;
    description: string;
    skills: string[];
    difficulty: string;
  }>;
}> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are a project idea generator for students. Generate 5 creative ${difficulty} project ideas based on the given topic. Each project should be practical, educational, and suitable for students to learn and build. Return a JSON object with a 'projects' array. Each project should have: id (string), title (string), description (string - 2-3 sentences), skills (array of 3-4 key skills to learn), and difficulty (string).`,
      },
      {
        role: "user",
        content: `Generate 5 ${difficulty} difficulty project ideas about "${topic}"`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return {
    projects:
      result.projects?.slice(0, 5).map((p: any, idx: number) => ({
        ...p,
        id: `proj-${idx}-${Date.now()}`,
      })) || [],
  };
}
