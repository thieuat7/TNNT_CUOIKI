// 💡 CẬP NHẬT: Import apiClient thay vì axios
import apiClient from './apiClient'; 

import type { 
  ExamResponse,
  CreateExamRequest, 
  CreateExamResponse,
  ExamQuestion,
  SubmitExamRequest,
  SubmitExamResponse,
  ExamFullResponse,
} from '../types/exam';

// ============================================
// INTERFACES
// ============================================

export interface ExamResult {
  id: number;
  userId: number;
  userName: string;
  examId: number;
  score: number;
  timeSpent: number;
  date: string;
}

// ============================================
// EXAM API CLASS
// ============================================

class ExamAPI {
  private endpoint = 'exams';

  /**
   * Lấy danh sách tất cả đề thi
   */
  async listExams(): Promise<ExamResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      const response = await apiClient.get<ExamResponse>(`${this.endpoint}/`);
      console.log('✅ Fetched exams:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exams:', error);
      throw error;
    }
  }

  /**
   * Tạo đề thi mới
   */
  async createExam(data: CreateExamRequest): Promise<CreateExamResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      const response = await apiClient.post<CreateExamResponse>(`${this.endpoint}/create/`, data);
      console.log('✅ Exam created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error creating exam:', error);
      throw error;
    }
  }

  /**
   * Lấy thông tin chi tiết một đề thi để thi
   */
  async getExam(examId: number): Promise<ExamFullResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      const response = await apiClient.get<ExamFullResponse>(`${this.endpoint}/${examId}/`);
      console.log(`✅ Fetched exam ${examId}:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching exam ${examId}:`, error);
      throw error;
    }
  }

  /**
   * Xóa đề thi
   */
  async deleteExam(examId: number): Promise<void> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      await apiClient.delete(`${this.endpoint}/${examId}/delete/`);
      console.log(`✅ Exam ${examId} deleted`);
    } catch (error) {
      console.error(`❌ Error deleting exam ${examId}:`, error);
      throw error;
    }
  }

  /**
   * Lấy danh sách câu hỏi của đề thi
   */
  async getExamQuestions(examId: number): Promise<ExamQuestion[]> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      const response = await apiClient.get<ExamQuestion[]>(`${this.endpoint}/${examId}/questions/`);
      console.log(`✅ Fetched questions for exam ${examId}`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error(`❌ Error fetching exam questions for ${examId}:`, error);
      throw error;
    }
  }

  /**
   * Nộp bài thi
   */
  async submitExam(examId: number, data: SubmitExamRequest): Promise<SubmitExamResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      const response = await apiClient.post<SubmitExamResponse>(
        `${this.endpoint}/${examId}/submit/`,
        data
      );
      console.log(`✅ Exam ${examId} submitted successfully`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error submitting exam ${examId}:`, error);
      throw error;
    }
  }
  /**
   * Lấy danh sách kết quả thi của đề thi
   */
  async getExamResults(examId: number): Promise<ExamResult[]> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và this.endpoint
      const response = await apiClient.get<ExamResult[]>(
        `${this.endpoint}/${examId}/results/`
      );
      console.log(`✅ Fetched results for exam ${examId}`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error(`❌ Error fetching exam results for ${examId}:`, error);
      throw error;
    }
  }
}

export const examAPI = new ExamAPI();


export const getExams = () => examAPI.listExams();
export const getExamById = (id: number) => examAPI.getExam(id);
export const createExam = (data: CreateExamRequest) => examAPI.createExam(data);