import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { authService, type AuthUser, type SignUpData, type SignInData } from '../lib/auth';
import type { Lead } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userLead, setUserLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user as AuthUser);
          try {
            let lead = await authService.getUserLead();
            if (!lead) {
              // Create lead if it doesn't exist
              await authService.createUserLead(
                session.user,
                session.user.user_metadata?.name,
                session.user.user_metadata?.company
              );
              lead = await authService.getUserLead();
            }
            setUserLead(lead);
          } catch (err) {
            console.error('Error getting/creating user lead:', err);
          }
        }
      } catch (err) {
        console.error('Error getting initial session:', err);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        (async () => {
          if (session?.user) {
            setUser(session.user as AuthUser);
            try {
              let lead = await authService.getUserLead();
              if (!lead) {
                // Create lead if it doesn't exist
                await authService.createUserLead(
                  session.user,
                  session.user.user_metadata?.name,
                  session.user.user_metadata?.company
                );
                lead = await authService.getUserLead();
              }
              setUserLead(lead);
            } catch (err) {
              console.error('Error getting/creating user lead:', err);
            }
          } else {
            setUser(null);
            setUserLead(null);
          }
          setLoading(false);
        })();
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const getErrorMessage = (err: unknown, defaultMessage: string): string => {
    if (!(err instanceof Error)) return defaultMessage;

    const message = err.message.toLowerCase();

    if (message.includes('user already registered')) {
      return 'This email is already registered. Please sign in or use a different email.';
    }
    if (message.includes('invalid login credentials')) {
      return 'Invalid email or password. Please check your credentials and try again.';
    }
    if (message.includes('email not confirmed')) {
      return 'Please confirm your email address before signing in.';
    }
    if (message.includes('password should be at least')) {
      return 'Password must be at least 6 characters long.';
    }
    if (message.includes('invalid email')) {
      return 'Please enter a valid email address.';
    }
    if (message.includes('email rate limit exceeded')) {
      return 'Too many attempts. Please wait a few minutes before trying again.';
    }
    if (message.includes('network') || message.includes('fetch')) {
      return 'Network error. Please check your internet connection and try again.';
    }

    return err.message || defaultMessage;
  };

  const signUp = async (data: SignUpData) => {
    try {
      setError(null);
      setLoading(true);
      await authService.signUp(data);
    } catch (err) {
      const errorMessage = getErrorMessage(err, 'Sign up failed. Please try again.');
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (data: SignInData) => {
    try {
      setError(null);
      setLoading(true);
      await authService.signIn(data);
    } catch (err) {
      const errorMessage = getErrorMessage(err, 'Sign in failed. Please try again.');
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      await authService.signOut();
    } catch (err) {
      const errorMessage = getErrorMessage(err, 'Sign out failed. Please try again.');
      setError(errorMessage);
      throw err;
    }
  };

  const updateProfile = async (data: { name?: string; company?: string }) => {
    try {
      setError(null);
      await authService.updateProfile(data);
      // Refresh user lead data
      const lead = await authService.getUserLead();
      setUserLead(lead);
    } catch (err) {
      const errorMessage = getErrorMessage(err, 'Profile update failed. Please try again.');
      setError(errorMessage);
      throw err;
    }
  };

  return {
    user,
    userLead,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    updateProfile,
    isAuthenticated: !!user,
  };
};