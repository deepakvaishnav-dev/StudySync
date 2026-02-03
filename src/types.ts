export interface StudentProfile {
  name: string;
  grade: string;
  subjects: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  parentEmail?: string;
  grade: string;
  joinedDate: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subject: string;
  chapter: string;
  type: "text" | "pdf" | "image" | "ai";
  date: string;
  tags: string[];
  isBookmarked: boolean;
}

export interface Question {
  id: string;
  text: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  type: "mcq" | "short" | "long";
  difficulty: "easy" | "medium" | "hard";
}

export interface QuestionPaper {
  id: string;
  subject: string;
  chapter: string;
  difficulty: string;
  questions: Question[];
  createdAt: string;
}

export interface StudySession {
  id: string;
  topic: string;
  subject: string;
  duration: number; // minutes
  date: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
}

export const ViewMode = {
  Dashboard: "dashboard",
  Notes: "notes",
  Reader: "reader",
  Papers: "papers",
  Planner: "planner",
  Assessment: "assessment",
  Profile: "profile",
} as const;

export type ViewMode = (typeof ViewMode)[keyof typeof ViewMode];
