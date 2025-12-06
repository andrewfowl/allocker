export interface Lead {
  id: string;
  email: string;
  name: string;
  company: string;
  created_at: string;
}

export interface Test {
  id: string;
  title: string;
  description: string;
  is_active: boolean;
  created_at: string;
  participant_count?: number;
}

export interface Question {
  id: string;
  test_id: string;
  question_text: string;
  question_type: string;
  created_at: string;
  answers: Answer[];
  module?: string;
  topic?: string;
  tags?: string[];
  difficulty?: string;
  source_url?: string;
}

export interface Answer {
  id: string;
  question_id: string;
  answer_text: string;
  is_correct: boolean;
  created_at: string;
}

export interface TestResult {
  id: string;
  lead_id: string;
  test_id: string;
  score: number;
  total_questions: number;
  time_taken: number;
  completed_at: string;
  leads?: { name: string; company: string };
  tests?: { title: string };
}

export interface QuestionWithAnswers extends Question {
  answers: Answer[];
}

export interface AdminUser {
  id: string;
  user_id: string;
  email: string;
  is_super_admin: boolean;
  created_at: string;
}

export interface Certificate {
  id: string;
  lead_id: string;
  test_result_id: string;
  certificate_number: string;
  issued_at: string;
  certificate_data: any;
}

export interface QuestionImport {
  module: string;
  topic: string;
  tags: string;
  difficulty: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswerLetter: string;
  sourceUrl: string;
}