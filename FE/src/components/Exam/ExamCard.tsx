import React from 'react';
import { Card, Button, Typography } from 'antd';
import {
    FileTextOutlined,
    ClockCircleOutlined,
    RightOutlined,
} from '@ant-design/icons';
import { Exam } from '../../types/exam';
import styles from './ExamCard.module.css'; 

const { Title, Text } = Typography;

interface ExamCardProps {
  exam: Exam;
  onStartExam: (id: number) => void;
}

const ExamCard: React.FC<ExamCardProps> = ({ exam, onStartExam }) => {
  // Get subject icon
  const getSubjectIcon = (subject: string) => {
    const icons: Record<string, string> = {
      'Toán học': '📐',
      'Vật lý': '⚛️',
      'Hóa học': '🧪',
      'Sinh học': '🧬',
      'Tiếng Anh': '🇬🇧',
      'Lịch sử': '📜',
      'Địa lý': '🌍',
      'Văn học': '📖',
      'Tin học': '💻',
    };
    return icons[subject] || '📚';
  };

  // Random completion for demo

  return (
    <Card className={styles.examCard} hoverable bordered={false}>
      <div className={styles.cardHeader}>
        <div className={styles.subjectBadge}>
          <span className={styles.subjectIcon}>
            {getSubjectIcon(exam.subject || '')}
          </span>
          <span className={styles.subjectText}>{exam.subject || 'Tổng hợp'}</span>
        </div>
      </div>

      <Title level={4} className={styles.examTitle} ellipsis={{ rows: 2 }}>
        {exam.name || 'Đề thi'}
      </Title>

      <div className={styles.examMeta}>
        <div className={styles.metaItem}>
          <div className={styles.metaIcon}>
            <FileTextOutlined />
          </div>
          <div className={styles.metaContent}>
            <Text type="secondary" className={styles.metaLabel}>Câu hỏi</Text>
            <Text strong className={styles.metaValue}>{exam.totalQuestions ?? 0}</Text>
          </div>
        </div>
        <div className={styles.metaDivider}></div>
        <div className={styles.metaItem}>
          <div className={styles.metaIcon}>
            <ClockCircleOutlined />
          </div>
          <div className={styles.metaContent}>
            <Text type="secondary" className={styles.metaLabel}>Thời gian</Text>
            <Text strong className={styles.metaValue}>{exam.timeLimit || 0} phút</Text>
          </div>
        </div>
      </div>

      <Button 
        type="primary" 
        icon={<RightOutlined />}
        onClick={() => onStartExam(exam.id)}
        className={styles.startBtn}
        block
        size="large"
      >
        Bắt đầu Thi
      </Button>
    </Card>
  );
};

export default ExamCard;