import React from 'react';
import { Form, Input, Select, Spin } from 'antd';
import styles from './ExamForm.module.css';
import { Subject } from '@/types/subject';

const { Option } = Select;

interface BasicInfoSectionProps {
  subjects: Subject[]; 
  loadingSubjects: boolean; 
  onSubjectChange: (subjectId: string) => void;
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  subjects,
  loadingSubjects,
  onSubjectChange
}) => {

  return (
    <div>
      <h3 className={styles.sectionTitle}>Thông tin đề thi</h3>
      
      <Form.Item
        name="examName"
        label="Tên đề thi"
        rules={[
          { required: true, message: 'Vui lòng nhập tên đề thi!' },
          { min: 5, message: 'Tên đề thi phải có ít nhất 5 ký tự!' }
        ]}
      >
        <Input 
          placeholder="VD: Kiểm tra giữa kỳ môn Toán lớp 10" 
          size="large" 
          showCount
          maxLength={200}
        />
      </Form.Item>

      <Form.Item
        name="subjectId"
        label="Môn học"
        rules={[{ required: true, message: 'Vui lòng chọn môn học!' }]}
      >
        <Select 
          placeholder="Chọn môn học" 
          size="large"
          loading={loadingSubjects} // <-- THAY ĐỔI: Dùng state từ hook
          onChange={onSubjectChange}
          showSearch
          optionFilterProp="children"
          // <-- THAY ĐỔI: Dùng state từ hook
          notFoundContent={loadingSubjects ? <Spin size="small" /> : 'Không có môn học'}
        >
          {/* Dùng 'subjects' từ hook */}
          {Array.isArray(subjects) && subjects.length > 0 ? (
            subjects.map(subject => (
              <Option key={subject.id} value={subject.id}>
                {subject.name}
              </Option>
            ))
          ) : (
            // <-- THAY ĐỔI: Dùng state từ hook
            !loadingSubjects && <Option disabled>Không có dữ liệu</Option>
          )}
        </Select>
      </Form.Item>
    </div>
  );
};