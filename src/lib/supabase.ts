import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Please click "Connect to Supabase" in the top right.');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  public: {
    Tables: {
      leads: {
        Row: {
          id: string;
          email: string;
          name: string;
          company: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          company?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          company?: string;
          created_at?: string;
        };
      };
      tests: {
        Row: {
          id: string;
          title: string;
          description: string;
          is_active: boolean;
          created_at: string;
        };
      };
      questions: {
        Row: {
          id: string;
          test_id: string;
          question_text: string;
          question_type: string;
          created_at: string;
        };
      };
      answers: {
        Row: {
          id: string;
          question_id: string;
          answer_text: string;
          is_correct: boolean;
          created_at: string;
        };
      };
      test_results: {
        Row: {
          id: string;
          lead_id: string;
          test_id: string;
          score: number;
          total_questions: number;
          time_taken: number;
          completed_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          test_id: string;
          score: number;
          total_questions?: number;
          time_taken?: number;
          completed_at?: string;
        };
      };
    };
  };
};