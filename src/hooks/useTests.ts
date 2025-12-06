import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Test } from '../types';

export const useTests = () => {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const { data: testsData, error: testsError } = await supabase
        .from('tests')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      if (testsError) throw testsError;

      const { data: countsData, error: countsError } = await supabase
        .from('test_results')
        .select('test_id');

      if (countsError) throw countsError;

      const countsByTestId = (countsData || []).reduce((acc: Record<string, number>, result) => {
        acc[result.test_id] = (acc[result.test_id] || 0) + 1;
        return acc;
      }, {});

      const testsWithCounts = (testsData || []).map(test => ({
        ...test,
        participant_count: countsByTestId[test.id] || 0
      }));

      setTests(testsWithCounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tests');
    } finally {
      setLoading(false);
    }
  };

  return { tests, loading, error, refetch: fetchTests };
};