import { useState, useEffect, useCallback } from 'react';
import type { LessonListResponse } from '@app-types/content'; 
import { contentAPI } from '@api/contentApi';

import { lessonApi } from '@api/lessonApi'; 
import type { ILessonSummary, Lesson } from '@app-types/lesson'; 

interface UseLessonsReturn {
  lessons: Lesson[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useLessons = (chapterIds: string[]): UseLessonsReturn => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Ổn định mảng chapterIds để dùng trong useCallback dependency
  // Ngăn chặn việc fetch lại API trong mỗi lần render không cần thiết
  const stableChapterIds = JSON.stringify(chapterIds);

  const fetchLessons = useCallback(async () => {
    // Chuyển chuỗi JSON về lại mảng để gọi API
    const ids: string[] = JSON.parse(stableChapterIds);

    // Nếu không có ID chương, reset state và dừng lại
    if (!ids || ids.length === 0) {
      setLessons([]);
      setLoading(false);
      // Đặt lỗi này để component biết tại sao không có dữ liệu
      setError('chapterIds are required'); 
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // 1. Gọi chính xác hàm API bạn đã cung cấp
      // Hàm này sẽ trả về kiểu LessonListResponse
      const data: LessonListResponse = await contentAPI.listLessons(ids); 

      // 2. Xử lý response dựa trên cấu trúc của LessonListResponse
      // (Giả định nó giống với ChapterListResponse: có 'success' và 'lessons')
      if (data.success) {
        setLessons(data.lessons || []); // Thêm || [] để phòng trường hợp data.lessons là null/undefined
      } else {
        setError('Failed to fetch lessons');
        setLessons([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLessons([]);
    } finally {
      setLoading(false);
    }
  }, [stableChapterIds]); 

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  return {
    lessons,
    loading,
    error,
    refetch: fetchLessons
  };
};

// Interface định nghĩa giá trị trả về của Hook
interface UseLessonSummaryReturn {
  lessons: ILessonSummary[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useLessonSummary = (): UseLessonSummaryReturn => {
  // 1. Khởi tạo state
  const [lessons, setLessons] = useState<ILessonSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true); // Mặc định loading = true khi mới vào
  const [error, setError] = useState<string | null>(null);

  // 2. Hàm gọi API (dùng useCallback để tránh tạo lại hàm không cần thiết)
  const fetchLessons = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Gọi method từ class lessonApi (lưu ý đúng tên hàm bạn cung cấp là listLesonSummary)
      const response = await lessonApi.listLesonSummary();
      
      console.log('📡 Hook received lessons:', response);

      // Kiểm tra dữ liệu trả về
      if (response && response.success && Array.isArray(response.lessons)) {
        setLessons(response.lessons);
        console.log(`✅ Đã tải ${response.lessons.length} bài học`);
      } else {
        // Trường hợp success = false hoặc không có mảng lessons
        setLessons([]);
        console.warn('⚠️ API trả về thành công nhưng không có dữ liệu lessons hợp lệ');
      }

    } catch (err: unknown) {
      console.error('❌ Lỗi khi tải danh sách bài học:', err);
      
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi không xác định khi tải bài học');
      }
      setLessons([]); // Reset data nếu lỗi
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. Gọi API khi component mount
  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  // 4. Trả về dữ liệu và hàm refetch
  return {
    lessons,
    loading,
    error,
    refetch: fetchLessons
  };
};