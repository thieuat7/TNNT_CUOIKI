import React from 'react';
import {
  Modal,
  Button,
  Descriptions,
  Tag,
  Typography,
  Divider,
  Spin,
  Empty,
  Space
} from 'antd';
import {
  FileTextOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useExamFull } from '@hooks/useExamFull'; 
import type { Exam, ExamQuestion, ExamChoice } from '@app-types/exam'; 

const { Text } = Typography;

interface ExamDetailModalProps {
  examId: number | null;
  visible: boolean;
  onClose: () => void;
  onEdit: (id: number) => void;
  initialData?: Exam | null;
}

export const ExamDetailModal: React.FC<ExamDetailModalProps> = ({
  examId,
  visible,
  onClose,
  onEdit,
  initialData
}) => {
  const { exam: fullExamData, loading } = useExamFull(examId);

  // --- XỬ LÝ DATA ---
  const currentId = fullExamData?.id || initialData?.id;
  const name = fullExamData?.name || initialData?.name;
  const subject = fullExamData?.subject || initialData?.subject;
  const timeLimit = fullExamData?.timeLimit || initialData?.timeLimit;
  const dateCreated = initialData?.dateCreated;
  
  const totalQuestions = fullExamData?.questions 
    ? fullExamData.questions.length 
    : initialData?.totalQuestions;

  const hasData = !!(fullExamData || initialData);

  return (
    <Modal
      title={
        <Space>
          <FileTextOutlined />
          <span>Chi tiết đề thi</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={800}
      footer={[
        <Button key="close" onClick={onClose}>
          Đóng
        </Button>,
        <Button
          key="edit"
          type="primary"
          disabled={!currentId}
          onClick={() => {
            if (currentId) {
              onEdit(currentId);
              onClose();
            }
          }}
        >
          Chỉnh sửa đề thi
        </Button>
      ]}
    >
      {hasData ? (
        <>
          {/* PHẦN 1: THÔNG TIN CHUNG */}
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="Tên đề thi" span={2}>
              <Text strong>{name}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Môn học">
              <Tag color="blue">{subject}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tạo">
              {dateCreated ? dayjs(dateCreated).format('DD/MM/YYYY HH:mm') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Thời gian">
              {timeLimit} phút
            </Descriptions.Item>
            <Descriptions.Item label="Số câu hỏi">
              {totalQuestions || 0} câu
            </Descriptions.Item>
          </Descriptions>

          <Divider orientation="left">
            <Space><QuestionCircleOutlined /> Nội dung câu hỏi</Space>
          </Divider>

          {/* PHẦN 2: DANH SÁCH CÂU HỎI (Hiển thị toàn bộ) */}
          <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin tip="Đang tải nội dung câu hỏi..." />
              </div>
            ) : fullExamData && fullExamData.questions && fullExamData.questions.length > 0 ? (
              // Container chứa danh sách câu hỏi
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {fullExamData.questions.map((q: ExamQuestion) => (
                  <div 
                    key={q.id} 
                    style={{ 
                      border: '1px solid #e0e0e0', 
                      borderRadius: '8px', 
                      padding: '16px',
                      backgroundColor: '#fff'
                    }}
                  >
                    {/* Nội dung câu hỏi */}
                    <div style={{ marginBottom: '12px' }}>
                      <Text strong style={{ fontSize: '15px' }}>
                        Câu {q.order}: {q.content}
                      </Text>
                    </div>

                    {/* Danh sách đáp án */}
                    <Space direction="vertical" style={{ width: '100%' }}>
                      {q.choices && q.choices.map((choice: ExamChoice) => (
                        <div 
                          key={choice.id} 
                          style={{
                            padding: '8px 12px',
                            border: '1px solid #f0f0f0',
                            borderRadius: '6px',
                            backgroundColor: '#fafafa',
                            fontSize: '14px'
                          }}
                        >
                          {choice.content}
                        </div>
                      ))}
                    </Space>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description={loading ? "Đang tải..." : "Chưa có câu hỏi nào"} />
            )}
          </div>
        </>
      ) : (
         <div style={{ textAlign: 'center', padding: '20px' }}>
             <Spin />
         </div>
      )}
    </Modal>
  );
};