import { Difficulty } from './question';

/**
 * Tham số lọc đề thi
 */
export interface ExamFilterParams {
  searchText?: string;
  ID_MonHoc?: string;
  difficulty?: Difficulty;
  sortBy?: 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc' | 'time-asc' | 'time-desc' | 'questions-asc' | 'questions-desc';
}

/**
 * Tham số lọc lịch sử
 */
export interface HistoryFilterParams {
  ID_HocSinh?: number;
  ID_De?: number;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'date-desc' | 'date-asc' | 'score-desc' | 'score-asc';
}

/**
 * Generic API response
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * API Error
 */
export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  timestamp?: string;
}
