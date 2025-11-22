# StudyBuddy AI Champions Ultimate

## Overview

StudyBuddy AI Champions Ultimate is a comprehensive student study companion web application that provides AI-powered learning tools. The platform offers an intelligent AI tutor chat, PDF-based quiz generation, topic-based quiz creation, flashcard generation, translation services, and a Pomodoro-style focus timer. The application uses a modern glassmorphism design aesthetic with an indigo/purple/white color palette and emphasizes gamification through XP rewards and streak tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and API calls

**UI Component System**
- Radix UI primitives for accessible, unstyled base components
- shadcn/ui component library (New York style variant) for pre-built UI components
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for component variant management

**Design System**
- Glassmorphism aesthetic with backdrop blur effects
- Custom color system using HSL values defined as CSS variables
- Responsive design with mobile-first approach
- Animations using Tailwind's built-in animation utilities
- Inter font family for typography

**State Management**
- Local storage as the primary persistence layer for user data
- React Context (UserContext) for global user progress state
- Component-level state with React hooks
- No traditional database - all data persisted in browser localStorage

**Key State Models**
- UserProgress: name, XP, streak, quiz count, last study date
- ChatMessage: conversation history with follow-up questions
- Quiz: PDF-based and topic-based quiz data with questions and answers
- FlashcardSet: generated flashcard collections
- TimerSession: Pomodoro timer completion records

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js runtime with ES modules
- Development and production build separation (index-dev.ts vs index-prod.ts)

**API Endpoints**
- POST /api/chat - AI tutor conversation with follow-up question generation
- POST /api/translate - Text translation to various languages
- POST /api/quiz/generate - PDF-based quiz generation
- POST /api/flashcards/generate - Topic-based flashcard creation
- POST /api/quiz/topic - AI-generated topic quizzes with difficulty levels

**AI Integration Strategy**
- All AI features powered by OpenAI's GPT models
- System configured to use "gpt-5" model (as specified in code comments)
- Structured JSON responses for consistent data handling
- Context-aware follow-up question generation

**Session Management**
- In-memory user storage (MemStorage class)
- Session data structure defined but persistence handled client-side
- No authentication system - user identified by name stored in localStorage

### External Dependencies

**AI Services**
- OpenAI API - Primary AI provider for chat, translation, quiz generation, and flashcard creation
- API key required via OPENAI_API_KEY environment variable

**Database**
- Drizzle ORM configured for PostgreSQL (via @neondatabase/serverless)
- Schema defined in shared/schema.ts but currently unused
- Application relies on localStorage instead of database persistence
- Database configuration present for potential future migration

**Third-Party Libraries**
- pdf.js - Client-side PDF text extraction for quiz generation
- canvas-confetti - Visual celebration effects for quiz completion
- React Hook Form with Zod validation - Form handling and validation
- date-fns - Date manipulation utilities

**Development Tools**
- Replit-specific plugins for development environment integration
- TypeScript for type checking across client and server
- ESBuild for production server bundling

**Notable Design Decisions**

1. **LocalStorage Over Database**: The application uses browser localStorage as the sole persistence mechanism instead of the configured PostgreSQL database. This makes the app stateless on the server but limits data portability and multi-device sync.

2. **Client-Side PDF Processing**: PDF text extraction happens entirely in the browser using pdf.js, reducing server load but requiring client-side processing power.

3. **Stateless Backend**: The Express server maintains no session state - all user data lives in the browser. The MemStorage implementation exists but isn't actively used for persistence.

4. **Monorepo Structure**: Client and server code share TypeScript interfaces through a `/shared` directory for type safety across the stack.

5. **Gamification Through XP**: User engagement driven by experience points (XP) rewards for completing activities, with no leveling system or XP caps defined.