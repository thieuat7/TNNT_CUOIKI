// src/hooks/useExam.ts
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import useNavigate
import { examAPI } from '../api/examApi';
import { Exam } from '../types/exam';

export const useExam = () => {
    const navigate = useNavigate(); // 2. Khởi tạo hook
    const [exams, setExams] = useState<Exam[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchExams = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await examAPI.listExams();
                // response là { success, exams, total }

                if (response.success && Array.isArray(response.exams)) {
                    // 💡 CẬP NHẬT: Thêm 'timeLimit' vào mapping
                    const formattedExams: Exam[] = response.exams.map(mh => ({
                        id: mh.id,
                        name: mh.name,
                        subject: mh.subject,
                        dateCreated: mh.dateCreated,
                        totalQuestions: mh.totalQuestions,
                        timeLimit: mh.timeLimit,
                    }));

                    setExams(formattedExams);
                    // 💡 CẬP NHẬT: Log
                    console.log('✅ Lấy danh sách đề thi thành công:', formattedExams);
                } else {
                    setExams([]);
                    // 💡 CẬP NHẬT: Log
                    console.warn('API trả về không có đề thi');
                }
            } catch (err: unknown) {
                // 💡 CẬP NHẬT: Log
                console.error('❌ Lỗi khi lấy đề thi:', err);
                setError('Không thể lấy danh sách đề thi');
            } finally {
                setLoading(false);
            }
        };

        fetchExams();
    }, []);

    // 3. Định nghĩa hàm logic dùng chung
    const handleStartExam = (examId: number) => {
        try {
            if (typeof examId === 'number' && examId > 0) {
                navigate(`/exams/${examId}`);
            } else {
                console.error('Invalid exam ID:', examId);
            }
        } catch (err) {
            console.error('Error navigating to exam:', err);
        }
    };

    // 4. Trả về hàm này cùng với các trạng thái
    return { 
        exams, 
        loading, 
        error, 
        handleStartExam // <-- Thêm vào đây
    };
};