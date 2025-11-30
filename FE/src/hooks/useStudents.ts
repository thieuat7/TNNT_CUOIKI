// src/hooks/useStudents.ts
import { useState, useEffect } from 'react';
import { userApi } from '../api/userApi'; 
import { Student } from '../types/user'; 

/**
 * Custom hook để lấy danh sách tất cả học sinh.
 */
export const useStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Gọi API
        const response = await userApi.listStudents();

        // response là { success, students, total }
        if (response.success && Array.isArray(response.students)) {
          setStudents(response.students);
          console.log('✅ Lấy danh sách học sinh thành công:', response.students);
        } else {
          setStudents([]);
          console.warn('API trả về không có học sinh hoặc success: false');
        }
      } catch (err: unknown) {
        console.error('❌ Lỗi khi lấy học sinh:', err);
        setError('Không thể lấy danh sách học sinh');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
    
  }, []);

  return { students, loading, error };
};