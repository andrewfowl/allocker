import React, { useState, useEffect } from 'react';
import { X, User, Mail, Lock, Building } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../lib/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'signin' }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(initialMode);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    company: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const { signIn, signUp, error } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setResetEmailSent(false);
    }
  }, [isOpen, initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === 'reset') {
        await authService.requestPasswordReset(formData.email);
        setResetEmailSent(true);
      } else if (mode === 'signup') {
        await signUp({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          company: formData.company,
        });
        onClose();
      } else {
        await signIn({
          email: formData.email,
          password: formData.password,
        });
        onClose();
      }
    } catch (err) {
      // Error is handled by useAuth hook or shown in console
      console.error('Auth error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50" 
        onClick={onClose}
      />
      <div className="relative w-full" style={{ maxWidth: '85vw' }}>
        <div className="flex flex-col lg:flex-row max-h-[90vh] overflow-hidden">
          {/* Form Section */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto" style={{ backgroundColor: '#efffa5' }}>
            <div className="flex justify-between items-center mb-4 md:mb-6">
              <h2 className="text-2xl md:text-3xl font-bold" style={{ color: '#0a171a' }}>
                {mode === 'reset' ? 'Reset Password' : mode === 'signup' ? 'Create Account' : 'Welcome Back'}
              </h2>
              <button
                onClick={onClose}
                className="p-1 md:p-2 hover:scale-110 transition-all duration-300"
                style={{ color: '#0a171a' }}
              >
                <X className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>

            {error && (
              <div className="mb-3 md:mb-4 p-2 md:p-3 border-2 text-sm md:text-base" style={{
                backgroundColor: '#ff6b6b',
                color: '#ffffff',
                borderColor: '#0a171a'
              }}>
                {error}
              </div>
            )}

            {resetEmailSent && mode === 'reset' ? (
              <div className="text-center py-8">
                <div className="mb-4 p-4 border-2" style={{
                  backgroundColor: '#4caf50',
                  color: '#ffffff',
                  borderColor: '#0a171a'
                }}>
                  <h3 className="font-bold text-lg mb-2">Check Your Email</h3>
                  <p>We've sent password reset instructions to {formData.email}</p>
                </div>
                <button
                  onClick={() => {
                    setResetEmailSent(false);
                    setMode('signin');
                  }}
                  className="px-6 py-3 font-semibold transition-all duration-300 hover:scale-105"
                  style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
                {mode === 'reset' && (
                  <div className="mb-4 p-3 border-2" style={{
                    backgroundColor: 'rgba(0, 168, 194, 0.1)',
                    borderColor: '#00a8c2'
                  }}>
                    <p className="text-sm" style={{ color: '#0a171a' }}>
                      Enter your email address and we'll send you instructions to reset your password.
                    </p>
                  </div>
                )}

                {mode === 'signup' && (
                <div>
                  <label className="block text-sm md:text-base font-medium mb-1 md:mb-2" style={{ color: '#0a171a' }}>
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 md:w-5 md:h-5" 
                          style={{ color: '#33555c' }} />
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full pl-8 md:pl-12 pr-3 md:pr-4 py-2 md:py-3 border-2 focus:outline-none focus:border-opacity-80 text-sm md:text-base"
                      style={{ 
                        borderColor: '#0a171a', 
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm md:text-base font-medium mb-1 md:mb-2" style={{ color: '#0a171a' }}>
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 md:w-5 md:h-5" 
                        style={{ color: '#33555c' }} />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-8 md:pl-12 pr-3 md:pr-4 py-2 md:py-3 border-2 focus:outline-none focus:border-opacity-80 text-sm md:text-base"
                    style={{ 
                      borderColor: '#0a171a', 
                      backgroundColor: 'white',
                      color: '#0a171a'
                    }}
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-sm md:text-base font-medium mb-1 md:mb-2" style={{ color: '#0a171a' }}>
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 md:w-5 md:h-5"
                          style={{ color: '#33555c' }} />
                    <input
                      type="password"
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-8 md:pl-12 pr-3 md:pr-4 py-2 md:py-3 border-2 focus:outline-none focus:border-opacity-80 text-sm md:text-base"
                      style={{
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                      placeholder="Enter your password"
                      minLength={6}
                    />
                  </div>
                  {mode === 'signin' && (
                    <div className="text-right mt-2">
                      <button
                        type="button"
                        onClick={() => setMode('reset')}
                        className="text-sm font-medium hover:underline transition-all"
                        style={{ color: '#00a8c2' }}
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label className="block text-sm md:text-base font-medium mb-1 md:mb-2" style={{ color: '#0a171a' }}>
                    Company (Optional)
                  </label>
                  <div className="relative">
                    <Building className="absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 md:w-5 md:h-5" 
                              style={{ color: '#33555c' }} />
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="w-full pl-8 md:pl-12 pr-3 md:pr-4 py-2 md:py-3 border-2 focus:outline-none focus:border-opacity-80 text-sm md:text-base"
                      style={{ 
                        borderColor: '#0a171a', 
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                      placeholder="Enter your company"
                    />
                  </div>
                </div>
              )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 md:py-4 text-base md:text-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                >
                  {isSubmitting
                    ? 'Please wait...'
                    : mode === 'reset'
                      ? 'Send Reset Link'
                      : mode === 'signup'
                        ? 'Create Account'
                        : 'Sign In'
                  }
                </button>
              </form>
            )}

            {mode !== 'reset' && (
              <div className="mt-4 md:mt-6 text-center">
                <p className="text-sm md:text-base" style={{ color: '#33555c' }}>
                  {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}
                </p>
                <button
                  onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
                  className="font-semibold hover:scale-105 transition-all duration-300 text-sm md:text-base"
                  style={{ color: '#00a8c2' }}
                >
                  {mode === 'signup' ? 'Sign In' : 'Create Account'}
                </button>
              </div>
            )}

            {mode === 'reset' && !resetEmailSent && (
              <div className="mt-4 md:mt-6 text-center">
                <button
                  onClick={() => setMode('signin')}
                  className="font-semibold hover:scale-105 transition-all duration-300 text-sm md:text-base"
                  style={{ color: '#00a8c2' }}
                >
                  Back to Sign In
                </button>
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto" style={{ backgroundColor: '#00a8c2' }}>
            <h3 className="text-xl md:text-2xl font-bold mb-4 md:mb-6" style={{ color: '#efffa5' }}>
              {mode === 'reset' ? 'Secure Password Reset' : mode === 'signup' ? 'Join Our Community' : 'Welcome Back'}
            </h3>

            {mode === 'reset' ? (
              <ul className="space-y-3 md:space-y-4 text-sm md:text-lg" style={{ color: '#ffffff' }}>
                <li>• Check your email inbox</li>
                <li>• Click the reset link we send</li>
                <li>• Create a new password</li>
                <li>• Sign in with your new credentials</li>
              </ul>
            ) : (
              <ul className="space-y-3 md:space-y-4 text-sm md:text-lg" style={{ color: '#ffffff' }}>
                <li>• Save your progress across tests</li>
                <li>• Track your performance over time</li>
                <li>• Compete on global leaderboards</li>
                <li>• Access personalized analytics</li>
                <li>• Seamless test-taking experience</li>
              </ul>
            )}

            {mode === 'signup' && (
              <div className="mt-6 md:mt-8 p-3 md:p-4" style={{ backgroundColor: 'rgba(239, 255, 165, 0.1)' }}>
                <p className="text-xs md:text-sm" style={{ color: '#efffa5' }}>
                  By creating an account, you agree to our terms of service and privacy policy.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;