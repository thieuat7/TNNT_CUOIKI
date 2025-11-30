// AdvancedConfigSection.tsx

import React from 'react';
import { Form, Alert, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import styles from './ExamForm.module.css';

import { TimeLimitCard } from './SharedFormControls';
import {
  DIFFICULTY_OPTIONS,
  KNOWLEDGE_TYPE_OPTIONS,
} from '@constants/examOptions';

import { AdvancedRuleCard } from './AdvancedRuleCard';

// --- COMPONENT CHA ---
export const AdvancedConfigSection: React.FC = () => {
  const form = Form.useFormInstance();

  return (
    <>
      <Alert
        message="⚙️ Cơ chế phân bổ câu hỏi nâng cao"
        description={
          <span>
            Khi chọn nhiều chương hoặc bài học, cấu hình đã chọn sẽ được áp dụng lặp lại cho từng nội dung riêng biệt. 
            <br />
            Ví dụ: Nếu chọn Bài 1, Bài 2 và cài đặt quy tắc là 3 câu Dễ - Khái niệm, hệ thống sẽ tạo 3 câu cho Bài 1 và 3 câu nữa cho Bài 2. Vui lòng tính toán kỹ để kiểm soát tổng số lượng câu hỏi được tạo ra.
          </span>
        }
        type="info"
        showIcon
        className={styles.infoAlert}
        style={{ marginBottom: 24, borderRadius: 8 }}
      />
      <div style={{ maxWidth: 350, marginBottom: 24 }}>
        <TimeLimitCard />
      </div>

      <Form.List name="structureRules">
        {(fields, { add, remove }) => (
          <div className={styles.structureList}>
            {fields.map(({ key, name, ...restField }) => (
              <AdvancedRuleCard
                key={key}
                name={name}
                restField={restField}
                remove={remove}
                form={form}
              />
            ))}

            <Form.Item style={{ margin: 0 }}>
              <Button
                type="dashed"
                onClick={() =>
                  add({
                    useDifficulty: true,
                    useKnowledgeType: true,
                    count: 1,
                    filters: {
                      difficulty: DIFFICULTY_OPTIONS[0].value,
                      knowledgeType: KNOWLEDGE_TYPE_OPTIONS[0].value,
                    },
                  })
                }
                block
                icon={<PlusOutlined />}
                size="large"
                className={styles.addRuleButton}
                style={{
                  borderRadius: 8,
                  height: 48,
                  fontSize: 15,
                  fontWeight: 500,
                }}
              >
                Thêm quy tắc cấu trúc
              </Button>
            </Form.Item>
          </div>
        )}
      </Form.List>

      <Alert
        message="💡 Ví dụ cấu trúc"
        description={
          <ul
            className={styles.exampleList}
            style={{ margin: '8px 0', paddingLeft: 20 }}
          >
            <li>5 câu Khó - Khái niệm</li>
            <li>5 câu Trung bình - Tính chất</li>
            <li>5 câu Khó - Bài tập</li>
            <li>10 câu Dễ - Định lý</li>
          </ul>
        }
        type="success"
        showIcon
        style={{ marginTop: 16, borderRadius: 8 }}
      />
    </>
  );
};