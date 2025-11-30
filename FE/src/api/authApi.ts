// src/api/authApi.ts

// 💡 CẬP NHẬT: Import apiClient (giả sử 2 file chung thư mục 'api')
import apiClient from './apiClient'; 

import { 
  User, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
} from '../types/user';

// 💡 CẬP NHẬT: Dùng hằng số key giống hệt như trong apiClient.ts
const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

class AuthAPI {
  private endpoint = 'auth/'; 

  /**
   * Login
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và endpoint
      const response = await apiClient.post<AuthResponse>(`${this.endpoint}login/`, credentials);

      const { access_token, refresh_token } = response.data.tokens;

      // 💡 CẬP NHẬT: Dùng đúng key
      if (access_token) {
        localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
        // 💡 QUAN TRỌNG: Cập nhật header mặc định ngay lập tức
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      }
      if (refresh_token) {
        localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
      }

      console.log('✅ Login successful');
      return response.data;
    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    }
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient (Logout cũng cần gửi token)
      await apiClient.post(`${this.endpoint}logout/`);
    } catch (error) {
      // Ngay cả khi logout fail (ví dụ: token hết hạn), 
      // chúng ta vẫn nên xóa token ở client
      console.error('❌ Logout request failed, but clearing local data:', error);
    } finally {
      // 💡 CẬP NHẬT: Luôn dọn dẹp
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem('userName'); // (Bạn có thể giữ cái này nếu muốn)
      
      // 💡 QUAN TRỌNG: Xóa header mặc định
      delete apiClient.defaults.headers.common['Authorization'];
      
      console.log('✅ Logout successful (local data cleared)');
    }
  }

  /**
   * Register
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và endpoint
      const response = await apiClient.post<AuthResponse>(`${this.endpoint}register/`, data);

      const { access_token, refresh_token } = response.data.tokens;

      // 💡 CẬP NHẬT: Dùng đúng key và cập nhật header
      if (access_token) {
        localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      }
      if (refresh_token) {
        localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
      }

      console.log('✅ Registration successful');
      return response.data;
    } catch (error) {
      console.error('❌ Registration failed:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và endpoint
      const response = await apiClient.get<{ success: boolean; user: User }>(`${this.endpoint}me/`);
      console.log('✅ Get current user successful');
      return response.data.user; 
    } catch (error) {
      console.error('❌ Get current user failed:', error);
      throw error;
    }
  }

  // --- Các hàm tiện ích ---
  // (Đã cập nhật để dùng đúng key)

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}

export const authAPI = new AuthAPI();