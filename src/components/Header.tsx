import React, { useState } from 'react';
import { User, LogIn, UserPlus, Settings } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAdmin } from '../hooks/useAdmin';
import AuthModal from './AuthModal';
import UserProfile from './UserProfile';
import AdminPanel from './AdminPanel';

const Header: React.FC = () => {
  const { isAuthenticated, userLead } = useAuth();
  const { isAdmin } = useAdmin();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  const handleAuthClick = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40" style={{ backgroundColor: '#0a171a' }}>
        <div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg md:text-2xl font-bold" style={{ color: '#efffa5' }}>
                Allocker
              </h1>
              <p className="text-xs" style={{ color: '#00a8c2' }}>
                by TechAccountingPro
              </p>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <button
                      onClick={() => setShowAdminPanel(true)}
                      className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-2 text-sm md:text-base font-semibold transition-all duration-300 hover:scale-105"
                      style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                    >
                      <Settings className="w-4 h-4 md:w-5 md:h-5" />
                      <span className="hidden sm:inline">Admin</span>
                    </button>
                  )}
                  <button
                    onClick={() => setShowProfile(true)}
                    className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-2 text-sm md:text-base font-semibold transition-all duration-300 hover:scale-105"
                    style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
                  >
                    <User className="w-4 h-4 md:w-5 md:h-5" />
                    <span className="hidden sm:inline">{userLead?.name || 'Profile'}</span>
                    <span className="sm:hidden">Profile</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleAuthClick('signin')}
                    className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-2 text-sm md:text-base font-semibold transition-all duration-300 hover:scale-105"
                    style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                  >
                    <LogIn className="w-4 h-4 md:w-5 md:h-5" />
                    <span className="hidden sm:inline">Sign In</span>
                    <span className="sm:hidden">In</span>
                  </button>
                  <button
                    onClick={() => handleAuthClick('signup')}
                    className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-2 text-sm md:text-base font-semibold transition-all duration-300 hover:scale-105"
                    style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
                  >
                    <UserPlus className="w-4 h-4 md:w-5 md:h-5" />
                    <span className="hidden sm:inline">Sign Up</span>
                    <span className="sm:hidden">Up</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />

      <UserProfile
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />

      <AdminPanel
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
      />
    </>
  );
};

export default Header;