// ./SharedFormControls.tsx
import React from 'react';
import { Form, InputNumber, Card, Typography, Tooltip } from 'antd';
import { ClockCircleOutlined, QuestionCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

/**
 * 1. Component "Thời gian làm bài" tái sử dụng
 */
export const TimeLimitCard: React.FC = () => (
  <Card
    size="small"
    style={{
      borderRadius: 8,
      border: '1px solid #e8e8e8',
    }}
    styles={{
      body: { padding: '16px' },
    }}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ClockCircleOutlined style={{ fontSize: 16, color: '#52c41a' }} />
        <Text strong>Thời gian làm bài</Text>
        <Tooltip title="Thời gian tối đa học viên có thể làm bài. Khuyến nghị: 1-2 phút/câu">
          <QuestionCircleOutlined style={{ color: '#999', fontSize: 14 }} />
        </Tooltip>
      </div>
      <Form.Item
        name="timeLimit"
        rules={[
          { required: true, message: 'Vui lòng nhập thời gian!' },
          { type: 'number', min: 5, message: 'Thời gian tối thiểu là 5 phút!' }
        ]}
        validateTrigger={['onBlur', 'onSubmit']}
        style={{ margin: 0 }}
      >
        <InputNumber
          min={5}
          max={180}
          size="large"
          style={{ width: '100%' }}
          placeholder="Nhập thời gian (VD: 60)"
          addonAfter="phút"
        />
      </Form.Item>
      <Text type="secondary" style={{ fontSize: 12 }}>
        Từ 1 đến 180 phút
      </Text>
    </div>
  </Card>
);
