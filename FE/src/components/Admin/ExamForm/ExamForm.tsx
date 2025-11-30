// src/components/Admin/ExamForm/ExamForm.tsx
import React from 'react';
import { Form, Button, Card, Space, Divider, Switch, Typography } from 'antd';
import type { ExamFormProps, ExamFormValues } from '../../../types/exam';
import { BasicInfoSection } from './BasicInfoSection';
import { ScopeSection } from './ScopeSection';
import { BasicConfigSection } from './BasicConfigSection';
import { AdvancedConfigSection } from './AdvancedConfigSection';
import { useExamForm } from '@hooks/useExamForm'; // Đảm bảo path đúng
import styles from './ExamForm.module.css';

const { Text } = Typography;

const ExamForm: React.FC<ExamFormProps> = ({
  initialValues,
  onSubmit,
  loading, 
}) => {
  
  // === GỌI HOOK ===
  const { form, state, data, handlers } = useExamForm({
    initialValues,
    onSubmit,
  });

  // === Lấy state, data, và handlers từ hook ===
  const {
    scopeType,
    useAdvancedStructure,
    selectedSubject,
    selectedChapters,
    isSubmitting, // State xử lý nội bộ của hook form
  } = state;

  const {
    subjects,
    loadingSubjects,
    chapters,
    loadingChapters,
    lessons,
    loadingLessons,
  } = data;

  const {
    handleSubjectChange,
    handleChapterChange,
    handleScopeTypeChange,
    handleModeChange,
    handleFormSubmit,
    handleReset,
  } = handlers;

  // 2. Logic Loading hợp nhất:
  // Loading khi: Cha đang gọi API (loading) HOẶC Form nội bộ đang xử lý (isSubmitting)
  const combinedLoading = loading || isSubmitting;

  // === RENDER UI ===
  return (
    <Card className={styles.formCard}>
      <Form<ExamFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFormSubmit} 
        initialValues={{
          // Giá trị mặc định
          scopeType: 'chapter',
          difficulty: '',
          quantity: 40,
          timeLimit: 60,
          useAdvancedStructure: false,
          structureRules: [],
          // 3. Merge giá trị truyền vào từ prop (quan trọng cho tính năng Edit sau này)
          ...initialValues 
        }}
      >
        <div className={styles.formSection}>
          <BasicInfoSection
            subjects={subjects}
            loadingSubjects={loadingSubjects}
            onSubjectChange={handleSubjectChange}
          />
        </div>

        <Divider />

        <div className={styles.formSection}>
          <ScopeSection
            scopeType={scopeType}
            selectedSubject={selectedSubject}
            selectedChapters={selectedChapters}
            chapters={chapters}
            lessons={lessons}
            loadingChapters={loadingChapters}
            loadingLessons={loadingLessons}
            onScopeTypeChange={handleScopeTypeChange}
            onChapterChange={handleChapterChange}
          />
        </div>

        <Divider />

        <div className={styles.formSection}>
          <h3 className={styles.sectionTitle}>Cấu hình đề thi</h3>

          <Form.Item
            name="useAdvancedStructure"
            label="Chế độ cấu hình"
            valuePropName="checked"
          >
            <div className={styles.switchLabel}>
              <Switch
                checkedChildren="Nâng cao"
                unCheckedChildren="Cơ bản"
                onChange={handleModeChange}
                checked={useAdvancedStructure} 
              />
              <Text type="secondary">
                {useAdvancedStructure 
                  ? 'Tạo đề theo cấu trúc chi tiết...'
                  : 'Tạo đề theo cấu hình đơn giản'}
              </Text>
            </div>
          </Form.Item>

          {!useAdvancedStructure ? ( 
            <BasicConfigSection />
          ) : (
            <AdvancedConfigSection />
          )}
        </div>

        <Divider />

        <Form.Item style={{ marginBottom: 0 }}>
          <Space size="large">
            <Button
              type="primary"
              htmlType="submit"
              loading={combinedLoading} // 4. Sử dụng biến loading hợp nhất
              size="large"
              disabled={combinedLoading} // Disable nút khi đang loading
              className={styles.submitButton}
            >
              ✨ Tạo đề thi
            </Button>

            <Button
              size="large"
              onClick={handleReset} 
              disabled={combinedLoading} // Disable nút reset khi đang loading
              className={styles.resetButton}
            >
              🔄 Đặt lại
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ExamForm;