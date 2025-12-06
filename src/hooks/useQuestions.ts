import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { QuestionWithAnswers } from '../types';

export const useQuestions = () => {
  const [questions, setQuestions] = useState<QuestionWithAnswers[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRandomQuestions = async (testId: string, limit: number = 10) => {
    try {
      setLoading(true);
      setError(null);

      const { data: questionsData, error: questionsError } = await supabase
        .rpc('get_random_questions', {
          p_test_id: testId,
          p_limit: limit
        });

      if (questionsError) throw questionsError;

      const questionsWithAnswers = (questionsData || []).map((question: any) => ({
        ...question,
        answers: Array.isArray(question.answers) ? question.answers : []
      }));

      setQuestions(questionsWithAnswers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch questions');
    } finally {
      setLoading(false);
    }
  };

  return { questions, loading, error, fetchRandomQuestions };
};