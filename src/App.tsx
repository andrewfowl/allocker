import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import TestSection from './components/TestSection';
import LeaderboardSection from './components/LeaderboardSection';
import TestInterface from './components/TestInterface';
import TestResults from './components/TestResults';
import VerifyCertificate from './components/VerifyCertificate';
import Footer from './components/Footer';
import { SkipLinks } from './components/SkipLinks';
import { InstallPWA } from './components/InstallPWA';
import { useAuth } from './hooks/useAuth';

type AppState = 'home' | 'taking-test' | 'test-results' | 'verify';

function App() {
  const { loading } = useAuth();
  const [currentState, setCurrentState] = useState<AppState>('home');
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [testResults, setTestResults] = useState<{
    score: number;
    timeTaken: number;
    testResultId: string;
    totalQuestions: number;
  } | null>(null);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/verify') {
      setCurrentState('verify');
    }
  }, []);

  const handleStartTest = (testId: string) => {
    setSelectedTestId(testId);
    setCurrentState('taking-test');
    window.history.pushState({}, '', '/');
  };

  const handleTestComplete = (score: number, timeTaken: number, testResultId: string, totalQuestions: number) => {
    setTestResults({ score, timeTaken, testResultId, totalQuestions });
    setCurrentState('test-results');
  };

  const handleBackToHome = () => {
    setCurrentState('home');
    setSelectedTestId('');
    setTestResults(null);
    window.history.pushState({}, '', '/');
  };

  const handleRetakeTest = () => {
    setCurrentState('taking-test');
    setTestResults(null);
  };

  // Show loading spinner while auth is initializing
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a171a' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mb-4" style={{ borderColor: '#efffa5' }}></div>
          <p className="text-xl" style={{ color: '#ffffff' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (currentState === 'taking-test' && selectedTestId) {
    return (
      <>
        <Header />
        <div style={{ paddingTop: '80px' }}>
          <TestInterface
            testId={selectedTestId}
            onBack={handleBackToHome}
            onComplete={handleTestComplete}
          />
        </div>
        <Footer />
      </>
    );
  }

  if (currentState === 'test-results' && testResults) {
    return (
      <>
        <Header />
        <div style={{ paddingTop: '80px' }}>
          <TestResults
            score={testResults.score}
            totalQuestions={testResults.totalQuestions}
            timeTaken={testResults.timeTaken}
            testResultId={testResults.testResultId}
            onRetakeTest={handleRetakeTest}
            onBackToHome={handleBackToHome}
          />
        </div>
        <Footer />
      </>
    );
  }

  if (currentState === 'verify') {
    return (
      <>
        <Header />
        <VerifyCertificate onBack={handleBackToHome} />
        <Footer />
      </>
    );
  }

  return (
    <div>
      <SkipLinks />
      <Header />
      <main id="main-content">
        <Hero onStartTest={handleStartTest} />
        <TestSection onStartTest={handleStartTest} />
        <LeaderboardSection />
      </main>
      <Footer />
      <InstallPWA />
    </div>
  );
}

export default App;