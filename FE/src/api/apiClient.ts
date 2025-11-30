// src/api/apiClient.ts
import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const apiClient = axios.create({
  baseURL: "/api/", 
  headers: {
    "Content-Type": "application/json",
  },
});


const refreshTokenClient = axios.create({
  baseURL: "/api/", 
  headers: {
    "Content-Type": "application/json",
  },
});

// --- 1. Request Interceptor (Gắn Access Token) ---
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- 2. Response Interceptor (Xử lý Refresh Token) ---
apiClient.interceptors.response.use(
  (response) => response, // Nếu response OK, trả về
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Chỉ xử lý lỗi 401 (Unauthorized) và chưa thử lại (_retry)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Đánh dấu đã thử lại

      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

      if (refreshToken) {
        try {
          // ----------------------------------------------------
          // DÙNG INSTANCE RIÊNG (refreshTokenClient) ĐỂ GỌI
          // ----------------------------------------------------
          const res = await refreshTokenClient.post("/auth/refresh/", {
            refresh_token: refreshToken,
          });

          // Giả sử API refresh trả về { success: true, access_token: "..." }
          if (res.data.success) {
            const newAccessToken = res.data.access_token;

            // 1. Lưu token mới vào localStorage
            localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken);

            // 2. Cập nhật header cho request GỐC (đang bị lỗi 401)
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }

            // 3. Cập nhật token mặc định cho các request SAU NÀY
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;

            // 4. Gọi lại request gốc với token mới
            return apiClient(originalRequest);
            
          }
        } catch (e) {
          console.error("Refresh token không hợp lệ:", e);
          // Xử lý khi refresh token thất bại
          localStorage.removeItem(ACCESS_TOKEN_KEY);
          localStorage.removeItem(REFRESH_TOKEN_KEY);
          // (Tùy chọn) Chuyển hướng người dùng về trang login
          // window.location.href = "/login";
        }
      } else {
        // Không có refresh token, không thể làm gì
        console.error("Không tìm thấy refresh token.");
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        // (Tùy chọn) Chuyển hướng người dùng về trang login
        // window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);


export default apiClient;