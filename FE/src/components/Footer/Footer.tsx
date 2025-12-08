// Tệp: src/components/Footer/Footer.tsx

import React from 'react';
import { Layout, Row, Col, Space, Typography, Divider } from 'antd';
import { 
    MailOutlined, 
    PhoneOutlined, 
    EnvironmentOutlined,
    FacebookOutlined,
    TwitterOutlined,
    YoutubeOutlined,
    GithubOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const { Footer } = Layout;
const { Title, Text, Paragraph } = Typography;

const AppFooter: React.FC = () => {
    const currentYear = new Date().getFullYear();
    return (
        <Footer className={styles.modernFooter}>
            <div className={styles.footerContainer}>
                {/* Main Footer Content */}
                <Row gutter={[32, 32]} className={styles.footerContent}>
                    {/* About Section */}
                    <Col xs={24} sm={12} md={6}>
                        <div className={styles.footerSection}>
                            <Title level={4} className={styles.sectionTitle}>
                                EduTest
                            </Title>
                            <Paragraph className={styles.aboutText}>
                                Hệ thống thi trắc nghiệm trực tuyến hàng đầu, 
                                mang đến trải nghiệm học tập hiện đại và hiệu quả.
                            </Paragraph>
                            <Space size="middle" className={styles.socialIcons}>
                                <a href="https://www.facebook.com/thieu.qt.05" className={styles.socialLink}>
                                    <FacebookOutlined />
                                </a>
                                <a href="#" className={styles.socialLink}>
                                    <TwitterOutlined />
                                </a>
                                <a href="#" className={styles.socialLink}>
                                    <YoutubeOutlined />
                                </a>
                                <a href="#" className={styles.socialLink}>
                                    <GithubOutlined />
                                </a>
                            </Space>
                        </div>
                    </Col>

                    {/* Quick Links */}
                    <Col xs={24} sm={12} md={6}>
                        <div className={styles.footerSection}>
                            <Title level={4} className={styles.sectionTitle}>
                                Liên kết nhanh
                            </Title>
                            <ul className={styles.linkList}>
                                <li><Link to="/">Trang chủ</Link></li>
                                <li><Link to="/exam">Danh sách Thi</Link></li>
                                <li><Link to="/about">Giới thiệu</Link></li>
                                <li><Link to="/guide">Hướng dẫn</Link></li>
                                <li><Link to="/faq">Câu hỏi thường gặp</Link></li>
                            </ul>
                        </div>
                    </Col>

                    {/* Support */}
                    <Col xs={24} sm={12} md={6}>
                        <div className={styles.footerSection}>
                            <Title level={4} className={styles.sectionTitle}>
                                Hỗ trợ
                            </Title>
                            <ul className={styles.linkList}>
                                <li><Link to="/contact">Liên hệ</Link></li>
                                <li><Link to="/terms">Điều khoản sử dụng</Link></li>
                                <li><Link to="/privacy">Chính sách bảo mật</Link></li>
                                <li><Link to="/help">Trung tâm trợ giúp</Link></li>
                            </ul>
                        </div>
                    </Col>

                    {/* Contact Info */}
                    <Col xs={24} sm={12} md={6}>
                        <div className={styles.footerSection}>
                            <Title level={4} className={styles.sectionTitle}>
                                Liên hệ
                            </Title>
                            <Space direction="vertical" size="middle" className={styles.contactInfo}>
                                <Text className={styles.contactItem}>
                                    <EnvironmentOutlined className={styles.contactIcon} />
                                    123 Đường ABC, Quận XYZ, TP.HCM
                                </Text>
                                <Text className={styles.contactItem}>
                                    <PhoneOutlined className={styles.contactIcon} />
                                    <a href="tel:+84123456789">+84 123 456 789</a>
                                </Text>
                                <Text className={styles.contactItem}>
                                    <MailOutlined className={styles.contactIcon} />
                                    <a href="mailto:support@edutest.com">support@edutest.com</a>
                                </Text>
                            </Space>
                        </div>
                    </Col>
                </Row>

                <Divider className={styles.divider} />

                {/* Bottom Bar */}
                <div className={styles.footerBottom}>
                    <Text className={styles.copyright}>
                        © {currentYear} EduTest. Được phát triển bởi Nhóm Apha.
                    </Text>
                </div>
            </div>
        </Footer>
    );
};

export default AppFooter;