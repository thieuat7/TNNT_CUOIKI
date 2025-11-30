import type { Dayjs } from 'dayjs';

/**
 * Định nghĩa cấu trúc dữ liệu cho bộ lọc được sử dụng
 */
export interface FilterValues {
  subject?: string;
  difficulty?: string;
  dateRange?: [Dayjs, Dayjs];
}