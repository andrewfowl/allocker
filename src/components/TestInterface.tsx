import React, { useState, useEffect } from 'react';
import { ChevronLeft, Clock, CheckCircle } from 'lucide-react';
import { useQuestions } from '../hooks/useQuestions';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { QuestionWithAnswers } from '../types';
import { getQuestionCount } from '../lib/testConfig';

interface TestInterfaceProps {
  testId: string;
  onBack: () => void;
  onComplete: (score: number, timeTaken: number, testResultId: string, totalQuestions: number) => void;
}

const TestInterface: React.FC<TestInterfaceProps> = ({ testId, onBack, onComplete }) => {
  const { questions, loading, error, fetchRandomQuestions } = useQuestions();
  const { userLead, isAuthenticated } = useAuth();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (testId && isAuthenticated) {
      const questionCount = getQuestionCount(testId);
      fetchRandomQuestions(testId, questionCount);
    }
  }, [testId, isAuthenticated]);

  useEffect(() => {
    let interval: number;
    if (questions.length > 0 && isAuthenticated) {
      interval = window.setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [questions.length, isAuthenticated]);

  const handleAnswerSelect = (answerId: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answerId
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowConfirmation(true);
    }
  };

  const handleConfirmSubmit = () => {
    setShowConfirmation(false);
    handleSubmitTest();
  };

  const handleSubmitTest = async () => {
    if (!userLead) return;

    let correctAnswers = 0;

    questions.forEach(question => {
      const userAnswerId = userAnswers[question.id];
      const correctAnswer = question.answers.find(answer => answer.is_correct);

      if (userAnswerId === correctAnswer?.id) {
        correctAnswers++;
      }
    });

    let testResultId = '';

    try {
      const { data, error } = await supabase
        .from('test_results')
        .insert({
          lead_id: userLead.id,
          test_id: testId,
          score: correctAnswers,
          total_questions: questions.length,
          time_taken: timeElapsed
        })
        .select()
        .single();

      if (error) throw error;
      testResultId = data?.id || '';

      if (testResultId) {
        const userAnswerRecords = questions.map(question => {
          const userAnswerId = userAnswers[question.id];
          const correctAnswer = question.answers.find(answer => answer.is_correct);

          return {
            test_result_id: testResultId,
            question_id: question.id,
            answer_id: userAnswerId,
            is_correct: userAnswerId === correctAnswer?.id
          };
        });

        const { error: answersError } = await supabase
          .from('user_answers')
          .insert(userAnswerRecords);

        if (answersError) {
          console.error('Error saving user answers:', answersError);
        }
      }
    } catch (err) {
      console.error('Error saving test result:', err);
    }

    onComplete(correctAnswers, timeElapsed, testResultId, questions.length);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Redirect to authentication if not logged in
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center" style={{ backgroundColor: '#0a171a' }}>
        <div className="container mx-auto px-6">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-6" style={{ color: '#efffa5' }}>
              Authentication Required
            </h2>
            <p className="text-xl mb-8" style={{ color: '#ffffff' }}>
              Please sign in or create an account to take tests and track your progress.
            </p>
            <button
              onClick={onBack}
              className="px-8 py-4 text-lg font-semibold hover:scale-105 transition-all duration-300"
              style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a171a' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mb-4" style={{ borderColor: '#efffa5' }}></div>
          <p className="text-xl" style={{ color: '#ffffff' }}>Loading questions...</p>
        </div>
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a171a' }}>
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: '#efffa5' }}>
            {error || 'No questions available for this test'}
          </p>
          <button
            onClick={onBack}
            className="px-6 py-3 font-semibold hover:scale-105 transition-all duration-300"
            style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
          >
            Back to Tests
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const hasAnswered = userAnswers[currentQuestion.id];
  const answeredCount = Object.keys(userAnswers).length;
  const unansweredCount = questions.length - answeredCount;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a171a' }}>
      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black bg-opacity-70"
            onClick={() => setShowConfirmation(false)}
          />
          <div className="relative max-w-md w-full p-6 md:p-8" style={{ backgroundColor: '#efffa5' }}>
            <h3 className="text-2xl md:text-3xl font-bold mb-4" style={{ color: '#0a171a' }}>
              Submit Test?
            </h3>
            <p className="text-base md:text-lg mb-6" style={{ color: '#33555c' }}>
              Are you sure you want to submit your test? Once submitted, you cannot change your answers.
            </p>
            <div className="space-y-2 mb-6 p-4" style={{ backgroundColor: 'rgba(0, 168, 194, 0.1)' }}>
              <div className="flex justify-between">
                <span style={{ color: '#0a171a' }}>Total Questions:</span>
                <span className="font-bold" style={{ color: '#0a171a' }}>{questions.length}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#0a171a' }}>Answered:</span>
                <span className="font-bold" style={{ color: '#0a171a' }}>{answeredCount}</span>
              </div>
              {unansweredCount > 0 && (
                <div className="flex justify-between">
                  <span style={{ color: '#ff6b6b' }}>Unanswered:</span>
                  <span className="font-bold" style={{ color: '#ff6b6b' }}>{unansweredCount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span style={{ color: '#0a171a' }}>Time Taken:</span>
                <span className="font-bold" style={{ color: '#0a171a' }}>{formatTime(timeElapsed)}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 py-3 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105 border-2"
                style={{
                  backgroundColor: 'white',
                  color: '#0a171a',
                  borderColor: '#0a171a'
                }}
              >
                Review Answers
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="flex-1 py-3 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
              >
                Submit Test
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8 gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-base md:text-lg hover:scale-105 transition-all duration-300"
            style={{ color: '#efffa5' }}
          >
            <ChevronLeft className="w-5 h-5" />
            Exit Test
          </button>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" style={{ color: '#efffa5' }} />
              <span className="text-base md:text-lg font-semibold" style={{ color: '#ffffff' }}>
                {formatTime(timeElapsed)}
              </span>
            </div>
            <div className="text-base md:text-lg font-semibold" style={{ color: '#ffffff' }}>
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 mb-6 md:mb-12" style={{ backgroundColor: '#33555c' }}>
          <div
            className="h-2 transition-all duration-300"
            style={{ 
              backgroundColor: '#efffa5', 
              width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` 
            }}
          />
        </div>

        <div className="flex flex-col lg:flex-row">
          {/* Question */}
          <div className="flex-1 p-6 md:p-8 lg:p-12" style={{ backgroundColor: '#efffa5' }}>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-6 md:mb-8" style={{ color: '#0a171a' }}>
              {currentQuestion.question_text}
            </h2>
            
            <div className="space-y-4">
              {currentQuestion.answers.map((answer) => (
                <button
                  key={answer.id}
                  onClick={() => handleAnswerSelect(answer.id)}
                  className={`w-full p-3 md:p-4 text-left text-sm md:text-base font-medium transition-all duration-300 border-2 ${
                    userAnswers[currentQuestion.id] === answer.id
                      ? 'scale-105 border-opacity-100'
                      : 'hover:scale-102 border-opacity-50'
                  }`}
                  style={{
                    backgroundColor: userAnswers[currentQuestion.id] === answer.id ? '#00a8c2' : 'white',
                    color: userAnswers[currentQuestion.id] === answer.id ? '#ffffff' : '#0a171a',
                    borderColor: '#0a171a'
                  }}
                >
                  <div className="flex items-center gap-2 md:gap-3">
                    {userAnswers[currentQuestion.id] === answer.id && (
                      <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
                    )}
                    {answer.answer_text}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Progress Info */}
          <div className="flex-1 p-6 md:p-8 lg:p-12" style={{ backgroundColor: '#00a8c2' }}>
            <h3 className="text-xl md:text-2xl font-bold mb-4 md:mb-6" style={{ color: '#efffa5' }}>
              Progress
            </h3>
            
            <div className="space-y-3 md:space-y-4 mb-6 md:mb-8">
              <div className="flex justify-between">
                <span className="text-sm md:text-base" style={{ color: '#ffffff' }}>Completed:</span>
                <span className="font-semibold text-sm md:text-base" style={{ color: '#efffa5' }}>
                  {Object.keys(userAnswers).length} / {questions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm md:text-base" style={{ color: '#ffffff' }}>Time Elapsed:</span>
                <span className="font-semibold text-sm md:text-base" style={{ color: '#efffa5' }}>
                  {formatTime(timeElapsed)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm md:text-base" style={{ color: '#ffffff' }}>Current:</span>
                <span className="font-semibold text-sm md:text-base" style={{ color: '#efffa5' }}>
                  Question {currentQuestionIndex + 1}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm md:text-base" style={{ color: '#ffffff' }}>User:</span>
                <span className="font-semibold text-sm md:text-base" style={{ color: '#efffa5' }}>
                  {userLead?.name}
                </span>
              </div>
            </div>

            <button
              onClick={handleNext}
              disabled={!hasAnswered}
              className={`w-full py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 ${
                hasAnswered 
                  ? 'hover:scale-105' 
                  : 'opacity-50 cursor-not-allowed'
              }`}
              style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
            >
              {isLastQuestion ? 'Complete Test' : 'Next Question'}
            </button>

            {!hasAnswered && (
              <p className="text-center mt-3 md:mt-4 text-sm md:text-base" style={{ color: '#ffffff' }}>
                Please select an answer to continue
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestInterface;