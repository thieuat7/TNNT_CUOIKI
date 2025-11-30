/**
 * Subject
 */
export interface Subject {
  id: string;
  name: string;
  description?: string;
}

/**
 * Interface định nghĩa cấu trúc của 1 Môn học sử dụng cho trang admin
 */
export interface ISubjectSummary {
  id: string;
  name: string;
  description: string;
  chapterCount: number;
  lessonCount: number;
}

/**
 * Interface định nghĩa cấu trúc của toàn bộ API response
 */
export interface IApiResponse_SubjectSummary {
  success: boolean;
  subjects: ISubjectSummary[]; // Đây là một mảng các ISubjectSummary
  total: number;
}