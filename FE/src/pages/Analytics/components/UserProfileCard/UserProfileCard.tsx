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

interface CurrentUser {
  fullName?: string;
  email?: string;
  role?: string;
}

interface UserProfileCardProps {
  user: CurrentUser | null;
  isAuthenticated?: boolean;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ user, isAuthenticated = true }) => {
  // Mock data for demo - replace with real data from API
  const userStats = {
    streak: 7,
    totalExams: 45,
    level: 'Gold',
    joinDate: '01/2024'
  };

  const getRankColor = (level: string) => {
    const colors: Record<string, string> = {
      'Bronze': '#cd7f32',
      'Silver': '#c0c0c0',
      'Gold': '#ffd700',
      'Platinum': '#e5e4e2',
      'Diamond': '#b9f2ff'
    };
    return colors[level] || '#1890ff';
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
            <Avatar size={100} icon={<UserOutlined />} className={styles.avatar} />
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
                <Text type="secondary">Tham gia {userStats.joinDate}</Text>
              </div>
            </Space>
          </div>
        </div>

        <div className={styles.badgeSection}>
          <Tag color={getRankColor(userStats.level)} className={styles.rankBadge}>
            <span className={styles.rankIcon}>{getRankIcon(userStats.level)}</span>
            <span className={styles.rankText}>{userStats.level}</span>
          </Tag>
          <Tag color="orange" className={styles.streakBadge}>
            <FireOutlined />
            <span>{userStats.streak} ngày</span>
          </Tag>
        </div>
      </div>

      <div className={styles.statsSection}>
        <Row gutter={16}>
          <Col span={12}>
            <div className={styles.statItem}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <TrophyOutlined />
              </div>
              <Statistic
                title="Bài thi đã làm"
                value={userStats.totalExams}
                valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div className={styles.statItem}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <FireOutlined />
              </div>
              <Statistic
                title="Chuỗi ngày"
                value={userStats.streak}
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

// Wrap với React.memo
export default React.memo(UserProfileCard, (prevProps, nextProps) => {
  return (
    prevProps.user?.email === nextProps.user?.email &&
    prevProps.isAuthenticated === nextProps.isAuthenticated
  );
});