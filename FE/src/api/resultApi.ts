import apiClient from './apiClient';

import { ExamHistoryResponse } from '../types/result';
import { ExamResultDetailResponse } from '../types/resultDetail';

class ResultAPI {
  private endpoint = 'results'; 

  /**
  * Get list of students 
  */
  async getExamResults(): Promise<ExamHistoryResponse> {
    try {
      const response = await apiClient.get<ExamHistoryResponse>(`${this.endpoint}`);
      console.log('✅ Get exam results successful');
      return response.data;
    } catch (error) {
      console.error('❌ Get exam results failed:', error);
      throw error;
    }
  }

    // 2. MÃ MỚI: Thêm hàm để lấy chi tiết kết quả thi
  /**
  * Lấy chi tiết một kết quả bài thi bằng ID của nó
  * @param id - ID của kết quả bài thi (ví dụ: 1)
  */
  async getExamResultDetail(id: number): Promise<ExamResultDetailResponse> {
    try {
      // Xây dựng đường dẫn động dựa trên URL bạn cung cấp
            // ví dụ: "results/1/details/"
      const path = `${this.endpoint}/${id}/details/`;
      
      // Gọi API với kiểu trả về là ExamResultDetailResponse
      const response = await apiClient.get<ExamResultDetailResponse>(path);
      
      console.log(`✅ Get exam result detail for ID ${id} successful`);
      return response.data;
    } catch (error) {
      console.error(`❌ Get exam result detail for ID ${id} failed:`, error);
      throw error;
    }
  }
}

export const resultApi = new ResultAPI();