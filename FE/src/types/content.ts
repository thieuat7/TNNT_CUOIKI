// src/types/content.ts

// Import core types (Subject, Chapter, Lesson) assumed to be in English now
import type { Subject } from './subject';
import type { Chapter } from './chapter';
import type { Lesson } from './lesson';

/**
 * Response khi lấy danh sách môn học
 */
export interface SubjectListResponse {
  success: boolean;
  subjects: Subject[];
  total: number;
}

export interface ChapterListResponse {
  success: boolean;
  chapters: Chapter[];
  total: number;
}

export interface LessonListResponse {
  success: boolean;
  lessons: Lesson[];
  total: number;
}
/**
 * Cấu trúc phân cấp khóa học
 */
export interface CourseHierarchy {
  subjects: Subject[];
  chapters: Array<{
    chapter: Chapter;
    lessons: Lesson[];
  }>;
}

/**
 * Request tạo môn học
 */
export interface SubjectCreateRequest {
  name: string;
  description?: string;
}

/**
 * Request tạo chương
 */
export interface ChapterCreateRequest {
  subjectId: string;
  name: string;
  description?: string;
  order?: number;
}

/**
 * Request tạo bài học
 */
export interface LessonCreateRequest {
  chapterId: string;
  name: string;
  content?: string;
  order?: number;
}

/**
 * Request tạo kỹ năng
 */
