import React from 'react';
import { Trophy, Clock, Target, RotateCcw, Award, BookOpen } from 'lucide-react';
import { useState, useEffect } from 'react';
import CertificateModal from './CertificateModal';
import AnswerReview from './AnswerReview';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

interface TestResultsProps {
  score: number;
  totalQuestions: number;
  timeTaken: number;
  testResultId: string;
  onRetakeTest: () => void;
  onBackToHome: () => void;
}

const TestResults: React.FC<TestResultsProps> = ({
  score,
  totalQuestions,
  timeTaken,
  testResultId,
  onRetakeTest,
  onBackToHome
}) => {
  const { userLead } = useAuth();
  const [showCertificate, setShowCertificate] = useState(false);
  const [showAnswerReview, setShowAnswerReview] = useState(false);
  const [testTitle, setTestTitle] = useState('Knowledge Test');

  useEffect(() => {
    if (testResultId) {
      fetchTestTitle();
    }
  }, [testResultId]);

  const fetchTestTitle = async () => {
    try {
      const { data, error } = await supabase
        .from('test_results')
        .select('tests(title)')
        .eq('id', testResultId)
        .maybeSingle();

      if (error) throw error;
      if (data?.tests?.title) {
        setTestTitle(data.tests.title);
      }
    } catch (err) {
      console.error('Error fetching test title:', err);
    }
  };
  
  const percentage = Math.round((score / totalQuestions) * 100);
  
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getPerformanceMessage = () => {
    if (percentage >= 90) return { message: "Outstanding Performance!", color: "#efffa5" };
    if (percentage >= 80) return { message: "Great Job!", color: "#efffa5" };
    if (percentage >= 70) return { message: "Good Work!", color: "#ffffff" };
    if (percentage >= 60) return { message: "Room for Improvement", color: "#ffffff" };
    return { message: "Keep Studying!", color: "#ffffff" };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="min-h-screen flex items-center py-8" style={{ backgroundColor: '#0a171a' }}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col lg:flex-row">
          {/* Results */}
          <div className="flex-1 p-6 md:p-8 lg:p-12 text-center" style={{ backgroundColor: '#00a8c2' }}>
            <div className="mb-8">
              <Trophy className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6" style={{ color: '#efffa5' }} />
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 md:mb-4" style={{ color: '#ffffff' }}>
                Test Complete!
              </h2>
              <p className="text-lg md:text-xl lg:text-2xl font-semibold" style={{ color: performance.color }}>
                {performance.message}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-8 md:mb-12">
              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 flex items-center justify-center" 
                     style={{ backgroundColor: '#efffa5' }}>
                  <Target className="w-6 h-6 md:w-8 md:h-8" style={{ color: '#0a171a' }} />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2" style={{ color: '#efffa5' }}>
                  {percentage}%
                </h3>
                <p className="text-sm md:text-base" style={{ color: '#ffffff' }}>Final Score</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 flex items-center justify-center" 
                     style={{ backgroundColor: '#efffa5' }}>
                  <Trophy className="w-6 h-6 md:w-8 md:h-8" style={{ color: '#0a171a' }} />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2" style={{ color: '#efffa5' }}>
                  {score}/{totalQuestions}
                </h3>
                <p className="text-sm md:text-base" style={{ color: '#ffffff' }}>Correct Answers</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 flex items-center justify-center" 
                     style={{ backgroundColor: '#efffa5' }}>
                  <Clock className="w-6 h-6 md:w-8 md:h-8" style={{ color: '#0a171a' }} />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2" style={{ color: '#efffa5' }}>
                  {formatTime(timeTaken)}
                </h3>
                <p className="text-sm md:text-base" style={{ color: '#ffffff' }}>Time Taken</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
              {score < totalQuestions && (
                <button
                  onClick={() => setShowAnswerReview(true)}
                  className="flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105"
                  style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
                >
                  <BookOpen className="w-4 h-4 md:w-5 md:h-5" />
                  Review Wrong Answers
                </button>
              )}
              <button
                onClick={onRetakeTest}
                className="flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
              >
                <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
                Retake Test
              </button>
              <button
                onClick={() => setShowCertificate(true)}
                className="flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
              >
                <Award className="w-4 h-4 md:w-5 md:h-5" />
                Get Certificate
              </button>
              <button
                onClick={onBackToHome}
                className="px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105 border-2"
                style={{
                  backgroundColor: 'transparent',
                  color: '#ffffff',
                  borderColor: '#ffffff'
                }}
              >
                Back
              </button>
            </div>
          </div>

          {/* Leaderboard Preview */}
          <div className="flex-1 p-6 md:p-8 lg:p-12" style={{ backgroundColor: '#efffa5' }}>
            <h3 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6" style={{ color: '#0a171a' }}>
              Your Achievement
            </h3>
            
            <div className="mb-6 md:mb-8 p-4 md:p-6" style={{ backgroundColor: 'rgba(10, 23, 26, 0.1)' }}>
              <h4 className="text-lg md:text-xl font-semibold mb-3 md:mb-4" style={{ color: '#0a171a' }}>
                Score Breakdown
              </h4>
              <div className="space-y-2 md:space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm md:text-base" style={{ color: '#33555c' }}>Questions Attempted:</span>
                  <span className="font-semibold text-sm md:text-base" style={{ color: '#0a171a' }}>{totalQuestions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm md:text-base" style={{ color: '#33555c' }}>Correct Answers:</span>
                  <span className="font-semibold text-sm md:text-base" style={{ color: '#0a171a' }}>{score}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm md:text-base" style={{ color: '#33555c' }}>Accuracy:</span>
                  <span className="font-semibold text-sm md:text-base" style={{ color: '#0a171a' }}>{percentage}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm md:text-base" style={{ color: '#33555c' }}>Completion Time:</span>
                  <span className="font-semibold text-sm md:text-base" style={{ color: '#0a171a' }}>{formatTime(timeTaken)}</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-base md:text-lg mb-3 md:mb-4" style={{ color: '#33555c' }}>
                Your result has been added to the leaderboard. Check back to see how you rank against other participants!
              </p>
              <p className="font-semibold text-sm md:text-base" style={{ color: '#0a171a' }}>
                Want to improve your score? Take the test again anytime.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CertificateModal
        isOpen={showCertificate}
        onClose={() => setShowCertificate(false)}
        testResult={{
          id: testResultId,
          score,
          total_questions: totalQuestions,
          completed_at: new Date().toISOString(),
          tests: { title: testTitle }
        }}
        userLead={userLead}
      />

      <AnswerReview
        isOpen={showAnswerReview}
        onClose={() => setShowAnswerReview(false)}
        testResultId={testResultId}
      />
    </div>
  );
};

export default TestResults;