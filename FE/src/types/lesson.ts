/**
 * Interface định nghĩa cấu trúc của 1 bài học sử dụng cho trang admin
 */
export interface ILessonSummary {
  id: string;
  name: string;
  chapterId: string;
  chapterName: string;
  skillCount: number;
}

/**
 * Interface định nghĩa cấu trúc của toàn bộ API response
 */
export interface IApiResponse_LessonSummary {
  success: boolean;
  lessons: ILessonSummary[]; // Đây là một mảng các ILessonSummary
  total: number;
}


/**
 * Lesson
 */
export interface Lesson {
  id: string;
  name: string;
  chapterId: string; 
}
