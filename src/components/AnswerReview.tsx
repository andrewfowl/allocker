import React, { useEffect, useState } from 'react';
import { X, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { QuestionWithAnswers } from '../types';

interface WrongAnswer {
  question: QuestionWithAnswers;
  userAnswerId: string;
  correctAnswerId: string;
}

interface AnswerReviewProps {
  isOpen: boolean;
  onClose: () => void;
  testResultId: string;
}

const AnswerReview: React.FC<AnswerReviewProps> = ({ isOpen, onClose, testResultId }) => {
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && testResultId) {
      fetchWrongAnswers();
    }
  }, [isOpen, testResultId]);

  const fetchWrongAnswers = async () => {
    setLoading(true);
    try {
      const { data: userAnswersData, error: userAnswersError } = await supabase
        .from('user_answers')
        .select('question_id, answer_id, is_correct')
        .eq('test_result_id', testResultId)
        .eq('is_correct', false);

      if (userAnswersError) throw userAnswersError;

      if (!userAnswersData || userAnswersData.length === 0) {
        setWrongAnswers([]);
        setLoading(false);
        return;
      }

      const questionIds = userAnswersData.map(ua => ua.question_id);

      const { data: questionsData, error: questionsError } = await supabase
        .from('questions')
        .select('*, answers(*)')
        .in('id', questionIds);

      if (questionsError) throw questionsError;

      const wrongAnswersList: WrongAnswer[] = userAnswersData.map(ua => {
        const question = questionsData?.find(q => q.id === ua.question_id);
        const correctAnswer = question?.answers.find(a => a.is_correct);

        return {
          question: question as QuestionWithAnswers,
          userAnswerId: ua.answer_id,
          correctAnswerId: correctAnswer?.id || ''
        };
      });

      setWrongAnswers(wrongAnswersList);
    } catch (error) {
      console.error('Error fetching wrong answers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10, 23, 26, 0.9)' }}>
      <div className="w-full max-h-[90vh] overflow-hidden flex flex-col" style={{ backgroundColor: '#efffa5', maxWidth: '85vw' }}>
        <div className="flex justify-between items-center p-6 border-b-2" style={{ borderColor: '#0a171a' }}>
          <h2 className="text-2xl md:text-3xl font-bold" style={{ color: '#0a171a' }}>
            Review Wrong Answers
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:scale-110 transition-all duration-300"
            style={{ color: '#0a171a' }}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: '#0a171a' }}></div>
            </div>
          ) : wrongAnswers.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: '#00a8c2' }} />
              <p className="text-xl font-semibold" style={{ color: '#0a171a' }}>
                Perfect Score! No wrong answers to review.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {wrongAnswers.map((wrong, index) => {
                const userAnswer = wrong.question.answers.find(a => a.id === wrong.userAnswerId);
                const correctAnswer = wrong.question.answers.find(a => a.id === wrong.correctAnswerId);

                return (
                  <div
                    key={wrong.question.id}
                    className="p-4 md:p-6 border-2"
                    style={{ backgroundColor: '#ffffff', borderColor: '#0a171a' }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center font-bold text-sm"
                        style={{ backgroundColor: '#0a171a', color: '#efffa5' }}
                      >
                        {index + 1}
                      </div>
                      <h3 className="text-lg md:text-xl font-semibold flex-1" style={{ color: '#0a171a' }}>
                        {wrong.question.question_text}
                      </h3>
                    </div>

                    <div className="space-y-3 mb-4 ml-11">
                      <div className="p-3 border-2" style={{ backgroundColor: '#ffe6e6', borderColor: '#ff4444' }}>
                        <div className="flex items-center gap-2 mb-1">
                          <AlertCircle className="w-4 h-4" style={{ color: '#ff4444' }} />
                          <span className="text-xs font-semibold" style={{ color: '#ff4444' }}>YOUR ANSWER</span>
                        </div>
                        <p className="text-sm md:text-base" style={{ color: '#0a171a' }}>{userAnswer?.answer_text}</p>
                      </div>

                      <div className="p-3 border-2" style={{ backgroundColor: '#e6ffe6', borderColor: '#00a8c2' }}>
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle className="w-4 h-4" style={{ color: '#00a8c2' }} />
                          <span className="text-xs font-semibold" style={{ color: '#00a8c2' }}>CORRECT ANSWER</span>
                        </div>
                        <p className="text-sm md:text-base" style={{ color: '#0a171a' }}>{correctAnswer?.answer_text}</p>
                      </div>
                    </div>

                    {wrong.question.source_url && (
                      <div className="ml-11 mt-4">
                        <a
                          href={wrong.question.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-all duration-300 hover:scale-105"
                          style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                        >
                          <ExternalLink className="w-4 h-4" />
                          Learn More
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-6 border-t-2" style={{ borderColor: '#0a171a' }}>
          <button
            onClick={onClose}
            className="w-full py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
            style={{ backgroundColor: '#0a171a', color: '#efffa5' }}
          >
            Close Review
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnswerReview;
