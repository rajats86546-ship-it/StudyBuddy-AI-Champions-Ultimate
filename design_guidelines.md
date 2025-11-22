# StudyBuddy AI Champions Ultimate - Design Guidelines

## Design Approach
**User-Specified Theme**: Modern Glassmorphism aesthetic with soft gradients (Indigo/Purple/White palette as specified by user), rounded corners, blur effects, and smooth animations.

## Core Design Elements

### A. Typography
- **Headings**: Bold, modern sans-serif (Inter or similar from Google Fonts)
  - H1: text-3xl to text-5xl font-bold
  - H2: text-2xl to text-3xl font-semibold
  - H3: text-xl font-medium
- **Body Text**: text-base font-normal with good line-height (1.6-1.8)
- **UI Elements**: text-sm to text-base for buttons, labels, badges

### B. Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Component padding: p-4, p-6, p-8
- Section spacing: gap-4, gap-6, gap-8
- Card margins: m-4, m-6
- Use `dvh` units for mobile viewport handling as specified

### C. Component Library

**Splash Screen**
- Centered animated logo with pulse effect
- Fade-in entrance animation
- Name input field with glassmorphic container

**Header (Persistent)**
- Sticky top navigation with backdrop blur
- Left: "StudyBuddy AI" branding
- Right: Gold/amber "J&K Champions" badge, XP counter display
- Glassmorphic background with subtle border

**Dashboard**
- Welcome card with user name prominently displayed
- Stats grid (3 columns on desktop, stacked on mobile):
  - Streak counter
  - Quizzes taken
  - Dynamic "Tip of the Day" card
- Quick Actions: Large glassmorphic buttons (6-8 actions) arranged in responsive grid
- Each action button with icon, title, and brief description

**AI Tutor Chat Interface**
- Message bubbles: User messages (right-aligned), AI messages (left-aligned with speaker icon)
- Glassmorphic message containers with rounded-2xl
- After each AI response: 3 clickable "Follow-up Question" chips below the message
- Text-to-speech speaker icon positioned at top-right of AI messages
- Input area: Fixed bottom with backdrop blur, rounded text input, send button

**PDF Quiz Generator**
- Upload area: Large drop zone with dashed border, file icon
- Question count selector: Specific buttons for 5, 10, 20, 30, 40, 50, 100 (pill-shaped buttons)
- Quiz UI: 
  - Question card with glassmorphic background
  - Multiple choice options as large clickable cards
  - Immediate feedback: Green background for correct, red for incorrect
  - Progress indicator at top
  - Score summary screen with confetti animation

**AI Translator**
- Two-panel layout: Input (left) and Output (right) on desktop, stacked on mobile
- Language selector dropdown with flag icons
- Translate button centered between panels

**Flashcard Maker**
- Topic input field with generate button
- Flashcard display: Large card (400-500px) with 3D flip animation on click
- Front/Back clearly labeled
- Navigation: Previous/Next arrows, card counter (1/10)
- Cards arranged with shadow effects and hover lift

**Focus Timer (Pomodoro)**
- Centered circular timer display with breathing animation (scale pulse)
- Large readable countdown text
- Start/Pause/Reset controls below
- Visual progress ring around timer
- Confetti animation on completion

**General Glassmorphism Effects**
- All containers: backdrop-blur-lg with semi-transparent backgrounds
- Border: border border-white/20 or similar translucent borders
- Rounded corners: rounded-xl to rounded-2xl throughout
- Drop shadows: shadow-lg, shadow-xl for elevation

### D. Animations
- **Page Transitions**: Smooth fade-ins (300-400ms)
- **Card Entrance**: Slide-up on mount (translate-y with opacity)
- **Logo**: Continuous subtle pulse animation
- **Flashcards**: 3D flip (rotateY 180deg, preserve-3d)
- **Timer**: Breathing effect (scale 0.95 to 1.05 loop)
- **Confetti**: Canvas-based particle animation on quiz/timer completion
- **Hover States**: Gentle lift (translateY -2px) on interactive elements
- Transition timing: transition-all duration-300 ease-in-out

### E. Navigation & Routing
- Client-side tab system with active state indicators
- Browser back button returns to Dashboard (handle popstate events)
- Tab navigation: Horizontal on desktop, collapsible menu on mobile
- Active tab: Bold with underline or background highlight

### F. Responsive Breakpoints
- Mobile: Base styles, single column layouts
- Tablet (md:): 2-column grids where appropriate
- Desktop (lg:): Full multi-column layouts, side-by-side panels

### G. Iconography
Use **Heroicons** (CDN) for all interface icons:
- Chat bubble, document, flashcard, timer, trophy, translate icons
- Consistent stroke-width throughout
- Icon sizes: w-5 h-5 for inline, w-8 h-8 for feature buttons

### H. Images
**No hero image required** - This is a functional app, not a marketing page. Focus on interface clarity and glassmorphic visual treatment for aesthetic appeal.

## Key Interactions
- XP awards with animated +number popup
- Toast notifications for actions (quiz completion, timer finish)
- Loading states for AI operations (spinner or skeleton)
- Form validation feedback (inline error messages)