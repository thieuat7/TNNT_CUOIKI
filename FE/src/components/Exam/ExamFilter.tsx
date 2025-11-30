// src/components/Exam/ExamFilter.tsx
import React from 'react';
import { Row, Col, Input, Select, Space } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import styles from './ExamFilter.module.css';

const { Search } = Input;
const { Option } = Select;

interface ExamFilterProps {
  searchText: string;
  sortBy: string;
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
  loading: boolean;
}

const ExamFilter: React.FC<ExamFilterProps> = ({
  searchText,
  sortBy,
  onSearchChange,
  onSortChange,
  loading,
}) => {
  return (
    <div className={styles.filterSection}>
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={24} md={14} lg={16}>
          <Search
            placeholder="Tìm kiếm đề thi theo tên..."
            allowClear
            size="large"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            className={styles.searchInput}
            disabled={loading}
          />
        </Col>
        <Col xs={24} sm={24} md={10} lg={8}>
          <Space size="middle" className={styles.filterControls}>
            <FilterOutlined className={styles.filterIcon} />
            <Select
              size="large"
              value={sortBy}
              onChange={onSortChange}
              className={styles.sortSelect}
              disabled={loading}
            >
              <Option value="default">⚡ Mặc định</Option>
              <Option value="name-asc">🔤 Tên A-Z</Option>
              <Option value="name-desc">🔤 Tên Z-A</Option>
              <Option value="time-asc">⏰ Thời gian tăng dần</Option>
              <Option value="time-desc">⏰ Thời gian giảm dần</Option>
              <Option value="questions-asc">📝 Số câu tăng dần</Option>
              <Option value="questions-desc">📝 Số câu giảm dần</Option>
            </Select>
          </Space>
        </Col>
      </Row>
    </div>
  );
};

export default ExamFilter;