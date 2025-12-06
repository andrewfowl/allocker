import React from 'react';
import { useTests } from '../hooks/useTests';
import TestCard from './TestCard';
import { Loader2 } from 'lucide-react';

interface TestSectionProps {
  onStartTest: (testId: string) => void;
}

const TestSection: React.FC<TestSectionProps> = ({ onStartTest }) => {
  const { tests, loading, error } = useTests();

  if (loading) {
    return (
      <section className="py-20" style={{ backgroundColor: '#d5f6fb' }}>
        <div className="container mx-auto px-6">
          <div className="flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#00a8c2' }} />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20" style={{ backgroundColor: '#d5f6fb' }}>
        <div className="container mx-auto px-6">
          <div className="text-center" style={{ color: '#0a171a' }}>
            <p>Error loading tests: {error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-20" style={{ backgroundColor: '#d5f6fb' }}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6" style={{ color: '#0a171a' }}>
            Blockchain Knowledge Tests
          </h2>
          <p className="text-lg md:text-xl max-w-3xl mx-auto px-4" style={{ color: '#00a8c2' }}>
            Test your blockchain expertise with 10 carefully selected questions covering fundamental concepts
            to advanced topics in blockchain technology and cryptocurrencies.
          </p>
        </div>
        
        <div className="flex flex-col lg:flex-row">
          {tests.map((test, index) => (
            <div key={test.id} className="flex-1">
              <TestCard
                test={test}
                onStart={onStartTest}
                participantCount={test.participant_count || 0}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestSection;