import React from 'react';
import { Play, Clock, Users } from 'lucide-react';
import { Test } from '../types';
import { getQuestionCount } from '../lib/testConfig';

interface TestCardProps {
  test: Test;
  onStart: (testId: string) => void;
  participantCount?: number;
}

const TestCard: React.FC<TestCardProps> = ({ test, onStart, participantCount = 0 }) => {
  const questionCount = getQuestionCount(test.id);

  return (
    <div className="p-6 md:p-8 transition-all duration-300 hover:scale-105 h-full flex flex-col" style={{ backgroundColor: '#0a171a' }}>
      <div className="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center mb-4 md:mb-6" style={{ backgroundColor: '#00a8c2' }}>
        <Play className="w-6 h-6 md:w-8 md:h-8" style={{ color: '#ffffff' }} />
      </div>

      <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4" style={{ color: '#efffa5' }}>
        {test.title}
      </h3>

      <p className="mb-6 md:mb-8 text-sm md:text-base flex-grow" style={{ color: '#ffffff' }}>
        {test.description}
      </p>

      <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" style={{ color: '#efffa5' }} />
          <span className="text-sm md:text-base" style={{ color: '#ffffff' }}>{questionCount} Questions</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4" style={{ color: '#efffa5' }} />
          <span className="text-sm md:text-base" style={{ color: '#ffffff' }}>{participantCount} Taken</span>
        </div>
      </div>

      <button
        onClick={() => onStart(test.id)}
        className="w-full py-3 px-4 md:px-6 text-sm md:text-base font-semibold transition-all duration-300 hover:scale-105"
        style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
      >
        Start Test
      </button>
    </div>
  );
};

export default TestCard;