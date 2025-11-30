// AdvancedRuleCard.tsx

import React from 'react';
import {
  Form,
  InputNumber,
  Select,
  Button,
  Card,
  Row,
  Col,
  Switch,
  Typography,
  type FormInstance,
  type FormListFieldData,
} from 'antd';
import {
  DeleteOutlined,
  TrophyOutlined,
  BookOutlined,
} from '@ant-design/icons';
import styles from './ExamForm.module.css';
import { renderOptions } from '@utils/renderOptions';
import {
  DIFFICULTY_OPTIONS,
  KNOWLEDGE_TYPE_OPTIONS,
} from '@constants/examOptions';

const { Text } = Typography;

// --- COMPONENT CON CHO MỘT QUY TẮC ---
interface RuleCardProps {
  name: number;
  restField: Omit<FormListFieldData, 'key' | 'name'>;
  remove: (index: number) => void;
  form: FormInstance;
}

export const AdvancedRuleCard: React.FC<RuleCardProps> = ({
  name,
  restField,
  remove,
  form,
}) => {
  // 1. Hook useWatch
  const useDifficulty = Form.useWatch(
    ['structureRules', name, 'useDifficulty'],
    form,
  );
  const useKnowledgeType = Form.useWatch(
    ['structureRules', name, 'useKnowledgeType'],
    form,
  );

  // 2. [CẬP NHẬT] Logic tính toán độ rộng (span)
  // Logic này sẽ tính toán span cho 4 trường hợp
  let dSpan = 8,
    kSpan = 8,
    cSpan = 8;

  if (useDifficulty && !useKnowledgeType) {
    // Chỉ có Độ khó & Số lượng
    dSpan = 12;
    kSpan = 0; // Sẽ không render
    cSpan = 12;
  } else if (!useDifficulty && useKnowledgeType) {
    // Chỉ có Loại kiến thức & Số lượng
    dSpan = 0; // Sẽ không render
    kSpan = 12;
    cSpan = 12;
  } else if (!useDifficulty && !useKnowledgeType) {
    // Chỉ có Số lượng
    dSpan = 0; // Sẽ không render
    kSpan = 0; // Sẽ không render
    cSpan = 24;
  }

  return (
    <Card
      size="small"
      className={styles.ruleCard}
      style={{
        borderRadius: 8,
        marginBottom: 12,
        boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
      }}
      styles={{ body: { padding: 16 } }}
      title={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <Text strong style={{ fontSize: 14 }}>
            Quy tắc #{name + 1}
          </Text>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrophyOutlined style={{ fontSize: 14, color: '#faad14' }} />
            <Text style={{ fontSize: 13 }}>Độ khó</Text>
            <Form.Item
              {...restField}
              name={[name, 'useDifficulty']}
              valuePropName="checked"
              noStyle
            >
              <Switch size="small" />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOutlined style={{ fontSize: 14, color: '#1890ff' }} />
            <Text style={{ fontSize: 13 }}>Loại kiến thức</Text>
            <Form.Item
              {...restField}
              name={[name, 'useKnowledgeType']}
              valuePropName="checked"
              noStyle
            >
              <Switch size="small" />
            </Form.Item>
          </div>
        </div>
      }
      extra={
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => remove(name)}
          size="small"
        >
          Xóa
        </Button>
      }
    >
      <Row gutter={16} align="top">
        {/* [CẬP NHẬT] Col Độ khó - Dùng conditional rendering */}
        {useDifficulty && (
          <Col xs={24} sm={dSpan}>
            <Form.Item
              {...restField}
              name={[name, 'filters', 'difficulty']}
              label={
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <TrophyOutlined style={{ color: '#faad14' }} />
                  Độ khó
                </span>
              }
              // Khi đã render thì chắc chắn là required
              rules={[{ required: true, message: 'Chọn độ khó!' }]}
              validateTrigger={['onChange', 'onSubmit']}
              style={{ margin: 0 }}
            >
              <Select placeholder="Chọn độ khó" size="large">
                {renderOptions(DIFFICULTY_OPTIONS)}
              </Select>
            </Form.Item>
          </Col>
        )}

        {/* [CẬP NHẬT] Col Loại kiến thức - Dùng conditional rendering */}
        {useKnowledgeType && (
          <Col xs={24} sm={kSpan}>
            <Form.Item
              {...restField}
              name={[name, 'filters', 'knowledgeType']}
              label={
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <BookOutlined style={{ color: '#1890ff' }} />
                  Loại kiến thức
                </span>
              }
              // Khi đã render thì chắc chắn là required
              rules={[{ required: true, message: 'Chọn loại!' }]}
              validateTrigger={['onChange', 'onSubmit']}
              style={{ margin: 0 }}
            >
              <Select placeholder="Chọn loại" size="large">
                {renderOptions(KNOWLEDGE_TYPE_OPTIONS)}
              </Select>
            </Form.Item>
          </Col>
        )}

        {/* Col Số lượng (luôn hiển thị) */}
        <Col xs={24} sm={cSpan}>
          <Form.Item
            {...restField}
            name={[name, 'count']}
            label={
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                📝 Số lượng
              </span>
            }
            rules={[
              { required: true, message: 'Nhập số lượng!' },
              { type: 'number', min: 1, message: 'Tối thiểu 1 câu!' },
            ]}
            validateTrigger={['onBlur', 'onSubmit']}
            style={{ margin: 0 }}
          >
            <InputNumber
              min={1}
              max={50}
              placeholder="VD: 5"
              size="large"
              style={{ width: '100%' }}
              addonAfter="câu"
            />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
};