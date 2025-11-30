import { useState, useEffect, useCallback } from 'react';
import type { Chapter, IChapterSummary } from '../types/chapter';
import { contentAPI } from '../api/contentApi';
import { chapterApi } from '../api/chapterApi'; 

interface UseChaptersReturn {
  chapters: Chapter[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}



export const useChapters = (subjectId?: string): UseChaptersReturn => {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChapters = useCallback(async () => {
  if (!subjectId) {
    setChapters([]);
    setLoading(false);
    setError('subjectId is required');
    return;
  }

  try {
    setLoading(true);
    setError(null);
    const data = await contentAPI.listChapters(subjectId);
    if (data.success) {
      setChapters(data.chapters);
    } else {
      setError('Failed to fetch chapters');
      setChapters([]);
    }
  } catch (err) {
    setError(err instanceof Error ? err.message : 'An error occurred');
    setChapters([]);
  } finally {
    setLoading(false);
  }
}, [subjectId]);

useEffect(() => {
  fetchChapters();
}, [fetchChapters]);

  return {
    chapters,
    loading,
    error,
    refetch: fetchChapters
  };
};

// ==========================================================
// 👇 HOOK MỚI: useChapterSummary (ĐÃ SỬA LỖI ANY)
// ==========================================================

interface UseChapterSummaryReturn {
  chapters: IChapterSummary[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useChapterSummary = (): UseChapterSummaryReturn => {
  const [chapters, setChapters] = useState<IChapterSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchChapterSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // response bây giờ đã có kiểu IApiResponse_ChapterSummary
      const response = await chapterApi.listChapterSummary();
      
      // Vì đã khai báo Type ở bước 1, TypeScript sẽ tự hiểu .chapters tồn tại
      // Không cần dùng (response as any) nữa
      if (response && response.chapters) {
         setChapters(response.chapters);
      } else {
         // Xử lý trường hợp dữ liệu trả về rỗng hoặc không đúng cấu trúc
         setChapters([]); 
      }

    } catch (err) {
      // Xử lý lỗi chuẩn TypeScript
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi không xác định');
      }
      setChapters([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChapterSummary();
  }, [fetchChapterSummary]);

  return {
    chapters,
    loading,
    error,
    refetch: fetchChapterSummary
  };
};
