import type { FormInstance } from "antd/es/form/hooks/useForm";

// ====================================================================
// 1. CẤU TRÚC DỮ LIỆU CƠ SỞ (CORE DATA STRUCTURES)
// ====================================================================

/**
 * Interface cơ sở cho Người dùng/Học Sinh/Giáo Viên.
 * Dùng để ánh xạ dữ liệu nhận được từ API.
 */
export interface User {
    id: number;
    email: string;
    fullName: string; // 💡 ĐÃ CẬP NHẬT: Dùng 'fullName' để khớp với JSON
    role: 'HocSinh' | 'Admin' | string; // Giới hạn vai trò (hoặc dùng string nếu có nhiều)
    username?: string;
    avatar?: string;
    createdAt?: string;
}
export interface StudentStatistics {
  totalAttempts: number;
  averageScore: number;
  highestScore: number;
}

export interface Student extends User {
    dateCreated: string; 
    statistics: StudentStatistics;
}

export interface StudentResponse {
    success: boolean;
    students: Student[];
    total: number;
}

/**
 * Alias cho người dùng (để giữ khả năng tương thích ngược)
 */
export type HocSinh = User;
export type UserData = User;

/**
 * Cấu trúc cho đối tượng Tokens
 */
export interface AuthTokens {
    access_token: string;
    refresh_token: string;
    token_type: 'Bearer' | string; 
    // Thêm expires_in nếu có để kiểm tra thời hạn token
    expires_in?: number; 
}


// ====================================================================
// 2. CẤU TRÚC REQUEST VÀ RESPONSE (API CONTRACT)
// ====================================================================

/**
 * Request: Đăng ký
 */
export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
}

/**
 * Request: Đăng nhập
 */
export interface LoginRequest {
    email: string;
    password: string;
}

/**
 * Response: Xác thực (Sau khi Login)
 * Cấu trúc JSON mới: Bao gồm success, message, user, và tokens.
 */
export interface AuthResponse {
    success: boolean; 
    message: string; 
    user: User; 
    tokens: AuthTokens; 

}

/**
 * Response: Lấy thông tin người dùng hiện tại (AuthMe)
 * Trả về thông tin người dùng.
 */
export interface AuthMeResponse {
    success: boolean;
    user: User; 
}


// ====================================================================
// 3. CẤU TRÚC HOOK (HOOK STRUCTURES)
// ====================================================================

/**
 * Kiểu trả về của useLogin hook.
 */
export interface UseLoginReturn {
    form: FormInstance<LoginRequest>;
    loading: boolean;
    error: string | null;
    setError: React.Dispatch<React.SetStateAction<string | null>>;
    onFinish: (values: LoginRequest) => Promise<void>;
}