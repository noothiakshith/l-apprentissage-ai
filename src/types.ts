export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  currentModule: number;
  completedModules: number[];
  scores: {
    grammar: number;
    vocabulary: number;
    listening: number;
    speaking: number;
    writing: number;
  };
  weakAreas: string[];
  lastActive: string;
}

export interface Lesson {
  id: string;
  title: string;
  content: string; // Markdown
  type: 'vocabulary' | 'grammar' | 'listening' | 'speaking' | 'writing';
}

export interface Exercise {
  id: string;
  question: string;
  type: 'mcq' | 'fill-in-the-blank' | 'translation';
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'mcq' | 'fill-in-the-blank' | 'listening' | 'speaking' | 'writing';
  options?: string[];
  correctAnswer?: string;
  audioUrl?: string; // For listening
}

export interface ModuleContent {
  id: number;
  title: string;
  lessons: Lesson[];
  exercises: Exercise[];
  quiz: {
    questions: QuizQuestion[];
  };
  isPersonalized?: boolean;
}

export interface QuizAttempt {
  uid: string;
  moduleId: number;
  score: number;
  categoryScores: {
    grammar: number;
    vocabulary: number;
    listening: number;
    speaking: number;
    writing: number;
  };
  mistakes: string[];
  timestamp: string;
}
