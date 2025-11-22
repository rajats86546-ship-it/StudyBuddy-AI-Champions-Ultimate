import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

export async function chatWithAI(
  message: string,
  conversationHistory: Array<{ role: string; content: string }>
): Promise<{ response: string; followUpQuestions: string[] }> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const chat = model.startChat({
      history: conversationHistory
        .filter((msg) => msg.role === "user" || msg.role === "assistant")
        .map((msg) => ({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }],
        })),
      generationConfig: {
        maxOutputTokens: 1024,
      },
    });

    const systemInstruction =
      "You are a helpful AI tutor for students. Provide clear, educational responses to study questions. After each response, suggest 3 relevant follow-up questions the student might ask to deepen their understanding. Format your response as JSON with 'response' and 'followUpQuestions' fields.";

    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    try {
      const parsed = JSON.parse(responseText);
      return {
        response: parsed.response || "I'm here to help! Could you please rephrase your question?",
        followUpQuestions: parsed.followUpQuestions?.slice(0, 3) || [],
      };
    } catch {
      return {
        response: responseText,
        followUpQuestions: [
          "Can you tell me more about this?",
          "How can I apply this concept?",
          "What are some examples?",
        ],
      };
    }
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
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

  // Mock translations for demo purposes
  const mockTranslations: Record<string, Record<string, string>> = {
    es: { hello: "hola", world: "mundo", study: "estudiar", learn: "aprender" },
    fr: { hello: "bonjour", world: "monde", study: "étudier", learn: "apprendre" },
    de: { hello: "hallo", world: "welt", study: "studieren", learn: "lernen" },
    hi: { hello: "नमस्ते", world: "दुनिया", study: "पढ़ना", learn: "सीखना" },
    zh: { hello: "你好", world: "世界", study: "学习", learn: "学" },
    ja: { hello: "こんにちは", world: "世界", study: "勉強", learn: "学ぶ" },
    ko: { hello: "안녕하세요", world: "세계", study: "공부", learn: "배우다" },
  };

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are a professional translator. Translate the given text to ${languageNames[targetLanguage] || targetLanguage}. Provide only the translation without any explanations.

Text to translate: "${text}"`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return responseText.trim();
  } catch (error: any) {
    console.error("Translation error:", error);
    // Fallback to mock translation if API fails
    const words = text.toLowerCase().split(/\s+/);
    const translations = mockTranslations[targetLanguage] || {};
    const translated = words
      .map((word: string) => {
        const cleanWord = word.replace(/[^a-z]/g, "");
        return translations[cleanWord] || word;
      })
      .join(" ");
    return translated || text;
  }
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
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are a quiz generator. Based STRICTLY on the provided PDF text content, generate ${questionCount} multiple-choice questions. Each question should have 4 options with one correct answer. IMPORTANT: Generate questions ONLY from the content provided - do not use external knowledge. Return a JSON object with a 'questions' array. Each question should have: id (string), question (string), options (array of 4 strings), and correctAnswer (number 0-3 indicating the correct option index).

PDF Content:
${pdfText.slice(0, 50000)}

Generate ${questionCount} quiz questions based STRICTLY on this content.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : responseText;
    const parsed = JSON.parse(jsonStr);

    return {
      questions:
        parsed.questions?.map((q: any, idx: number) => ({
          ...q,
          id: `q-${idx}-${Date.now()}`,
        })) || [],
    };
  } catch (error) {
    console.error("Quiz generation error:", error);
    throw error;
  }
}

export async function generateFlashcards(topic: string): Promise<{
  topic: string;
  cards: Array<{ id: string; front: string; back: string }>;
}> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Generate exactly 10 flashcards for the topic: "${topic}". 
    Return ONLY valid JSON in this exact format, with no other text:
    {
      "topic": "${topic}",
      "cards": [
        {"front": "question or term here", "back": "answer or definition here"},
        {"front": "question or term here", "back": "answer or definition here"}
      ]
    }
    Create flashcards that test key concepts and definitions. Ensure every card has both a "front" and "back" field with non-empty content.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : responseText;
    const parsed = JSON.parse(jsonStr);

    return {
      topic: parsed.topic || topic,
      cards:
        parsed.cards?.map((c: any, idx: number) => ({
          front: c.front || c.question || "",
          back: c.back || c.answer || "",
          id: `card-${idx}-${Date.now()}`,
        })) || [],
    };
  } catch (error) {
    console.error("Flashcard generation error:", error);
    throw error;
  }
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
    hard: "advanced difficulty with complex, thought-provoking questions",
  };

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an expert quiz generator. Create ${questionCount} ${difficultyDescriptions[difficulty as keyof typeof difficultyDescriptions]} about ${topic} in the ${category} category. Each question should have exactly 4 options with one correct answer. Make the questions engaging, educational, and appropriate for the ${difficulty} level. Return a JSON object with a 'questions' array. Each question should have: id (string), question (string), options (array of 4 strings), and correctAnswer (number 0-3 indicating the correct option index).`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : responseText;
    const parsed = JSON.parse(jsonStr);

    return {
      questions:
        parsed.questions?.slice(0, questionCount).map((q: any, idx: number) => ({
          ...q,
          id: `q-${idx}-${Date.now()}`,
        })) || [],
    };
  } catch (error) {
    console.error("Topic quiz generation error:", error);
    throw error;
  }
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
  // Mock project ideas for demo purposes
  const mockProjects: Record<string, any[]> = {
    beginner: [
      {
        title: "Personal Portfolio Website",
        description:
          "Build a simple HTML/CSS portfolio to showcase your work. Include sections for your projects, skills, and contact information. Deploy it on GitHub Pages for free.",
        skills: ["HTML", "CSS", "Git", "Web Design"],
      },
      {
        title: "Todo List App",
        description:
          "Create a task management app using JavaScript. Users can add, delete, and mark tasks as complete. Store data in browser localStorage.",
        skills: ["JavaScript", "DOM Manipulation", "localStorage", "UI/UX"],
      },
      {
        title: "Weather App",
        description:
          "Build a weather application that fetches data from a public API. Display current weather and forecast. Learn API integration basics.",
        skills: ["API Integration", "JavaScript", "JSON", "Error Handling"],
      },
      {
        title: "Quiz Game",
        description:
          "Create an interactive quiz game with multiple choice questions. Keep track of scores and provide feedback. Make it fun with colors and animations.",
        skills: ["JavaScript", "Event Handling", "CSS Animations", "Game Logic"],
      },
      {
        title: "Calculator",
        description:
          "Build a functional calculator with basic operations. Include a clean UI and proper error handling for edge cases.",
        skills: ["JavaScript", "DOM", "UI Design", "Testing"],
      },
    ],
    intermediate: [
      {
        title: "E-Commerce Store",
        description:
          "Build a full-featured e-commerce platform with product listings, shopping cart, and checkout. Use React for the frontend and Node.js for the backend.",
        skills: ["React", "Node.js", "Database Design", "Payment Integration"],
      },
      {
        title: "Social Media Feed",
        description:
          "Create a social media platform where users can post, like, and comment. Implement real-time updates using WebSockets.",
        skills: ["React", "WebSockets", "Database", "Real-time Updates"],
      },
      {
        title: "Chat Application",
        description:
          "Build a real-time messaging app with user authentication. Support multiple chat rooms and message history.",
        skills: ["Socket.io", "Authentication", "Database", "UI/UX"],
      },
      {
        title: "Blog Platform",
        description:
          "Create a blogging platform with post creation, editing, and commenting. Include markdown support and user profiles.",
        skills: ["React", "Node.js", "Markdown", "User Management"],
      },
      {
        title: "Project Management Tool",
        description:
          "Build a tool to manage projects with tasks, deadlines, and team collaboration. Include drag-and-drop functionality.",
        skills: ["React", "Database", "Drag-and-Drop", "Team Collaboration"],
      },
    ],
    advanced: [
      {
        title: "AI-Powered Chat Bot",
        description:
          "Build an intelligent chatbot using machine learning and NLP. Integrate with Gemini API to provide smart responses.",
        skills: ["AI/ML", "API Integration", "NLP", "System Design"],
      },
      {
        title: "Video Streaming Platform",
        description:
          "Create a video streaming service with upload, encoding, and streaming capabilities. Implement CDN integration.",
        skills: ["Video Processing", "Streaming", "Database", "Cloud Services"],
      },
      {
        title: "Real-Time Analytics Dashboard",
        description:
          "Build a live analytics dashboard with real-time data visualization. Use WebSockets for live updates and complex charts.",
        skills: ["Data Visualization", "WebSockets", "D3.js", "Backend Optimization"],
      },
      {
        title: "Machine Learning Pipeline",
        description:
          "Create an end-to-end ML pipeline for data processing, model training, and prediction. Deploy as a web service.",
        skills: ["Python", "ML Libraries", "Data Processing", "Deployment"],
      },
      {
        title: "Distributed System Architecture",
        description:
          "Design and build a scalable distributed system with load balancing, caching, and database replication.",
        skills: ["System Design", "Microservices", "Docker", "Kubernetes"],
      },
    ],
  };

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are a project idea generator for students. Generate 5 creative ${difficulty} project ideas based on the given topic: "${topic}". Each project should be practical, educational, and suitable for students to learn and build. Return a JSON object with a 'projects' array. Each project should have: id (string), title (string), description (string - 2-3 sentences), skills (array of 3-4 key skills to learn), and difficulty (string).`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : responseText;
    const parsed = JSON.parse(jsonStr);

    return {
      projects:
        parsed.projects?.slice(0, 5).map((p: any, idx: number) => ({
          ...p,
          id: `proj-${idx}-${Date.now()}`,
        })) || [],
    };
  } catch (error: any) {
    console.error("Project ideas generation error:", error);
    // Fallback to mock projects if API fails
    const projects = mockProjects[difficulty as keyof typeof mockProjects] || mockProjects.beginner;
    return {
      projects: projects.map((p: any, idx: number) => ({
        ...p,
        id: `proj-${idx}-${Date.now()}`,
        difficulty,
      })),
    };
  }
}
