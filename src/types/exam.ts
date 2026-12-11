export type NavTab = 'dashboard' | 'notes' | 'mcq' | 'mock' | 'labs';

export type Difficulty = 'Easy' | 'Moderate' | 'Hard';

export type UnitId =
  | 'unit-1'
  | 'unit-2'
  | 'unit-3'
  | 'unit-4'
  | 'unit-5'
  | 'unit-6'
  | 'unit-7'
  | 'unit-8'
  | 'unit-9'
  | 'unit-10'
  | 'unit-11';

export interface SyllabusUnit {
  id: UnitId;
  number: string;
  title: string;
  shortTitle: string;
  category: 'Technical (CSE/IT)' | 'General Studies';
  examWeight: string;
  officialTopics: string[];
  summary: string;
}

export interface StudyWeek {
  week: number;
  title: string;
  focusUnits: UnitId[];
  dailyTarget: string;
  tasks: {
    id: string;
    label: string;
  }[];
}

export interface NoteTable {
  headers: string[];
  rows: string[][];
}

export interface WorkedExample {
  problem: string;
  solution: string;
}

export interface NoteSection {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  table?: NoteTable;
  codeBlock?: {
    label: string;
    code: string;
  };
  workedExamples?: WorkedExample[];
  commonTraps?: string[];
  examTip?: string;
}

export interface UnitNotes {
  unitId: UnitId;
  sections: NoteSection[];
}

export interface MCQ {
  id: string;
  unitId: UnitId;
  topic: string;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface MockTestResult {
  id: string;
  presetName: string;
  completedAt: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  unattempted: number;
  rawScore: number;
  maxScore: number;
  cbtWeightedScore: number; // out of 75
  accuracy: number;
  timeTakenSeconds: number;
  unitBreakdown: Record<
    string,
    {
      total: number;
      correct: number;
      wrong: number;
      unattempted: number;
    }
  >;
  questionIds: string[];
  userAnswers: Record<string, number>;
}

export interface StudyProgress {
  completedSections: string[];
  completedPlanTasks: string[];
  answeredMcqs: Record<
    string,
    {
      selectedIndex: number;
      isCorrect: boolean;
      updatedAt: string;
    }
  >;
  errorNotebook: string[]; // MCQ IDs answered wrong and not yet cleared
  bookmarkedMcqs: string[];
  mockHistory: MockTestResult[];
}

export interface Flashcard {
  id: string;
  deck: 'Ports & Protocols' | 'OSI Layers' | 'Big-O & DSA' | 'CLI & Scripting' | 'MS Office Shortcuts';
  front: string;
  back: string;
  hint: string;
}
