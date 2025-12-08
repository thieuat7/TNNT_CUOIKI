// src/pages/Analytics/components/UserProfileCard/UserProfileCard.tsx

import React from 'react';
import { Card, Row, Col, Avatar, Typography, Tag, Space, Statistic } from 'antd';
import { 
  UserOutlined, 
  MailOutlined, 
  CalendarOutlined,
  FireOutlined,
  TrophyOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import styles from './UserProfileCard.module.css';

const { Title, Text } = Typography;

// Định nghĩa kiểu dữ liệu User (hoặc import từ types chung của bạn)
interface CurrentUser {
  fullName?: string;
  email?: string;
  role?: string;
  avatar?: string; // Thêm avatar nếu có
}

// 1. CẬP NHẬT INTERFACE: Thêm totalExams
interface UserProfileCardProps {
  user: CurrentUser | null;
  isAuthenticated?: boolean;
  totalExams?: number; // <-- Prop mới nhận từ Analytics
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ 
  user, 
  isAuthenticated = true,
  totalExams = 0 // <-- Nhận giá trị, mặc định là 0
}) => {
  
  // Dữ liệu giả định cho các chỉ số chưa có API (Level, Streak, JoinDate)
  // Đã xóa 'totalExams' khỏi đây vì dùng prop thật
  const mockStats = {
    streak: 30, 
    level: 'Platinum',
    joinDate: '01/2024'
  };

  const getRankColor = (level: string) => {
    const colors: Record<string, string> = {
      'Bronze': '#92400e',
      'Silver': '#64748b',
      'Gold': '#059669',
      'Platinum': '#0891b2',
      'Diamond': '#ef2a2aff'
    };
    return colors[level] || '#059669';
  };

  const getRankIcon = (level: string) => {
    switch (level) {
      case 'Bronze': return '🥉';
      case 'Silver': return '🥈';
      case 'Gold': return '🥇';
      case 'Platinum': return '💎';
      case 'Diamond': return '💠';
      default: return '🏆';
    }
  };

  return (
    <Card className={styles.profileCard} bordered={false}>
      <div className={styles.profileHeader}>
        <div className={styles.avatarSection}>
          <div className={styles.avatarWrapper}>
            {/* Hiển thị avatar từ user nếu có */}
            <Avatar 
                size={100} 
                src={user?.avatar}
                icon={<UserOutlined />} 
                className={styles.avatar} 
            />
            {isAuthenticated && (
              <div className={styles.verifiedBadge}>
                <CheckCircleOutlined />
              </div>
            )}
          </div>
          <div className={styles.userInfo}>
            <Title level={3} className={styles.userName}>
              {user?.fullName || 'Người dùng'}
            </Title>
            <Space direction="vertical" size={4}>
              <div className={styles.infoItem}>
                <MailOutlined className={styles.infoIcon} />
                <Text type="secondary">{user?.email || 'email@example.com'}</Text>
              </div>
              <div className={styles.infoItem}>
                <CalendarOutlined className={styles.infoIcon} />
                <Text type="secondary">Tham gia {mockStats.joinDate}</Text>
              </div>
            </Space>
          </div>
        </div>

        <div className={styles.badgeSection}>
          <Tag color={getRankColor(mockStats.level)} className={styles.rankBadge}>
            <span className={styles.rankIcon}>{getRankIcon(mockStats.level)}</span>
            <span className={styles.rankText}>{mockStats.level}</span>
          </Tag>
          <Tag color="orange" className={styles.streakBadge}>
            <FireOutlined />
            <span>{mockStats.streak} ngày</span>
          </Tag>
        </div>
      </div>

      <div className={styles.statsSection}>
        <Row gutter={16}>
          <Col span={12}>
            <div className={styles.statItem}>
              <div className={`${styles.statIcon} ${styles.primary}`}>
                <TrophyOutlined />
              </div>
              {/* 2. SỬ DỤNG DỮ LIỆU THẬT */}
              <Statistic
                title="Bài thi đã làm"
                value={totalExams} // <-- Sử dụng biến totalExams
                valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div className={styles.statItem}>
              <div className={`${styles.statIcon} ${styles.warning}`}>
                <FireOutlined />
              </div>
              <Statistic
                title="Chuỗi ngày"
                value={mockStats.streak}
                suffix="ngày"
                valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
              />
            </div>
          </Col>
        </Row>
      </div>
    </Card>
  );
};

// 3. CẬP NHẬT MEMO: So sánh cả totalExams
export default React.memo(UserProfileCard, (prevProps, nextProps) => {
  return (
    prevProps.user?.email === nextProps.user?.email &&
    prevProps.isAuthenticated === nextProps.isAuthenticated &&
    prevProps.totalExams === nextProps.totalExams // <-- Quan trọng: Rerender khi số bài làm thay đổi
  );
});