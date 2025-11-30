// frontend/src/api/lessonApi.ts
import apiClient from './apiClient';

import type { 
    IApiResponse_LessonSummary,
} from '../types/lesson'; 

// ============================================
// CONTENT API CLASS
// ============================================

class LessonAPI {

  // ============================================
  // LESSON SUMMARY
  // ============================================

  async listLesonSummary(): Promise<IApiResponse_LessonSummary> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<IApiResponse_LessonSummary>('lessons/summary/');
      console.log('API response for listLesonSummary:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching lessons summary:', error);
      throw error;
    }
  }
}
export const lessonApi = new LessonAPI();

 