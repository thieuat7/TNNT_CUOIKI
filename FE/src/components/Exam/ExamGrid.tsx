import React from 'react';
// 💡 CẬP NHẬT: Xóa 'Card', 'Space', 'Tag', 'Typography' và các icons không cần thiết
import { Row, Col, Button, Spin, Alert, Empty } from 'antd';
// 💡 CẬP NHẬT: Import component ExamCard vừa sửa
import ExamCard from './ExamCard';
import { Exam } from '../../types/exam';
import styles from './ExamGrid.module.css';

// 💡 CẬP NHẬT: Xóa 'Title', 'Text' vì không dùng nữa
// const { Title, Text } = Typography; 

interface ExamGridProps {
    loading: boolean;
    error: string | null;
    exams: Exam[];
    onStartExam: (examId: number) => void;
    onRetry?: () => void;
}

const ExamGrid: React.FC<ExamGridProps> = ({ loading, error, exams, onStartExam, onRetry }) => {
    
    // 💡 CẬP NHẬT: Xóa hàm getDifficultyColor (vẫn giữ nguyên)
    
    // ... (phần code cho loading, error, empty không thay đổi)
    // ...
    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Spin size="large" tip="Đang tải danh sách đề thi..." />
            </div>
        );
    }

    if (error) {
        return (
            <Alert
                message="Lỗi tải dữ liệu"
                description={error}
                type="error"
                showIcon
                action={
                    onRetry && (
                        <Button onClick={onRetry} type="primary">
                            Thử lại
                        </Button>
                    )
                }
                style={{ marginTop: 24 }}
            />
        );
    }

    if (!Array.isArray(exams) || exams.length === 0) {
        return (
            <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Không tìm thấy đề thi nào"
                style={{ padding: '60px 0' }}
            >
                {onRetry && (
                    <Button type="primary" onClick={onRetry}>
                        Tải lại
                    </Button>
                )}
            </Empty>
        );
    }

    return (
        <div className={styles.gridContainer}>
            <Row gutter={[24, 24]}>
                {exams.map((exam) => {
                    if (!exam || !exam.id) return null;

                    return (
                        <Col xs={24} sm={12} md={8} lg={6} xl={24/5} xxl={24/5} key={exam.id}>
                            {/* 💡 CẬP NHẬT: Toàn bộ code <Card> được thay bằng <ExamCard> */}
                            <ExamCard 
                                exam={exam} 
                                onStartExam={onStartExam} 
                            />
                        </Col>
                    );
                })}
            </Row>
        </div>
    );
};

export default ExamGrid;