// src/pages/CreateExam/CreateExam.tsx
import React from 'react';
import { Card, Typography, message } from 'antd';
import { ExamForm } from '@components/Admin'; 
import type { CreateExamRequest } from '@app-types/exam';
import styles from './CreateExam.module.css';
import { useExamCreation } from '@hooks/useExamCreation';

const { Title } = Typography;

const CreateExam: React.FC = () => {
  const { createExam, isCreating } = useExamCreation(); 

  const handleSubmit = async (values: CreateExamRequest) => {
    try {
      const response = await createExam(values);
      message.success('Tạo đề thi thành công!');
      console.log('Kết quả trả về:', response);
    } catch  {
        message.error("Không thể tạo đề, số lượng câu hỏi không đủ hoặc có lỗi khác."); 
    }
  };

  return (
    <div className={styles.container}>
      <Card className={styles.headerCard}>
        <Title level={2}>Tạo đề thi mới</Title>
      </Card>
      
      {/* 5. Truyền prop loading xuống form để disable nút submit khi đang tạo */}
      <ExamForm 
        onSubmit={handleSubmit} 
        loading={isCreating} 
      />
    </div>
  );
};

export default CreateExam;