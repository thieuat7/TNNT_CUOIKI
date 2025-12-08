import React from 'react';
import {
    Card, Radio, Button, Typography, Space, Progress, Modal, Tag,
    Row, Col, Divider, Alert, Spin, Empty, Tooltip
} from 'antd';
import {
    ClockCircleOutlined, CheckCircleOutlined, WarningOutlined,
    LeftOutlined, RightOutlined, BookOutlined, FireOutlined
} from '@ant-design/icons';
import styles from './ExamDetail.module.css';
import { useExamLogic } from '../../hooks/useExamLogic'; // Import hook vừa tạo

const { Title, Text, Paragraph } = Typography;

const ExamDetail: React.FC = () => {
    // Gọi Hook để lấy toàn bộ logic
    const {
        exam, loading, error,
        currentQuestion, currentQ, totalQuestions,
        answers, answeredCount,
        timeLeft, formatTime, getTimeColor,
        showHint, setShowHint,
        handleAnswerChange,
        nextQuestion, prevQuestion, goToQuestion,
        handleSubmit, confirmSubmit,
        isSubmitting, isSubmitModalVisible, setIsSubmitModalVisible, isTimeUpModalVisible
    } = useExamLogic();

    // --- Render Loading/Error/Empty ---
    if (loading) return <div className={styles.loadingContainer}><Spin size="large" tip="Đang tải đề thi..." /></div>;
    if (error) return <div className={styles.loadingContainer}><Alert message="Lỗi tải đề thi" description={error} type="error" showIcon /></div>;
    if (!exam || !currentQ) return <div className={styles.loadingContainer}><Empty description="Không tìm thấy đề thi." /></div>;

    const progress = Number(((answeredCount / totalQuestions) * 100).toFixed(1));

    return (
        <div className={styles.examContainer}>
            {/* ====== HEADER STICKY ====== */}
            <div className={styles.examHeaderSticky}>
                <div className={styles.headerContentWrapper}>
                    <Space size="middle" align="center" className={styles.headerInfo}>
                        <BookOutlined className={styles.headerIcon} />
                        <div>
                            <Title level={4} className={styles.examTitle}>{exam.name}</Title>
                            <Text type="secondary">{exam.subject}</Text>
                        </div>
                    </Space>

                    <Space size="large" align="center">
                        <Tooltip title="Thời gian còn lại">
                            <div className={styles.timerBox}>
                                <ClockCircleOutlined />
                                <Text strong style={{ fontSize: 22, color: getTimeColor() }}>
                                    {formatTime(timeLeft !== null ? timeLeft : exam.timeLimit * 60)}
                                </Text>
                            </div>
                        </Tooltip>
                        
                        <Button
                            type="primary" danger size="large"
                            onClick={handleSubmit}
                            disabled={timeLeft === 0 || isSubmitting}
                            loading={isSubmitting}
                            className={styles.submitButton}
                        >
                            Nộp bài
                        </Button>
                    </Space>
                </div>
            </div>

            {/* ====== MAIN CONTENT ====== */}
            <div className={styles.mainContentArea}>
                {showHint && (
                    <Alert
                        message="💡 Mẹo làm bài nhanh"
                        description={
                            <ul style={{ margin: 0, paddingLeft: 20 }}>
                                <li>Sử dụng phím mũi tên <strong>← →</strong> để chuyển câu hỏi</li>
                                <li>Nhấn phím số <strong>1, 2, 3, 4</strong> để chọn đáp án nhanh</li>
                                <li>Câu hỏi đã trả lời sẽ được đánh dấu màu xanh</li>
                            </ul>
                        }
                        type="info" closable onClose={() => setShowHint(false)}
                        style={{ marginBottom: 16 }}
                    />
                )}

                <Row gutter={[24, 24]}>
                    {/* CỘT TRÁI: CÂU HỎI */}
                    <Col xs={24} lg={16}>
                        <Card className={styles.questionCard}>
                            <div className={styles.questionHeader}>
                                <Space>
                                    <Tag color="blue" className={styles.questionNumber}>
                                        Câu {currentQuestion + 1}/{totalQuestions}
                                    </Tag>
                                    {answers[currentQ.id] && (
                                        <Tag color="success" icon={<CheckCircleOutlined />}>Đã trả lời</Tag>
                                    )}
                                </Space>
                            </div>

                            <Paragraph className={styles.questionContent}>{currentQ.content}</Paragraph>

                            <Radio.Group
                                value={answers[currentQ.id]}
                                onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                                className={styles.optionsGroup}
                            >
                                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                                    {currentQ.choices.map((choice, index) => (
                                        <div
                                            key={choice.id}
                                            className={`${styles.optionWrapper} ${answers[currentQ.id] === choice.id ? styles.selectedOption : ''}`}
                                        >
                                            <Radio value={choice.id} className={styles.optionItem}>
                                                <Space align="start" size="middle">
                                                    <span className={styles.optionLabel}>{String.fromCharCode(65 + index)}</span>
                                                    <span className={styles.optionText}>{choice.content}</span>
                                                </Space>
                                            </Radio>
                                            <span className={styles.shortcutKey}>{index + 1}</span>
                                        </div>
                                    ))}
                                </Space>
                            </Radio.Group>

                            <Divider />

                            <div className={styles.navigationButtons}>
                                <Button
                                    icon={<LeftOutlined />} onClick={prevQuestion}
                                    disabled={currentQuestion === 0} size="large" className={styles.navButton}
                                >
                                    Câu trước
                                </Button>
                                <Text type="secondary">Dùng phím ← →</Text>
                                <Button
                                    type="primary" icon={<RightOutlined />} onClick={nextQuestion}
                                    disabled={currentQuestion === totalQuestions - 1} size="large" iconPosition="end" className={styles.navButton}
                                >
                                    Câu sau
                                </Button>
                            </div>
                        </Card>
                    </Col>

                    {/* CỘT PHẢI: SIDEBAR */}
                    <Col xs={24} lg={8}>
                        <div className={styles.sidebarSticky}>
                            <Card title="Bảng điều khiển" className={styles.navCard}>
                                <div className={styles.sidebarProgressSection}>
                                    <Space direction="vertical" style={{ width: '100%' }}>
                                        <Text strong><CheckCircleOutlined /> Đã làm: {answeredCount}/{totalQuestions}</Text>
                                        <Text strong><FireOutlined /> Tiến độ</Text>
                                    </Space>
                                    <Progress
                                        percent={progress}
                                       strokeColor={{ '0%': '#b7eb8f',   '100%': '#389e0d'  }}
                                        strokeWidth={8} style={{ margin: '8px 0' }}
                                    />
                                </div>
                                <Divider />
                                <Text strong>Danh sách câu hỏi</Text>
                                <div className={styles.questionGrid}>
                                    {exam.questions.map((q, index) => {
                                        const isAnswered = !!answers[q.id];
                                        const isCurrent = currentQuestion === index;
                                        return (
                                            <Tooltip key={q.id} title={`Câu ${index + 1}: ${isAnswered ? 'Đã trả lời' : 'Chưa trả lời'}`}>
                                                <Button
                                                    onClick={() => goToQuestion(index)}
                                                    className={`${styles.questionButton} ${isCurrent ? styles.active : ''} ${isAnswered ? styles.answered : ''}`}
                                                >
                                                    {isAnswered && <CheckCircleOutlined className={styles.checkIcon} />}
                                                    {index + 1}
                                                </Button>
                                            </Tooltip>
                                        );
                                    })}
                                </div>
                                <Divider />
                                <Text strong>Chú thích</Text>
                                <Space direction="vertical" size="middle" style={{ width: '100%', marginTop: '10px' }}>
                                    <div className={styles.legendItem}><div className={`${styles.legendBox} ${styles.currentBox}`} /><Text>Câu hiện tại</Text></div>
                                    <div className={styles.legendItem}><div className={`${styles.legendBox} ${styles.answeredBox}`} /><Text>Đã trả lời</Text></div>
                                    <div className={styles.legendItem}><div className={`${styles.legendBox} ${styles.unansweredBox}`} /><Text>Chưa trả lời</Text></div>
                                </Space>
                            </Card>
                        </div>
                    </Col>
                </Row>
            </div>

            {/* ====== MODALS ====== */}
            <Modal
                title={<Space><WarningOutlined style={{ color: '#faad14' }} />Xác nhận nộp bài</Space>}
                open={isSubmitModalVisible} onOk={confirmSubmit} onCancel={() => setIsSubmitModalVisible(false)}
                okText="Nộp bài" cancelText="Tiếp tục làm" confirmLoading={isSubmitting} width={500}
            >
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <Alert message={`Bạn đã trả lời ${answeredCount}/${totalQuestions} câu hỏi`} description="Sau khi nộp bài, bạn không thể thay đổi câu trả lời." type="warning" showIcon />
                    {answeredCount < totalQuestions && (
                        <Alert message={`Còn ${totalQuestions - answeredCount} câu chưa trả lời`} description="Những câu chưa trả lời sẽ được tính là sai." type="error" showIcon />
                    )}
                </Space>
            </Modal>

            <Modal
                title={<Space><ClockCircleOutlined style={{ color: '#ff4d4f' }} />Hết giờ!</Space>}
                open={isTimeUpModalVisible} closable={false} keyboard={false} width={500}
                footer={[<Button key="submit" type="primary" size="large" onClick={confirmSubmit} loading={isSubmitting}>Xem kết quả</Button>]}
            >
                <Alert message="Thời gian làm bài đã hết" description={`Hệ thống sẽ tự động nộp bài.`} type="info" showIcon />
            </Modal>
        </div>
    );
};

export default ExamDetail;