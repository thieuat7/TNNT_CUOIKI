// ✅ BasicConfigSection.tsx (Cập nhật chuẩn Ant Design v5)
import React, { useState } from 'react';
import { Form, InputNumber, Select, Switch, Typography, Tooltip, Card, Alert } from 'antd';
import { QuestionCircleOutlined, FileTextOutlined, TrophyOutlined, BookOutlined } from '@ant-design/icons';

// ---- Import bổ sung ----
import { TimeLimitCard } from './SharedFormControls';
import { renderOptions } from '@utils/renderOptions';
import { DIFFICULTY_OPTIONS, KNOWLEDGE_TYPE_OPTIONS } from '@constants/examOptions';
// -------------------------

const { Text } = Typography;

export const BasicConfigSection: React.FC = () => {
  const [useDifficulty, setUseDifficulty] = useState(true);
  const [useKnowledgeType, setUseKnowledgeType] = useState(true);

  return (
    <>
    <Alert
      message="⚙️ Cơ chế phân bổ câu hỏi cơ bản"
      description={
        <span>
          Khi chọn nhiều chương hoặc bài học, hệ thống sẽ tự động tách quy tắc để áp dụng cho từng nội dung riêng biệt.
          <br />
          Ví dụ: Nếu bạn chọn bài 1 và bài 2 với yêu cầu tạo 10 câu mức độ Dễ, hệ thống sẽ tự động chia ra: lấy 5 câu Dễ ở bài 1 và 5 câu Dễ ở bài 2.
        </span>
      }
      type="info"
      showIcon
      className="infoAlert"
      style={{ marginBottom: 24, borderRadius: 8 }}
    />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {/* Số lượng câu hỏi */}
        <Card
          size="small"
          style={{ borderRadius: 8, border: '1px solid #e8e8e8' }}
          styles={{ body: { padding: 16 } }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileTextOutlined style={{ fontSize: 16, color: '#1890ff' }} />
              <Text strong>Số lượng câu hỏi</Text>
              <Tooltip title="Tổng số câu hỏi sẽ có trong đề thi. Khuyến nghị: 20-50 câu">
                <QuestionCircleOutlined style={{ color: '#999', fontSize: 14 }} />
              </Tooltip>
            </div>
            <Form.Item
              name="quantity"
              rules={[
                { required: true, message: 'Vui lòng nhập số lượng!' },
                {
                  validator: (_, value) =>
                    value >= 1 ? Promise.resolve() : Promise.reject(new Error('Số lượng tối thiểu là 1 câu!')),
                },
              ]}
              validateTrigger={['onBlur', 'onSubmit']}
              style={{ margin: 0 }}
            >
              <InputNumber min={1} max={100} size="large" style={{ width: '100%' }} placeholder="Nhập số câu (VD: 40)" />
            </Form.Item>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Từ 1 đến 100 câu
            </Text>
          </div>
        </Card>

        {/* Thời gian làm bài */}
        <TimeLimitCard />

        {/* Độ khó */}
        <Card
          size="small"
          style={{ borderRadius: 8, border: '1px solid #e8e8e8' }}
          styles={{ body: { padding: 16 } }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrophyOutlined style={{ fontSize: 16, color: '#faad14' }} />
                <Text strong>Độ khó</Text>
                <Tooltip title="Chọn mức độ khó của đề thi. Bỏ chọn để lấy câu hỏi ngẫu nhiên mọi độ khó">
                  <QuestionCircleOutlined style={{ color: '#999', fontSize: 14 }} />
                </Tooltip>
              </div>
              <Switch checkedChildren="Bật" unCheckedChildren="Tắt" checked={useDifficulty} onChange={setUseDifficulty} />
            </div>

            {useDifficulty ? (
              <Form.Item
                name="difficulty"
                rules={[{ required: true, message: 'Vui lòng chọn độ khó!' }]}
                validateTrigger={['onChange', 'onSubmit']}
                style={{ margin: 0 }}
              >
                <Select size="large" placeholder="Chọn mức độ">
                  {renderOptions(DIFFICULTY_OPTIONS)}
                </Select>
              </Form.Item>
            ) : (
              <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 6, textAlign: 'center' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Câu hỏi sẽ được chọn ngẫu nhiên
                </Text>
              </div>
            )}
          </div>
        </Card>

        {/* Loại kiến thức */}
        <Card
          size="small"
          style={{ borderRadius: 8, border: '1px solid #e8e8e8' }}
          styles={{ body: { padding: 16 } }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOutlined style={{ fontSize: 16, color: '#1890ff' }} />
                <Text strong>Loại kiến thức</Text>
                <Tooltip title="Chọn các dạng kiến thức muốn xuất hiện trong đề. Bỏ chọn để lấy tất cả">
                  <QuestionCircleOutlined style={{ color: '#999', fontSize: 14 }} />
                </Tooltip>
              </div>
              <Switch
                checkedChildren="Bật"
                unCheckedChildren="Tắt"
                checked={useKnowledgeType}
                onChange={setUseKnowledgeType}
              />
            </div>

            {useKnowledgeType ? (
              <Form.Item
                name="knowledgeTypes"
                rules={[{ required: true, message: 'Vui lòng chọn loại kiến thức!' }]}
                validateTrigger={['onChange', 'onSubmit']}
                style={{ margin: 0 }}
              >
                <Select mode="multiple" size="large" placeholder="Chọn loại kiến thức" maxTagCount="responsive">
                  {renderOptions(KNOWLEDGE_TYPE_OPTIONS)}
                </Select>
              </Form.Item>
            ) : (
              <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 6, textAlign: 'center' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Lấy tất cả loại kiến thức
                </Text>
              </div>
            )}
          </div>
        </Card>
      </div>
    </>
  );
};
