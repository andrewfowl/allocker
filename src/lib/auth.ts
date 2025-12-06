import { supabase } from './supabase';
import type { User } from '@supabase/supabase-js';

export interface AuthUser extends User {
  user_metadata: {
    name?: string;
    company?: string;
  };
}

export interface SignUpData {
  email: string;
  password: string;
  name: string;
  company?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export const authService = {
  // Sign up new user
  async signUp({ email, password, name, company }: SignUpData) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          company: company || '',
        },
      },
    });

    if (error) throw error;

    // Create lead record for the user
    if (data.user) {
      await this.createUserLead(data.user, name, company);
    }

    return data;
  },

  // Sign in existing user
  async signIn({ email, password }: SignInData) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  },

  // Create or update user lead
  async createUserLead(user: User, name?: string, company?: string) {
    const { data, error } = await supabase.rpc('get_or_create_user_lead', {
      p_email: user.email!,
      p_name: name || user.user_metadata?.name || 'Anonymous',
      p_company: company || user.user_metadata?.company || '',
    });

    if (error) throw error;
    return data;
  },

  // Get user's lead record
  async getUserLead() {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('user_id', (await this.getCurrentUser())?.id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Update user profile
  async updateProfile({ name, company }: { name?: string; company?: string }) {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('No authenticated user');

    // Update auth metadata
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        name: name || user.user_metadata?.name,
        company: company || user.user_metadata?.company,
      },
    });

    if (authError) throw authError;

    // Update lead record
    const { error: leadError } = await supabase
      .from('leads')
      .update({
        name: name || user.user_metadata?.name || 'Anonymous',
        company: company || user.user_metadata?.company || '',
      })
      .eq('user_id', user.id);

    if (leadError) throw leadError;
  },

  // Request password reset
  async requestPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
  },

  // Update password
  async updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  },
};