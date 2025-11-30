import apiClient from './apiClient'; 

import type { 
    QuestionFormResponse,
    QuestionListResponse,
    QuestionSubmitData
} from '../types/question';

// ============================================
// CONTENT API CLASS
// ============================================

class QuestionAPI {
    // 💡 CẬP NHẬT: Đổi baseURL thành endpoint
    // apiClient đã có /api/, nên chúng ta chỉ cần phần còn lại
    private endpoint = 'questions/';

    /**
    * Lấy danh sách tất cả câu hỏi từ backend
    * (Yêu cầu quyền Admin)
    */
    async listQuestions(): Promise<QuestionListResponse> {
        try {
            // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
            const response = await apiClient.get<QuestionListResponse>(this.endpoint);
            
            console.log('API response for listQuestions:', response.data);
            
            return response.data; 
            
        } catch (error) {
            console.error('❌ Error fetching questions:', error);
            throw error;
        }
    }

    /**
     * Tạo mới một câu hỏi
     */
    async createQuestion(data: QuestionSubmitData): Promise<QuestionFormResponse> {
        try {
            // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
            const response = await apiClient.post<QuestionFormResponse>(`${this.endpoint}create/`, data);
            console.log('✅ Question created:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ Error creating question:', error);
            throw error;
        }
    }
}

export const questionApi = new QuestionAPI();