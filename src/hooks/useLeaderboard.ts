import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { TestResult } from '../types';

export const useLeaderboard = (testId?: string) => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaderboard();
  }, [testId]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('test_results')
        .select(`
          id,
          lead_id,
          test_id,
          score,
          total_questions,
          time_taken,
          completed_at,
          leads(name, company),
          tests(title)
        `)
        .order('score', { ascending: false })
        .order('time_taken', { ascending: true })
        .order('completed_at', { ascending: false });

      if (testId) {
        query = query.eq('test_id', testId);
      }

      const { data, error } = await query.limit(100);

      if (error) throw error;
      setResults(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  return { results, loading, error, refetch: fetchLeaderboard };
};