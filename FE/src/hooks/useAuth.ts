// src/hooks/useAuth.ts
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import axios, { AxiosError } from 'axios';
import { User } from '../types/user';
import { authAPI } from '../api/authApi';

export const useAuth = () => {
  const navigate = useNavigate();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  /** Reset trạng thái auth và xóa header */
  const resetAuth = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    delete axios.defaults.headers.common['Authorization'];
  }, []);

  /** Kiểm tra dữ liệu user hợp lệ */
const isValidUser = (user: unknown): user is User => typeof user === 'object' && user !== null && 'email' in user;

  /** Kiểm tra trạng thái đăng nhập */
  const checkAuthStatus = useCallback(async () => {
    setLoading(true);
    const token = authAPI.getAccessToken();
    if (!token) {
      resetAuth();
      setLoading(false);
      return;
    }

    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    try {
      const userData = await authAPI.getCurrentUser();
      console.log('Current user data:', userData);

      if (isValidUser(userData)) {
        setIsAuthenticated(true);
        setCurrentUser(userData);
      } else {
        throw new Error('Invalid user data received');
      }
    } catch (err) {
      console.error('Auth check failed:', err);

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('userName');
        }
        console.error('Response data:', (err as AxiosError).response?.data);
        console.error('Response status:', (err as AxiosError).response?.status);
      }

      resetAuth();
    } finally {
      setLoading(false);
    }
  }, [resetAuth]);

  /** Logout */
  const handleLogout = useCallback(async () => {
    try {
      await authAPI.logout();
      resetAuth();
      message.success('Đăng xuất thành công');
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
      message.error('Đăng xuất thất bại');
    }
  }, [navigate, resetAuth]);

  /** Kiểm tra auth khi load hook */
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  /** Lắng nghe thay đổi token từ tab khác */
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'accessToken' || e.key === 'refreshToken') {
        checkAuthStatus();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [checkAuthStatus]);

  return {
    isAuthenticated,
    currentUser,
    loading,
    handleLogout,
    checkAuthStatus,
  };
};
