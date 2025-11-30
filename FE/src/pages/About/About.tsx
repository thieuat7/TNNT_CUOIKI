import React from 'react';
import { Card, Row, Col, Typography, Timeline, Space } from 'antd';
import {
    RocketOutlined,
    TeamOutlined,
    SafetyOutlined,
    TrophyOutlined,
    CheckCircleOutlined,
    StarOutlined
} from '@ant-design/icons';
import styles from './About.module.css';

const { Title, Paragraph, Text } = Typography;

const About: React.FC = () => {
    return (
        <div className={styles.aboutContainer}>
            {/* Hero Section */}
            <section className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <Title level={1} className={styles.heroTitle}>
                        Về EduTest
                    </Title>
                    <Paragraph className={styles.heroDescription}>
                        Hệ thống thi trắc nghiệm trực tuyến hàng đầu Việt Nam
                    </Paragraph>
                </div>
            </section>

            <div className={styles.contentWrapper}>
                {/* Giới thiệu */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        Giới thiệu về EduTest
                    </Title>
                    <Card className={styles.introCard}>
                        <Paragraph className={styles.paragraph}>
                            <strong>EduTest</strong> là nền tảng thi trắc nghiệm trực tuyến được phát triển với mục tiêu 
                            hỗ trợ học sinh, sinh viên trong việc ôn tập và kiểm tra kiến thức một cách hiệu quả.
                        </Paragraph>
                        <Paragraph className={styles.paragraph}>
                            Với công nghệ hiện đại và giao diện thân thiện, EduTest mang đến trải nghiệm thi cử 
                            chuyên nghiệp, giúp người học nâng cao khả năng và tự tin hơn trong các kỳ thi.
                        </Paragraph>
                    </Card>
                </section>

                {/* Tính năng nổi bật */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        Tính năng Nổi bật
                    </Title>
                    <Row gutter={[24, 24]}>
                        <Col xs={24} md={12} lg={6}>
                            <Card className={styles.featureCard}>
                                <RocketOutlined className={styles.featureIcon} style={{ color: '#667eea' }} />
                                <Title level={4}>Thi trực tuyến</Title>
                                <Text type="secondary">
                                    Thi mọi lúc mọi nơi với giao diện thân thiện, dễ sử dụng
                                </Text>
                            </Card>
                        </Col>
                        <Col xs={24} md={12} lg={6}>
                            <Card className={styles.featureCard}>
                                <CheckCircleOutlined className={styles.featureIcon} style={{ color: '#52c41a' }} />
                                <Title level={4}>Chấm điểm tự động</Title>
                                <Text type="secondary">
                                    Kết quả được chấm ngay lập tức sau khi nộp bài
                                </Text>
                            </Card>
                        </Col>
                        <Col xs={24} md={12} lg={6}>
                            <Card className={styles.featureCard}>
                                <TrophyOutlined className={styles.featureIcon} style={{ color: '#faad14' }} />
                                <Title level={4}>Thống kê chi tiết</Title>
                                <Text type="secondary">
                                    Theo dõi tiến độ học tập qua báo cáo chi tiết
                                </Text>
                            </Card>
                        </Col>
                        <Col xs={24} md={12} lg={6}>
                            <Card className={styles.featureCard}>
                                <SafetyOutlined className={styles.featureIcon} style={{ color: '#ff4d4f' }} />
                                <Title level={4}>Bảo mật cao</Title>
                                <Text type="secondary">
                                    Thông tin được bảo vệ tuyệt đối, an toàn
                                </Text>
                            </Card>
                        </Col>
                    </Row>
                </section>

                {/* Sứ mệnh */}
                <section className={styles.section}>
                    <Row gutter={[48, 48]} align="middle">
                        <Col xs={24} lg={12}>
                            <Title level={2} className={styles.sectionTitle}>
                                Sứ mệnh của chúng tôi
                            </Title>
                            <Paragraph className={styles.paragraph}>
                                EduTest được xây dựng với sứ mệnh mang đến giải pháp học tập hiện đại, 
                                giúp người học tiếp cận kiến thức dễ dàng và nâng cao chất lượng giáo dục.
                            </Paragraph>
                            <Space direction="vertical" size="middle" className={styles.missionList}>
                                <div className={styles.missionItem}>
                                    <StarOutlined className={styles.missionIcon} />
                                    <Text>Cung cấp nền tảng thi trắc nghiệm chất lượng cao</Text>
                                </div>
                                <div className={styles.missionItem}>
                                    <StarOutlined className={styles.missionIcon} />
                                    <Text>Hỗ trợ học sinh rèn luyện kỹ năng làm bài hiệu quả</Text>
                                </div>
                                <div className={styles.missionItem}>
                                    <StarOutlined className={styles.missionIcon} />
                                    <Text>Ứng dụng công nghệ vào giáo dục một cách tối ưu</Text>
                                </div>
                            </Space>
                        </Col>
                        <Col xs={24} lg={12}>
                            <Card className={styles.statsCard}>
                                <Row gutter={[16, 16]}>
                                    <Col span={12}>
                                        <div className={styles.statItem}>
                                            <Title level={2} className={styles.statNumber}>1000+</Title>
                                            <Text type="secondary">Đề thi</Text>
                                        </div>
                                    </Col>
                                    <Col span={12}>
                                        <div className={styles.statItem}>
                                            <Title level={2} className={styles.statNumber}>5000+</Title>
                                            <Text type="secondary">Học viên</Text>
                                        </div>
                                    </Col>
                                    <Col span={12}>
                                        <div className={styles.statItem}>
                                            <Title level={2} className={styles.statNumber}>50000+</Title>
                                            <Text type="secondary">Lượt thi</Text>
                                        </div>
                                    </Col>
                                    <Col span={12}>
                                        <div className={styles.statItem}>
                                            <Title level={2} className={styles.statNumber}>98%</Title>
                                            <Text type="secondary">Hài lòng</Text>
                                        </div>
                                    </Col>
                                </Row>
                            </Card>
                        </Col>
                    </Row>
                </section>

                {/* Lịch sử phát triển */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        Lịch sử Phát triển
                    </Title>
                    <Card className={styles.timelineCard}>
                        <Timeline
                            mode="left"
                            items={[
                                {
                                    label: '2024 Q1',
                                    children: <Text>Ra mắt phiên bản Beta đầu tiên</Text>,
                                    color: 'blue'
                                },
                                {
                                    label: '2024 Q2',
                                    children: <Text>Cải tiến giao diện và thêm tính năng thống kê</Text>,
                                    color: 'green'
                                },
                                {
                                    label: '2024 Q3',
                                    children: <Text>Mở rộng ngân hàng đề thi lên 1000+ đề</Text>,
                                    color: 'orange'
                                },
                                {
                                    label: '2024 Q4',
                                    children: <Text>Ra mắt tính năng thi theo nhóm và xếp hạng</Text>,
                                    color: 'purple'
                                }
                            ]}
                        />
                    </Card>
                </section>

                {/* Đội ngũ */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        <TeamOutlined /> Đội ngũ Phát triển
                    </Title>
                    <Card className={styles.teamCard}>
                        <Paragraph className={styles.paragraph}>
                            EduTest được phát triển bởi đội ngũ kỹ sư và giáo viên nhiệt huyết, 
                            với kinh nghiệm trong lĩnh vực công nghệ giáo dục.
                        </Paragraph>
                        <Paragraph className={styles.paragraph}>
                            Chúng tôi luôn lắng nghe và cải thiện để mang đến trải nghiệm tốt nhất cho người dùng.
                        </Paragraph>
                    </Card>
                </section>
            </div>
        </div>
    );
};

export default About;
