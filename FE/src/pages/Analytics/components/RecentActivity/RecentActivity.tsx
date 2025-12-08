import React from 'react';
import { Card, Spin, Empty, Timeline, Typography, Tag } from 'antd';
import { CalendarOutlined, FileTextOutlined } from '@ant-design/icons';
import styles from './RecentActivity.module.css';

// TODO: Import kiểu ExamResult hoặc định nghĩa một kiểu con
interface Activity {
  id: string | number;
  exam: { name: string };
  dateTaken: string;
  score: number;
}

interface RecentActivityProps {
  data: Activity[];
  loading: boolean;
  getScoreColor: (score: number) => string; // Nhận hàm tô màu từ cha
}

const { Text } = Typography;

const RecentActivity: React.FC<RecentActivityProps> = ({ data, loading, getScoreColor }) => {
  return (
    <Card title={<><CalendarOutlined /> Hoạt động gần đây</>} className={styles.activityCard}>
      {loading ? <Spin /> : data.length > 0 ? (
        <Timeline>
          {data.map((activity) => (
            <Timeline.Item key={activity.id} dot={<FileTextOutlined style={{ color: '#2dd4bf' }} />}>
              <Text strong>{activity.exam.name}</Text>
              <br />
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {new Date(activity.dateTaken).toLocaleDateString('vi-VN')}
              </Text>
              <Tag color={getScoreColor(activity.score)} style={{ marginLeft: 8 }}>
                {activity.score} điểm
              </Tag>
            </Timeline.Item>
          ))}
        </Timeline>
      ) : <Empty description="Chưa có hoạt động" />}
    </Card>
  );
};

export default RecentActivity;