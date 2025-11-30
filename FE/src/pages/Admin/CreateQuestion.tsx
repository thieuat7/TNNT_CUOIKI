import React from 'react';
import { Card, Typography } from 'antd'; 
import { useNavigate } from 'react-router-dom';
import { QuestionForm } from '../../components/Admin';
import styles from './CreateQuestion.module.css';
import { QuestionSubmitData } from '../../types/question';
import { useQuestionCreation } from '@hooks/useQuestionCreation';

const { Title } = Typography;

const CreateQuestion: React.FC = () => {
 const navigate = useNavigate();
 const { 
  createQuestion, 
  isCreating 
 } = useQuestionCreation();

 // 2. CẬP NHẬT: Hàm handleSubmit chỉ gọi hàm createQuestion
 const handleSubmit = async (values: QuestionSubmitData) => {
  try {
   console.log('Attempting to create question with values:', values);

   await createQuestion(values);

   navigate('/admin/questions');

  } catch (error) {

   console.error('Tạo câu hỏi thất bại ở cấp Page:', error);

   throw error; 
  }
 };

 return (
  <div className={styles.container}>
   <Card className={styles.headerCard}>
    <Title level={2}>Tạo câu hỏi mới</Title>
   </Card>
   {/* 3. TÍCH HỢP: Truyền trạng thái loading vào Form Component */}
   <QuestionForm onSubmit={handleSubmit} loading={isCreating} />
  </div>
 );
};

export default CreateQuestion;