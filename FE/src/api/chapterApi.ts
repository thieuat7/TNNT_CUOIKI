// frontend/src/api/lessonApi.ts
import apiClient from './apiClient';

import type { 
    IApiResponse_ChapterSummary,
} from '../types/chapter'; 

// ============================================
// CONTENT API CLASS
// ============================================

class ChapterAPI {

  // ============================================
  // SUBJECTS (MonHoc)
  // ============================================

  async listChapterSummary(): Promise<IApiResponse_ChapterSummary> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<IApiResponse_ChapterSummary>('chapters/summary/');
      console.log('API response for listChapterSummary:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching chapters summary:', error);
      throw error;
    }
  }
}
export const chapterApi = new ChapterAPI();

 