
import { useState, useCallback } from 'react';
import { examAPI } from '../api/examApi';
import { 
    SubmitExamRequest, 
    SubmitExamResponse, 
    ExamResultDetail 
} from '../types/exam';

export const useSubmitExam = () => {
    // 1. Trạng thái (State)
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<ExamResultDetail | null>(null);

    // 2. Hàm xử lý (Action)
    const submitExam = useCallback(async (examId: number, data: SubmitExamRequest) => {
        // Reset trạng thái trước khi gọi API
        setIsSubmitting(true);
        setError(null);
        setResult(null);

        try {
            // Gọi API
            console.log('🚀 Submitting exam:', examId, data);
            const response: SubmitExamResponse = await examAPI.submitExam(examId, data);

            if (response.success && response.result) {
                // Thành công: Lưu kết quả
                setResult(response.result);
                return response.result; // Trả về kết quả để component có thể dùng ngay
            } else {
                // Lỗi từ API (ví dụ: success: false)
                const errorMessage = response.errors?.[0] || 'Lỗi nộp bài không xác định';
                setError(errorMessage);
                throw new Error(errorMessage);
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Đã có lỗi xảy ra.';
            setError(message);
            throw err; 
        } finally {
            setIsSubmitting(false);
        }
    }, []); 

    return {
        submitExam,   
        isSubmitting, 
        error,        
        result        
    };
};