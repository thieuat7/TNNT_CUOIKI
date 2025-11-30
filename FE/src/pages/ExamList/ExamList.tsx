// src/pages/ExamList/ExamList.tsx
import React, { useState, useEffect } from 'react';
import { Typography } from 'antd';
// 🚫 Không cần 'useNavigate' ở đây nữa
// import { useNavigate } from 'react-router-dom';

import { useExam } from '@hooks/useExam';

import { Exam } from '../../types/exam'; 

import ExamFilter from '../../components/Exam/ExamFilter';
import ExamGrid from '../../components/Exam/ExamGrid';
import styles from './ExamList.module.css';

const { Title, Text } = Typography;

const ExamList: React.FC = () => {
    // 🚫 Không cần dòng này
    // const navigate = useNavigate();
    
    // ✨ Lấy hàm 'handleStartExam' trực tiếp từ hook
    const { exams, loading, error, handleStartExam } = useExam();

    // 💡 CẬP NHẬT: Dùng Type 'Exam'
    const [filteredExams, setFilteredExams] = useState<Exam[]>([]);
    const [searchText, setSearchText] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('default');
    
    useEffect(() => {
        try {
            if (!Array.isArray(exams) || exams.length === 0) {
                setFilteredExams([]);
                return;
            }

            let result = [...exams]; // 'exams' giờ đến từ hook

            // Filter by search text (dùng 'name' thay vì 'tende')
            if (searchText && searchText.trim()) {
                result = result.filter(exam => {
                    if (!exam || !exam.name) return false;
                    return exam.name.toLowerCase().includes(searchText.toLowerCase());
                });
            }

            // Sort (dùng 'name', 'timeLimit', 'totalQuestions')
            switch (sortBy) {
                case 'name-asc':
                    result.sort((a, b) => (a?.name || '').localeCompare(b?.name || ''));
                    break;
                case 'name-desc':
                    result.sort((a, b) => (b?.name || '').localeCompare(a?.name || ''));
                    break;
                case 'time-asc':
                    result.sort((a, b) => (a?.timeLimit || 0) - (b?.timeLimit || 0));
                    break;
                case 'time-desc':
                    result.sort((a, b) => (b?.timeLimit || 0) - (a?.timeLimit || 0));
                    break;
                case 'questions-asc':
                    // Đơn giản hơn nhiều, không cần 'getTotalQuestions'
                    result.sort((a, b) => (a?.totalQuestions || 0) - (b?.totalQuestions || 0));
                    break;
                case 'questions-desc':
                    result.sort((a, b) => (b?.totalQuestions || 0) - (a?.totalQuestions || 0));
                    break;
                default:
                    break;
            }

            setFilteredExams(result);
        } catch (err) {
            console.error('Error filtering exams:', err);
            setFilteredExams(exams); // Trả về danh sách gốc nếu lọc lỗi
        }
    }, [exams, searchText, sortBy]); // 'exams' từ hook là dependency

    // 🚫 Xóa toàn bộ hàm handleStartExam (đã chuyển vào hook)
    /*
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
    */
    
    const handleRetry = () => {
        window.location.reload();
    };

    return (
        <div className={styles.examListContainer}>
            {/* Header Section (Không đổi) */}
            <div className={styles.headerSection}>
                <div className={styles.headerContent}>
                    <Title level={2} className={styles.pageTitle}>
                        Danh sách Đề thi
                    </Title>
                    <Text className={styles.pageDescription}>
                        Khám phá và tham gia các bài thi để nâng cao kiến thức của bạn
                    </Text>
                </div>
            </div>

            {/* Filter Component (Không đổi) */}
            <ExamFilter
                searchText={searchText}
                sortBy={sortBy}
                onSearchChange={setSearchText}
                onSortChange={setSortBy}
                loading={loading}
            />

            {/* Results Info (Không đổi) */}
            {!loading && !error && (
                <div className={styles.resultsInfo}>
                    <Text className={styles.resultsText}>
                        Tìm thấy <strong>{Array.isArray(filteredExams) ? filteredExams.length : 0}</strong> đề thi
                    </Text>
                </div>
            )}

            {/* Grid Component (Cập nhật 'onRetry') */}
            <ExamGrid
                loading={loading}
                error={error}
                exams={Array.isArray(filteredExams) ? filteredExams : []}
                onStartExam={handleStartExam} 
                onRetry={handleRetry} 
            />
        </div>
    );
};

export default ExamList;