// src/hooks/useSubject.ts
import { useState, useEffect, useCallback } from 'react';
import { contentAPI } from '../api/contentApi';
import { Subject, } from '../types/subject';
import { subjectApi } from '../api/subjectApi'
import type { ISubjectSummary } from '../types/subject';

export const useSubject = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      setLoading(true);
      setError(null);
      try {
        const response= await contentAPI.listSubjects();
        console.log('API response for listSubjects:', response.subjects);
        // response là { success, subjects, total }
        if (response.success && Array.isArray(response.subjects)) {
          const formattedSubjects: Subject[] = response.subjects.map(mh => ({
            id: mh.id,
            name: mh.name,
            description: mh.description
          }));
          setSubjects(formattedSubjects);
          console.log('✅ Lấy danh sách môn học thành công:', formattedSubjects);
        } else {
          setSubjects([]);
          console.warn('API trả về không có môn học');
        }
      } catch (err: unknown) {
        console.error('❌ Lỗi khi lấy môn học:', err);
        setError('Không thể lấy danh sách môn học');
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  return { subjects, loading, error };
};


interface UseSubjectSummaryReturn {
  subjects: ISubjectSummary[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useSubjectSummary = (): UseSubjectSummaryReturn => {
  // State lưu trữ danh sách môn học theo cấu trúc mới
  const [subjects, setSubjects] = useState<ISubjectSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Sử dụng useCallback để hàm không bị tạo lại mỗi lần render, giúp ổn định dependency
  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Gọi API listSubjectSummary
      const response = await subjectApi.listSubjectSummary();
      
      console.log('📡 API response for listSubjectSummary:', response);

      // Kiểm tra cấu trúc trả về: { success, subjects: [], total }
      if (response && response.subjects) {
        setSubjects(response.subjects);
        console.log(`✅ Đã tải ${response.subjects.length} môn học`);
      } else {
        setSubjects([]);
        console.warn('⚠️ API trả về nhưng không tìm thấy danh sách subjects');
      }

    } catch (err: unknown) {
      // Xử lý lỗi chuẩn
      console.error('❌ Lỗi khi lấy danh sách môn học:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi không xác định khi tải môn học');
      }
      setSubjects([]); // Reset về rỗng nếu lỗi
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  return { 
    subjects, 
    loading, 
    error, 
    refetch: fetchSubjects 
  };
};