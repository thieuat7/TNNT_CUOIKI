import React from 'react';
import {
  Card,
  Typography,
  Empty,
  Table,
  Space,
  Button,
  Progress,
  Tag,
} from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  EyeOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { ExamResult } from '@app-types/result';
import styles from './HistoryTable.module.css';

const { Title, Text } = Typography;

interface HistoryTableProps {
  data: ExamResult[];
  loading: boolean;
  error: string | null;
  getScoreColor: (score: number) => string;
  onViewDetail: (examId: number) => void;
  onViewAnalysis: (resultId: string | number) => void;
}

const HistoryTable: React.FC<HistoryTableProps> = ({
  data,
  loading,
  error,
  getScoreColor,
  onViewDetail,
  onViewAnalysis,
}) => {
  // Định nghĩa cột (columns) ngay bên trong component con
  const columns: ColumnsType<ExamResult> = [
    {
      title: 'Bài thi',
      key: 'exam',
      render: (_, record: ExamResult) => (
        <div>
          <Text strong>{record.exam.name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            <FileTextOutlined /> {record.exam.subject}
          </Text>
        </div>
      ),
    },
    {
      title: 'Điểm',
      dataIndex: 'score',
      key: 'score',
      align: 'center',
      sorter: (a, b) => a.score - b.score,
      render: (score: number) => (
        <Progress
          type="circle"
          percent={(score / 10) * 100}
          width={60}
          format={() => (
            <span style={{ color: getScoreColor(score), fontWeight: 'bold' }}>
              {score}
            </span>
          )}
          strokeColor={getScoreColor(score)}
        />
      ),
    },
    {
      title: 'Thời gian',
      dataIndex: 'timeTaken',
      key: 'timeTaken',
      align: 'center',
      render: (timeTaken: number) => (
        <Tag icon={<ClockCircleOutlined />} color="blue">
          {Math.floor(timeTaken / 60)}:{(timeTaken % 60).toString().padStart(2, '0')}
        </Tag>
      ),
    },
    {
      title: 'Ngày thi',
      dataIndex: 'dateTaken',
      key: 'dateTaken',
      sorter: (a, b) => new Date(a.dateTaken).getTime() - new Date(b.dateTaken).getTime(),
      render: (date: string) => (
        <div>
          <CalendarOutlined style={{ marginRight: 4 }} />
          <Text>{new Date(date).toLocaleDateString('vi-VN')}</Text>
        </div>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center',
      render: (_, record: ExamResult) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => onViewDetail(record.id)}
          >
            Xem lại
          </Button>
          <Button
            type="primary"
            icon={<BarChartOutlined />}
            onClick={() => onViewAnalysis(record.id)}
          >
            Phân tích
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card className={styles.tableCard} style={{ marginTop: 16 }}>
      <Title level={4}><FileTextOutlined /> Lịch sử làm bài</Title>
      {error ? (
        <Empty description={<Text type="danger">Lỗi: {error}</Text>} />
      ) : (
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 5 }}
          locale={{ emptyText: <Empty description="Chưa có lịch sử thi" /> }}
        />
      )}
    </Card>
  );
};

export default HistoryTable;