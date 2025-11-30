import React, { useState, useEffect } from 'react'
import {
  Layout,
  Row,
  Col,
  Button,
  Space,
  Tag,
  Typography,
  message,
  Progress,
} from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  TrophyOutlined,
  DownloadOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { StatCard, ChartCard } from '../../components/Admin';
import styles from './AdminDashboard.module.css';

const { Header, Content } = Layout;
const { Title } = Typography;

interface DashboardStats {
  totalStudents: number;
  totalExams: number;
  totalQuestions: number;
  totalAttempts: number;
  studentGrowth: number;
  examGrowth: number;
  averageScore: number;
  passRate: number;
}

const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalExams: 0,
    totalQuestions: 0,
    totalAttempts: 0,
    studentGrowth: 0,
    examGrowth: 0,
    averageScore: 0,
    passRate: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      setStats({
        totalStudents: 15,
        totalExams: 10,
        totalQuestions: 3000,
        totalAttempts: 5680,
        studentGrowth: 12.5,
        examGrowth: 8.3,
        averageScore: 75.5,
        passRate: 82.3
      });

      message.success('Tải dữ liệu thành công');
    } catch (error) {
      message.error('Không thể tải dữ liệu dashboard');
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout className={styles.adminLayout}>
      <Header className={styles.adminHeader}>
        <div className={styles.headerContent}>
          <Title level={3} className={styles.headerTitle}>
            <TrophyOutlined /> Quản trị hệ thống
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchDashboardData}>
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
            >
              Xuất báo cáo
            </Button>
          </Space>
        </div>
      </Header>

      <Content className={styles.adminContent}>
        {/* Statistics Cards */}
        <Row gutter={[16, 16]} className={styles.statsRow}>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Tổng học sinh"
              value={stats.totalStudents}
              prefix={<UserOutlined />}
              trend={{
                value: stats.studentGrowth,
                isPositive: stats.studentGrowth > 0
              }}
              color="#3f8600"
              loading={loading}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Tổng đề thi"
              value={stats.totalExams}
              prefix={<FileTextOutlined />}
              trend={{
                value: stats.examGrowth,
                isPositive: stats.examGrowth > 0
              }}
              color="#1890ff"
              loading={loading}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Tổng câu hỏi"
              value={stats.totalQuestions}
              prefix={<QuestionCircleOutlined />}
              color="#cf1322"
              loading={loading}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Lượt thi"
              value={stats.totalAttempts}
              prefix={<TrophyOutlined />}
              color="#faad14"
              loading={loading}
            />
          </Col>
        </Row>

        {/* Performance Metrics */}
        <Row gutter={[16, 16]} className={styles.metricsRow}>
          <Col xs={24} lg={12}>
            <ChartCard
              title="Điểm trung bình"
              extra={<Tag color="blue">Tháng này</Tag>}
              loading={loading}
              height={250}
            >
              <Progress
                type="dashboard"
                percent={stats.averageScore}
                format={(percent) => `${percent} điểm`}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068'
                }}
              />
            </ChartCard>
          </Col>
          <Col xs={24} lg={12}>
            <ChartCard
              title="Tỷ lệ đạt"
              extra={<Tag color="green">Tháng này</Tag>}
              loading={loading}
              height={250}
            >
              <Progress
                type="dashboard"
                percent={stats.passRate}
                format={(percent) => `${percent}%`}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068'
                }}
              />
            </ChartCard>
          </Col>
        </Row>

        {/* Data Tables */}

      </Content>
    </Layout>
  );
};

export default AdminDashboard;
