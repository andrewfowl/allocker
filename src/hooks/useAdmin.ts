import { useState, useEffect } from 'react';
import { adminService } from '../lib/admin';
import { useAuth } from './useAuth';

export const useAdmin = () => {
  const { isAuthenticated } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdminStatus();
  }, [isAuthenticated]);

  const checkAdminStatus = async () => {
    if (!isAuthenticated) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    try {
      const adminStatus = await adminService.isAdmin();
      setIsAdmin(adminStatus);
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  return { isAdmin, loading };
};