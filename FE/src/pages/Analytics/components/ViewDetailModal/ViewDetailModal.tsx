import React from 'react';
import {
    Modal,
    Spin,
    Empty,
    Button,
    Progress,
    Row,
    Col,
    Descriptions,
    Tag,
    Radio,
    Card,
    Typography,
    Alert
} from 'antd';
import {
    CheckCircleOutlined,
    CloseCircleOutlined,
    ClockCircleOutlined,
    CalendarOutlined,
    FileDoneOutlined,
    ReadOutlined
} from '@ant-design/icons';

// Import CSS Module
import styles from './ViewDetailModal.module.css';

import {
    ExamResultDetail,
    QuestionDetail,
    Choice
} from '@app-types/resultDetail';

const { Text } = Typography;

interface ViewDetailModalProps {
    visible: boolean;
    loading: boolean;
    detail: ExamResultDetail | null;
    error: string | null;
    onClose: () => void;
    getScoreColor: (score: number) => string;
}

const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
};

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const ViewDetailModal: React.FC<ViewDetailModalProps> = ({
    visible,
    loading,
    detail,
    error,
    onClose,
    getScoreColor,
}) => {

    const renderContent = () => {
        if (loading) {
            return (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                    <Spin size="large" tip="Đang tải chi tiết..." />
                </div>
            );
        }

        if (error) {
            return (
                <Alert
                    message="Không thể tải chi tiết"
                    description={error}
                    type="error"
                    showIcon
                    style={{ margin: 20 }}
                />
            );
        }

        if (!detail) {
            return (
                <Empty description="Không tìm thấy dữ liệu chi tiết" style={{ marginTop: 50 }} />
            );
        }

        return (
            <div>
                {/* PHẦN 1: TÓM TẮT KẾT QUẢ (Có background xám nhạt bao quanh) */}
                <div className={styles.statsSection}>
                    <Row gutter={[24, 24]} align="middle">
                        <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
                            <Progress
                                type="circle"
                                percent={detail.percentage}
                                width={100}
                                format={() => (
                                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                                        <span style={{ color: getScoreColor(detail.score), fontSize: '28px', fontWeight: 'bold' }}>
                                            {detail.score}
                                        </span>
                                        <span style={{ fontSize: '12px', color: '#94a3b8', marginTop: 4 }}>Điểm</span>
                                    </div>
                                )}
                                strokeColor={getScoreColor(detail.score)}
                                strokeWidth={8}
                            />
                        </Col>

                        <Col xs={24} sm={18}>
                            <Descriptions column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }} size="small">
                                <Descriptions.Item label={<><ReadOutlined /> Môn thi</>}>
                                    <Text strong>{detail.exam.subject}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label={<><FileDoneOutlined /> Kết quả</>}>
                                    <Tag color={detail.percentage >= 50 ? 'success' : 'error'}>
                                        {detail.correctCount} / {detail.totalQuestions} câu đúng
                                    </Tag>
                                </Descriptions.Item>
                                <Descriptions.Item label={<><ClockCircleOutlined /> Thời gian làm</>}>
                                    {formatTime(detail.timeTaken)}
                                </Descriptions.Item>
                                <Descriptions.Item label={<><CalendarOutlined /> Ngày thi</>}>
                                    {formatDate(detail.dateTaken)}
                                </Descriptions.Item>
                            </Descriptions>
                        </Col>
                    </Row>
                </div>

                <div className={styles.sectionTitle}>
                    Chi tiết câu trả lời
                </div>

                {/* PHẦN 2: DANH SÁCH CÂU HỎI */}
                <div className={styles.questionList}>
                    {detail.questions.map((q: QuestionDetail, index: number) => (
                        <Card
                            key={q.question.id}
                            type="inner"
                            className={styles.questionCard}
                            title={
                                <>
                                    <Tag className={styles.questionIndex} color={q.isCorrect ? 'green' : 'red'}>
                                        Câu {index + 1}
                                    </Tag>
                                    <span dangerouslySetInnerHTML={{ __html: q.question.content }} />
                                </>
                            }
                        >
                            <Radio.Group
                                value={q.userAnswer.id}
                                disabled
                                style={{ width: '100%' }}
                            >
                                <Row gutter={[8, 12]}>
                                    {q.allChoices.map((choice: Choice) => (
                                        <Col span={24} key={choice.id}>
                                            <Radio value={choice.id}>
                                                {choice.content}

                                                {/* Logic hiển thị Tag Đáp án */}
                                                {choice.isCorrect && (
                                                    <Tag color="#d1fae5" className={styles.resultTag} style={{ color: '#059669', marginLeft: 8 }} icon={<CheckCircleOutlined />}>
                                                        Đáp án đúng
                                                    </Tag>
                                                )}

                                                {!choice.isCorrect && choice.id === q.userAnswer.id && (
                                                    <Tag color="#fee2e2" className={styles.resultTag} style={{ color: '#ef4444', marginLeft: 8 }} icon={<CloseCircleOutlined />}>
                                                        Bạn chọn sai
                                                    </Tag>
                                                )}
                                            </Radio>
                                        </Col>
                                    ))}
                                </Row>
                            </Radio.Group>
                        </Card>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <Modal
            title={`Kết quả: ${loading ? "Đang tải..." : (detail?.exam.name || "Chi tiết bài thi")}`}
            open={visible} // Antd v5 dùng 'open', v4 dùng 'visible'
            onCancel={onClose}
            width={900}
            centered
            className={styles.detailModal}
            footer={[
                <Button key="close" type="primary" onClick={onClose} className={styles.closeButton}>
                    Đóng
                </Button>,
            ]}
        >
            {renderContent()}
        </Modal>
    );
};

export default ViewDetailModal;