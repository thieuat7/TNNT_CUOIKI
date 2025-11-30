// src/hooks/useQuestions.ts
import { useState, useEffect } from 'react';
import { questionApi } from '../api/questionApi'; 
import { Question } from '../types/question'; 

/**
 * Custom hook để lấy danh sách tất cả câu hỏi.
 */
export const useQuestions = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Gọi API
        const response = await questionApi.listQuestions();
        
        // response là { success, questions, total }
        if (response.success && Array.isArray(response.questions)) {
          setQuestions(response.questions);
          console.log('✅ Lấy danh sách câu hỏi thành công:', response.questions);
        } else {
          setQuestions([]);
          console.warn('API trả về không có câu hỏi hoặc success: false');
        }
      } catch (err: unknown) {
        console.error('❌ Lỗi khi lấy câu hỏi:', err);
        setError('Không thể lấy danh sách câu hỏi');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions(); 
    
  }, []);

  return { questions, loading, error };
};