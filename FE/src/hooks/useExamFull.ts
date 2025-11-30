// src/hooks/useExamFull.ts

import { useState, useEffect } from 'react';
import { examAPI } from '../api/examApi';
import { ExamFull } from '../types/exam'; 

export const useExamFull = (id: number | null | undefined) => {
  // 💡 State chỉ là 'exam', không phải 'exams'
  const [exam, setExam] = useState<ExamFull | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Chỉ chạy nếu ID là một số hợp lệ
    if (!id || id <= 0) {
      setLoading(false);
      setError('ID đề thi không hợp lệ.');
      return;
    }

    const fetchExam = async () => {
      setLoading(true);
      setError(null);
      try {
        // Giả định getExam trả về Promise<ExamFull>
        const response = await examAPI.getExam(id); 
        if (response.success && response.exam) {
          const examData = response.exam;
          setExam(examData);
          console.log(`✅ Lấy chi tiết đề thi ${id} thành công:`, examData);
        }
      } catch (err: unknown) {
        console.error(`❌ Lỗi khi lấy chi tiết đề thi ${id}:`, err);
        setError('Không thể lấy chi tiết đề thi');
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
  }, [id]); // Sẽ chạy lại nếu id thay đổi

  return { exam, loading, error };
};