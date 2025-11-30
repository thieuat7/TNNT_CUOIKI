/**
 * Interface định nghĩa cấu trúc của 1 Chương sử dụng cho trang admin
 */
export interface IChapterSummary {
  id: string;
  name: string;
  subjectID: string;
  subjectName: string;
  lessonCount: number;
}

/**
 * Interface định nghĩa cấu trúc của toàn bộ API response
 */
export interface IApiResponse_ChapterSummary {
  success: boolean;
  chapters: IChapterSummary[]; // Đây là một mảng các IChapterSummary
  total: number;
}

/**
 * Chapter
 */
export interface Chapter {
  id: string;
  name: string;
  subjectId: string;
}