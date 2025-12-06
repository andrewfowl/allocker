import { supabase } from './supabase';
import type { QuestionImport } from '../types';

export const adminService = {
  // Check if user is admin
  async isAdmin() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    return !error && !!data;
  },

  // Import questions from CSV data
  async importQuestions(csvData: QuestionImport[], testId: string) {
    const questions = [];

    for (const row of csvData) {
      let questionId: string | null = null;

      try {
        const { data: question, error: questionError } = await supabase
          .from('questions')
          .insert({
            test_id: testId,
            question_text: row.question,
            question_type: 'multiple_choice',
            module: row.module,
            topic: row.topic,
            tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
            difficulty: row.difficulty.toLowerCase(),
            source_url: row.sourceUrl
          })
          .select()
          .single();

        if (questionError) throw questionError;
        if (!question) throw new Error('Failed to create question');

        questionId = question.id;

        const answers = [
          { answer_text: row.optionA, is_correct: row.correctAnswerLetter.toUpperCase() === 'A' },
          { answer_text: row.optionB, is_correct: row.correctAnswerLetter.toUpperCase() === 'B' },
          { answer_text: row.optionC, is_correct: row.correctAnswerLetter.toUpperCase() === 'C' },
          { answer_text: row.optionD, is_correct: row.correctAnswerLetter.toUpperCase() === 'D' }
        ];

        for (const answer of answers) {
          const { error: answerError } = await supabase
            .from('answers')
            .insert({
              question_id: question.id,
              answer_text: answer.answer_text,
              is_correct: answer.is_correct
            });

          if (answerError) throw answerError;
        }

        questions.push(question);
      } catch (error) {
        if (questionId) {
          await supabase.from('questions').delete().eq('id', questionId);
        }
        throw error;
      }
    }

    return questions;
  },

  // Get all questions for a test
  async getTestQuestions(testId: string) {
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        answers(*)
      `)
      .eq('test_id', testId)
      .order('created_at');

    if (error) throw error;
    return data;
  },

  // Update question
  async updateQuestion(questionId: string, questionData: any) {
    const { data, error } = await supabase
      .from('questions')
      .update({
        question_text: questionData.question_text,
        module: questionData.module,
        topic: questionData.topic,
        difficulty: questionData.difficulty,
        source_url: questionData.source_url
      })
      .eq('id', questionId)
      .select();

    if (error) {
      console.error('Update question error:', error);
      throw error;
    }

    console.log('Question updated successfully:', data);
    return data;
  },

  // Update answer
  async updateAnswer(answerId: string, answerData: any) {
    const { data, error } = await supabase
      .from('answers')
      .update({
        answer_text: answerData.answer_text,
        is_correct: answerData.is_correct
      })
      .eq('id', answerId)
      .select();

    if (error) {
      console.error('Update answer error:', error);
      throw error;
    }

    console.log('Answer updated successfully:', data);
    return data;
  },

  // Delete question
  async deleteQuestion(questionId: string) {
    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', questionId);

    if (error) throw error;
  },

  // Get test results with user info
  async getTestResults() {
    const { data, error } = await supabase
      .from('test_results')
      .select(`
        *,
        tests(title),
        leads(email, name)
      `)
      .order('completed_at', { ascending: false });

    if (error) {
      console.error('Get test results error:', error);
      throw error;
    }

    console.log('Test results fetched:', data);

    const resultsWithPercentage = (data || []).map(result => ({
      ...result,
      percentage: Math.round((result.score / result.total_questions) * 100)
    }));

    return resultsWithPercentage;
  },

  // Delete test result
  async deleteTestResult(resultId: string) {
    const { error } = await supabase
      .from('test_results')
      .delete()
      .eq('id', resultId);

    if (error) throw error;
  },

  // Get admin stats
  async getAdminStats() {
    const [testsResult, questionsResult, usersResult, resultsResult] = await Promise.all([
      supabase.from('tests').select('id', { count: 'exact' }),
      supabase.from('questions').select('id', { count: 'exact' }),
      supabase.from('leads').select('id', { count: 'exact' }),
      supabase.from('test_results').select('id', { count: 'exact' })
    ]);

    return {
      totalTests: testsResult.count || 0,
      totalQuestions: questionsResult.count || 0,
      totalUsers: usersResult.count || 0,
      totalResults: resultsResult.count || 0
    };
  },

  // Create new test
  async createTest(title: string, description: string, isActive: boolean = true) {
    const { data, error } = await supabase
      .from('tests')
      .insert({
        title,
        description,
        is_active: isActive
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Create single question with answers
  async createQuestion(
    testId: string,
    questionText: string,
    module: string,
    topic: string,
    tags: string[],
    difficulty: string,
    sourceUrl: string,
    answers: { answer_text: string; is_correct: boolean }[]
  ) {
    let questionId: string | null = null;

    try {
      const { data: question, error: questionError } = await supabase
        .from('questions')
        .insert({
          test_id: testId,
          question_text: questionText,
          question_type: 'multiple_choice',
          module,
          topic,
          tags,
          difficulty,
          source_url: sourceUrl
        })
        .select()
        .single();

      if (questionError) throw questionError;
      if (!question) throw new Error('Failed to create question');

      questionId = question.id;

      for (const answer of answers) {
        const { error: answerError } = await supabase
          .from('answers')
          .insert({
            question_id: question.id,
            answer_text: answer.answer_text,
            is_correct: answer.is_correct
          });

        if (answerError) throw answerError;
      }

      return question;
    } catch (error) {
      if (questionId) {
        await supabase.from('questions').delete().eq('id', questionId);
      }
      throw error;
    }
  }
};