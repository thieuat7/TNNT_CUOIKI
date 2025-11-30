import React, { useCallback } from 'react';
import { Card, Form, Select, DatePicker, Button, Space, Row, Col } from 'antd';
import { FilterOutlined, ClearOutlined } from '@ant-design/icons';
import type { RangePickerProps } from 'antd/es/date-picker';
import styles from './FilterBar.module.css';
import { Subject } from '../../types/subject';
import { FilterValues } from '../../types/fillter';

const { RangePicker } = DatePicker;

// 1. LOẠI BỎ showStatus khỏi FilterBarProps
interface FilterBarProps {
  onFilter: (filters: FilterValues) => void;
  onClear: () => void;
  subjects?: Subject[];
  showDateRange?: boolean;
  showSubject?: boolean;
  showDifficulty?: boolean;
  // showStatus đã bị loại bỏ
}

const FilterBar: React.FC<FilterBarProps> = ({
  onFilter,
  onClear,
  subjects = [], 
  showDateRange = true,
  showSubject = true,
  showDifficulty = true,
  // 2. LOẠI BỎ showStatus khỏi destructuring
}) => {
  const [form] = Form.useForm<FilterValues>();

  const handleFilter = useCallback(() => {
    const values = form.getFieldsValue();
    // Đảm bảo trường status không được gửi đi nếu nó không còn trên UI
    if ('status' in values) delete values.status;
    
    onFilter(values);
  }, [form, onFilter]);

  const handleClear = useCallback(() => {
    form.resetFields();
    // Gửi bộ lọc rỗng
    onFilter({}); 
    onClear();
  }, [form, onClear, onFilter]);

  const handleDateRangeChange: RangePickerProps['onChange'] = useCallback((
      dates: RangePickerProps['value'],
    ) => {
      if (dates && dates[0] && dates[1]) {
        // Cả 2 dates đều có giá trị
        form.setFieldsValue({ dateRange: [dates[0], dates[1]] });
      } else {
        // RangePicker bị xóa hoặc chưa chọn đủ 2 ngày
        form.setFieldsValue({ dateRange: undefined });
      }
    }, [form]);
    console.log('Rendering FilterBar with subjects:', subjects);

  return (
    <Card className={styles.filterBar}>
      <Form form={form} layout="vertical" onFinish={handleFilter}>
        <Row gutter={16}>
          {showSubject && (
            <Col xs={24} sm={12} md={6}>
              <Form.Item label="Môn học" name="subject">
                <Select
                  placeholder="Chọn môn học"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                >
                  {subjects.map((subject) => (
                    <Select.Option key={subject.id} value={subject.id}>
                      {subject.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          )}
          {showDifficulty && (
            <Col xs={24} sm={12} md={6}>
              <Form.Item label="Độ khó" name="difficulty">
                <Select placeholder="Chọn độ khó" allowClear>
                  <Select.Option value="easy">Dễ</Select.Option>
                  <Select.Option value="medium">Trung bình</Select.Option>
                  <Select.Option value="hard">Khó</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          )}
          
          {/* 3. LOẠI BỎ: Không còn trường Status trong JSX */}
          {/* {showStatus && ( ... )} */}

          {showDateRange && (
            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Khoảng thời gian" name="dateRange">
                <RangePicker
                  format="DD/MM/YYYY"
                  onChange={handleDateRangeChange}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          )}

          <Col xs={24} sm={24} md={6} style={{ display: 'flex', alignItems: 'flex-end' }}>
            <Form.Item label=" ">
              <Space>
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={handleFilter}
                >
                  Lọc
                </Button>
                <Button icon={<ClearOutlined />} onClick={handleClear}>
                  Xóa bộ lọc
                </Button>
              </Space>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default FilterBar;