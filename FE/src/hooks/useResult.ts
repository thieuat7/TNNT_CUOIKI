import { useState, useEffect } from 'react';
import { resultApi } from '../api/resultApi';
import { ExamResult, ExamHistoryResponse } from '../types/result';

export const useResult = () => {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const response: ExamHistoryResponse = await resultApi.getExamResults();
        console.log('API response for getExamResults:', response);

        if (response.success && Array.isArray(response.results)) {
          setResults(response.results);
          console.log('✅ Lấy danh sách kết quả thành công:', response.results);
        } else {
          setResults([]);
          console.warn('API trả về không có kết quả hoặc không thành công');
        }
      } catch (err: unknown) {
        console.error('❌ Lỗi khi lấy kết quả:', err);
        let errorMessage = 'Không thể lấy danh sách kết quả';
        if (err instanceof Error) {
          errorMessage = err.message;
        }
        setError(errorMessage);
        setResults([]); 
      } finally {
        setLoading(false);
      }
    };

    fetchResults();

  }, []);

  return { results, loading, error };
};