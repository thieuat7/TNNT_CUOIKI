// frontend/src/api/subjectApi.ts
import apiClient from './apiClient';

import type { 
    IApiResponse_SubjectSummary,
} from '../types/subject'; 

// ============================================
// CONTENT API CLASS  
// ============================================

class SubjectAPI {


  async listSubjectSummary(): Promise<IApiResponse_SubjectSummary> {
    try {
      // 💡 CẬN NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<IApiResponse_SubjectSummary>('subjects/summary/');
      console.log('API response for listSubjectSummary:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching subjects summary:', error);
      throw error;
    }
  }
}
export const subjectApi = new SubjectAPI();

 