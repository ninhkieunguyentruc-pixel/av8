
export type QuizType = 'reading' | 'grammar' | 'vocabulary' | 'mcq' | 'pronunciation' | 'stress';

export interface QuizQuestion {
  id: string | number;
  type: QuizType;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  answer: 'A' | 'B' | 'C' | 'D';
  meaning: string;
  audio?: string;
}

export interface QuizStats {
  correct: number;
  total: number;
  streak: number;
}
