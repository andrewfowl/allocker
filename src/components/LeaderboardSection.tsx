import React, { useState } from 'react';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { useTests } from '../hooks/useTests';
import { Trophy, Medal, Award, Clock, Target } from 'lucide-react';

const LeaderboardSection: React.FC = () => {
  const [selectedTest, setSelectedTest] = useState<string>('');
  const { tests } = useTests();
  const { results, loading } = useLeaderboard(selectedTest);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="w-6 h-6" style={{ color: '#efffa5' }} />;
      case 1:
        return <Medal className="w-6 h-6" style={{ color: '#efffa5' }} />;
      case 2:
        return <Award className="w-6 h-6" style={{ color: '#efffa5' }} />;
      default:
        return <span className="text-2xl font-bold" style={{ color: '#efffa5' }}>#{index + 1}</span>;
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <section className="py-12 md:py-20" style={{ backgroundColor: '#0a171a' }}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6" style={{ color: '#efffa5' }}>
            Leaderboard
          </h2>
          <p className="text-lg md:text-xl max-w-3xl mx-auto mb-6 md:mb-8 px-4" style={{ color: '#ffffff' }}>
            See how you stack up against other participants. Rankings are based on score, 
            then completion time.
          </p>
          
          <div className="flex justify-center mb-6 md:mb-8 px-4">
            <select
              value={selectedTest}
              onChange={(e) => setSelectedTest(e.target.value)}
              className="px-6 py-3 font-semibold transition-all duration-300 hover:scale-105 text-sm md:text-base cursor-pointer"
              style={{
                backgroundColor: '#efffa5',
                color: '#0a171a',
                border: '2px solid #0a171a'
              }}
            >
              <option value="">All Results</option>
              {tests.map(test => (
                <option key={test.id} value={test.id}>
                  {test.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row">
          {/* Top 3 Podium */}
          <div className="flex-1 p-6 md:p-8" style={{ backgroundColor: '#00a8c2' }}>
            <h3 className="text-xl md:text-2xl font-bold mb-4 md:mb-6" style={{ color: '#ffffff' }}>
              Top Performers
            </h3>
            {loading ? (
              <div className="text-center" style={{ color: '#efffa5' }}>Loading...</div>
            ) : (
              <div className="space-y-4">
                {results.slice(0, 3).map((result, index) => (
                  <div 
                    key={result.id}
                    className="flex items-center gap-3 md:gap-4 p-3 md:p-4"
                    style={{ backgroundColor: 'rgba(239, 255, 165, 0.1)' }}
                  >
                    <div className="flex-shrink-0">
                      {getRankIcon(index)}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold" style={{ color: '#efffa5' }}>
                        {result.leads?.name || 'Anonymous'}
                      </p>
                      <p className="text-xs md:text-sm" style={{ color: '#ffffff' }}>
                        {result.leads?.company || 'No Company'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg md:text-2xl" style={{ color: '#efffa5' }}>
                        {Math.round((result.score / result.total_questions) * 100)}%
                      </p>
                      <p className="text-xs md:text-sm" style={{ color: '#ffffff' }}>
                        {formatTime(result.time_taken)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Full Rankings */}
          <div className="flex-1 p-6 md:p-8" style={{ backgroundColor: '#efffa5' }}>
            <h3 className="text-xl md:text-2xl font-bold mb-4 md:mb-6" style={{ color: '#0a171a' }}>
              All Rankings
            </h3>
            {loading ? (
              <div className="text-center" style={{ color: '#0a171a' }}>Loading...</div>
            ) : (
              <div className="space-y-2 max-h-80 md:max-h-96 overflow-y-auto">
                {results.map((result, index) => (
                  <div 
                    key={result.id}
                    className={`flex items-center gap-2 md:gap-4 p-2 md:p-3 ${index < 3 ? 'font-semibold' : ''}`}
                    style={{ backgroundColor: index < 3 ? 'rgba(10, 23, 26, 0.1)' : 'transparent' }}
                  >
                    <div className="flex-shrink-0 w-6 md:w-8 text-center">
                      <span style={{ color: '#0a171a' }}>#{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm md:text-base" style={{ color: '#0a171a' }}>
                        {result.leads?.name || 'Anonymous'}
                      </p>
                      {selectedTest === '' && result.tests?.title && (
                        <p className="text-xs md:text-sm" style={{ color: '#00a8c2' }}>
                          {result.tests.title}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                      <div className="flex items-center gap-1">
                        <Target className="w-4 h-4" style={{ color: '#00a8c2' }} />
                        <span className="text-xs md:text-sm" style={{ color: '#0a171a' }}>
                          {Math.round((result.score / result.total_questions) * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" style={{ color: '#00a8c2' }} />
                        <span className="text-xs md:text-sm" style={{ color: '#0a171a' }}>
                          {formatTime(result.time_taken)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {results.length === 0 && (
                  <p className="text-center py-8" style={{ color: '#0a171a' }}>
                    No results yet. Be the first to take a test!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeaderboardSection;