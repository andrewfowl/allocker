import React from 'react';
import { Brain, Trophy, Users, ShieldCheck } from 'lucide-react';

interface HeroProps {
  onStartTest: (testId: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onStartTest }) => {
  const handleVerifyClick = () => {
    window.history.pushState({}, '', '/verify');
    window.location.href = '/verify';
  };

  return (
    <section className="bg-lime-400 min-h-screen flex items-center pt-24 md:pt-28">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-stretch min-h-[80vh] lg:min-h-[60vh]">
          <div className="flex-1 p-6 md:p-8 lg:p-12 flex flex-col justify-center" style={{ backgroundColor: '#0a171a' }}>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-bold mb-4 md:mb-6" style={{ color: '#efffa5' }}>
              Test Your
              <span className="block mt-2" style={{ color: '#ffffff' }}>Knowledge</span>
            </h1>
            <p className="text-lg md:text-xl mb-6 md:mb-8" style={{ color: '#efffa5' }}>
              Challenge yourself with our comprehensive testing platform.
              Prove your expertise and climb the leaderboards.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <button
                onClick={() => onStartTest('550e8400-e29b-41d4-a716-446655440001')}
                className="px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
              >
                Start Blockchain Test
              </button>
              <button
                onClick={handleVerifyClick}
                className="flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105 border-2"
                style={{ backgroundColor: 'transparent', color: '#efffa5', borderColor: '#efffa5' }}
              >
                <ShieldCheck className="w-5 h-5" />
                Verify Certificate
              </button>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col lg:flex-row">
            <div className="flex-1 p-6 md:p-8 flex flex-col justify-center" style={{ backgroundColor: '#00a8c2' }}>
              <Brain className="w-12 h-12 md:w-16 md:h-16 mb-3 md:mb-4" style={{ color: '#efffa5' }} />
              <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-3" style={{ color: '#ffffff' }}>
                Smart Testing
              </h3>
              <p className="text-sm md:text-base" style={{ color: '#efffa5' }}>
                Dynamic question selection ensures every test is unique and challenging.
              </p>
            </div>
            <div className="flex-1 p-6 md:p-8 flex flex-col justify-center" style={{ backgroundColor: '#d5f6fb' }}>
              <Trophy className="w-12 h-12 md:w-16 md:h-16 mb-3 md:mb-4" style={{ color: '#00a8c2' }} />
              <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-3" style={{ color: '#0a171a' }}>
                Leaderboards
              </h3>
              <p className="text-sm md:text-base" style={{ color: '#00a8c2' }}>
                Compete with others and track your performance across all tests.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;