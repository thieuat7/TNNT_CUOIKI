// src/components/Admin/QuestionDetailModal.tsx
import React from 'react';
import {
  Modal,
  Button,
  Descriptions,
  Tag,
  Typography,
  Space,
  Card,
  Divider,
} from 'antd';
import {
  CheckCircleOutlined,
  BookOutlined,
  TrophyOutlined,
  FileTextOutlined,
} from '@ant-design/icons';

import type { Question } from '../../types/question';
import {
  getDifficultyColor,
  getDifficultyText,
  getKnowledgeTypeText,
} from '../../utils/questionUtils';
import styles from './QuestionDetailModal.module.css';

const { Text, Title } = Typography;

interface QuestionDetailModalProps {
  open: boolean;
  question: Question | null;
  onClose: () => void;
  onEdit: (questionId: number) => void;
}

const QuestionDetailModal: React.FC<QuestionDetailModalProps> = ({
  open,
  question,
  onClose,
  onEdit,
}) => {
  const handleEditClick = () => {
    if (question) {
      onEdit(question.questionId);
    }
  };

  if (!question) return null;

  return (
    <Modal
      title={
        <Space>
          <FileTextOutlined />
          Chi tiết câu hỏi
        </Space>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose} size="large">
          Đóng
        </Button>,
        <Button
          key="edit"
          type="primary"
          onClick={handleEditClick}
          size="large"
        >
          Chỉnh sửa
        </Button>,
      ]}
      width={800}
      centered
    >
      <Descriptions bordered column={2} className={styles.descriptions}>
        <Descriptions.Item label="ID câu hỏi" span={2}>
          <Text code>{question.questionId}</Text>
        </Descriptions.Item>

        <Descriptions.Item label="Nội dung câu hỏi" span={2}>
          <div className={styles.questionContent}>
            {/* THAY ĐỔI 1: Sử dụng dangerouslySetInnerHTML cho nội dung câu hỏi
              Chúng ta dùng thẻ div và style in đậm để thay thế <Text strong>
            */}
            <div
              style={{ fontWeight: 'bold' }}
              dangerouslySetInnerHTML={{ __html: question.content }}
            />
          </div>
        </Descriptions.Item>

        <Descriptions.Item label="Kỹ năng">
          <Tag color="blue" style={{ fontSize: 14, padding: '4px 12px' }}>
            {question.skill?.skillName || 'N/A'}
          </Tag>
        </Descriptions.Item>

        <Descriptions.Item
          label={
            <Space>
              <BookOutlined />
              Loại kiến thức
            </Space>
          }
        >
          <Tag color="purple" style={{ fontSize: 14, padding: '4px 12px' }}>
            {getKnowledgeTypeText(question.knowledgeType)}
          </Tag>
        </Descriptions.Item>

        <Descriptions.Item
          label={
            <Space>
              <TrophyOutlined />
              Độ khó
            </Space>
          }
        >
          <Tag
            color={getDifficultyColor(question.difficulty)}
            style={{ fontSize: 14, padding: '4px 12px' }}
          >
            {getDifficultyText(question.difficulty)}
          </Tag>
        </Descriptions.Item>
      </Descriptions>

      <Divider />

      <div className={styles.answersSection}>
        <Title level={5}>📝 Các lựa chọn trả lời</Title>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {question.answerChoices &&
            question.answerChoices.map((choice, index) => (
              <Card
                key={choice.choiceId}
                size="small"
                className={
                  choice.isCorrectAnswer
                    ? styles.correctAnswer
                    : styles.wrongAnswer
                }
              >
                <Space align="start" style={{ width: '100%' }}>
                  <Text
                    strong
                    style={{
                      fontSize: 16,
                      minWidth: 30,
                      color: choice.isCorrectAnswer ? '#52c41a' : '#595959',
                    }}
                  >
                    {String.fromCharCode(65 + index)}.
                  </Text>
                  <div style={{ flex: 1 }}>
                    {/* THAY ĐỔI 2: Sử dụng dangerouslySetInnerHTML cho nội dung lựa chọn
                      Chúng ta dùng thẻ div và giữ lại style fontSize
                    */}
                    <div
                      style={{ fontSize: 15 }}
                      dangerouslySetInnerHTML={{ __html: choice.content }}
                    />
                  </div>
                  {choice.isCorrectAnswer && (
                    <Tag icon={<CheckCircleOutlined />} color="success">
                      Đáp án đúng
                    </Tag>
                  )}
                </Space>
              </Card>
            ))}
        </Space>
      </div>
    </Modal>
  );
};

export default QuestionDetailModal;