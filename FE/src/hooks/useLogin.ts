// @hooks/useLogin.ts
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, message } from 'antd';
import { authAPI } from '../api/authApi';
import axios from '../config/axios.config';
import { LoginRequest, AuthResponse, UseLoginReturn } from '../types/user';

export const useLogin = (): UseLoginReturn => {
  const [form] = Form.useForm<LoginRequest>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Nếu đã có token, redirect về trang chính
  useEffect(() => {
    const accessToken = authAPI.getAccessToken();
    if (accessToken) navigate('/');
  }, [navigate]);

  const onFinish = async (values: LoginRequest) => {
    setLoading(true);
    setError(null);
    console.log('Login attempt with values:', values);

    try {
      // Gọi trực tiếp authAPI.login
      const response: AuthResponse = await authAPI.login(values);

      console.log('Login response:', response);

      const { user, tokens } = response;

      if (tokens.access_token) localStorage.setItem('accessToken', tokens.access_token);
      if (tokens.refresh_token) localStorage.setItem('refreshToken', tokens.refresh_token);
      if (user?.fullName) localStorage.setItem('userName', user.fullName);

      // Cập nhật header Authorization cho axios config hiện tại
      axios.defaults.headers.common['Authorization'] = `Bearer ${tokens.access_token}`;

      message.success('Đăng nhập thành công!');

      setTimeout(() => navigate('/'), 500);
    } catch (err: unknown) {
      let errorMessage = 'Email hoặc mật khẩu không đúng.';
      if (axios.isAxiosError(err)) {
        errorMessage =
          err.response?.data?.message ||
          err.response?.data?.error ||
          errorMessage;
      }

      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return { form, loading, error, setError, onFinish };
};
