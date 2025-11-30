// src/pages/Home/Home.tsx
import React, { useState, useEffect } from 'react';
import { 
    Card, 
    Row, 
    Col, 
    Button, 
    Typography, 
    Space, 
    Statistic, 
    Input,
    Tabs
} from 'antd';
import { 
    FileTextOutlined, 
    TrophyOutlined,
    RightOutlined,
    SearchOutlined,
    BookOutlined,
    FireOutlined,
    RocketOutlined,
    StarOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useExam } from '@hooks/useExam';
import { Exam } from '@app-types/exam';
import ExamGrid from '../../components/Exam/ExamGrid';
import styles from './Home.module.css';

const { Title, Paragraph } = Typography;
const { Search } = Input;

const Home: React.FC = () => {
    const navigate = useNavigate();
    const { currentUser, isAuthenticated } = useAuth();
    const { exams, loading, error, handleStartExam } = useExam();
    
    const [filteredExams, setFilteredExams] = useState<Exam[]>([]);
    const [searchText, setSearchText] = useState<string>('');
    const [activeTab, setActiveTab] = useState<string>('all');
    
    useEffect(() => {
        if (!Array.isArray(exams)) {
            setFilteredExams([]);
            return;
        }

        let tempFiltered = [...exams];

        if (searchText) {
            tempFiltered = tempFiltered.filter(exam =>
                exam.name.toLowerCase().includes(searchText.toLowerCase()) ||
                exam.subject?.toLowerCase().includes(searchText.toLowerCase())
            );
        }

        if (activeTab === 'new') {
            tempFiltered.sort((a, b) => 
                new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()
            );
        } else if (activeTab === 'popular') {
            tempFiltered.sort((a, b) => (b.totalQuestions || 0) - (a.totalQuestions || 0));
        }
        
        setFilteredExams(tempFiltered);
    }, [exams, searchText, activeTab]);

    const handleSearch = (value: string) => {
        setSearchText(value);
    };

    const handleTabChange = (key: string) => {
        setActiveTab(key);
    };

    const totalExams = Array.isArray(exams) ? exams.length : 0;
    const totalQuestions = Array.isArray(exams)
        ? exams.reduce((sum, exam) => sum + (exam.totalQuestions || 0), 0)
        : 0;

    return (
        <div className={styles.homeContainer}>
            {/* Hero Section */}
            <section className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <Title level={1} className={styles.heroTitle}>
                        Nền tảng thi trực tuyến
                        <br />
                        <span className={styles.highlightText}>Thông minh & Hiện đại</span>
                    </Title>
                    <Paragraph className={styles.heroDescription}>
                        Hệ thống thi trực tuyến với đề thi chất lượng cao,
                        giúp bạn rèn luyện kỹ năng và đạt kết quả tốt nhất.
                    </Paragraph>
                    <Space size="large" className={styles.heroButtons}>
                        <Button 
                            type="primary" 
                            size="large" 
                            icon={<RocketOutlined />}
                            onClick={() => navigate(isAuthenticated ? '/exams' : '/login')}
                            className={styles.primaryBtn}
                        >
                            {isAuthenticated ? 'Bắt đầu thi' : 'Đăng nhập ngay'}
                        </Button>
                        <Button 
                            size="large" 
                            icon={<BookOutlined />}
                            onClick={() => navigate('/exams')}
                            className={styles.secondaryBtn}
                        >
                            Xem đề thi
                        </Button>
                    </Space>
                </div>
            </section>

            {/* Stats Section */}
            <section className={styles.statsSection}>
                <Row gutter={[24, 24]}>
                    <Col xs={24} sm={12} lg={8}>
                        <Card className={styles.statCard} bordered={false}>
                            <div className={styles.statCardContent}>
                                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                    <FileTextOutlined />
                                </div>
                                <Statistic
                                    title="Đề thi có sẵn"
                                    value={totalExams}
                                    valueStyle={{ color: '#667eea', fontWeight: 'bold' }}
                                />
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card className={styles.statCard} bordered={false}>
                            <div className={styles.statCardContent}>
                                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                                    <BookOutlined />
                                </div>
                                <Statistic
                                    title="Tổng câu hỏi"
                                    value={totalQuestions}
                                    valueStyle={{ color: '#f093fb', fontWeight: 'bold' }}
                                />
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card className={styles.statCard} bordered={false}>
                            <div className={styles.statCardContent}>
                                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                                    <TrophyOutlined />
                                </div>
                                <Statistic
                                    title={isAuthenticated ? 'Chào mừng' : 'Đăng nhập'}
                                    value={isAuthenticated ? currentUser?.fullName || 'User' : 'Khách'}
                                    valueStyle={{ color: '#43e97b', fontWeight: 'bold', fontSize: '18px' }}
                                />
                            </div>
                        </Card>
                    </Col>
                </Row>
            </section>

            {/* Features Section */}
            <section className={styles.featuresSection}>
                <Title level={2} className={styles.sectionTitle}>
                    Tính năng nổi bật
                </Title>
                <Row gutter={[24, 24]}>
                    <Col xs={24} md={8}>
                        <Card className={styles.featureCard} hoverable>
                            <div className={styles.featureIcon}>🎯</div>
                            <Title level={4}>Đề thi đa dạng</Title>
                            <Paragraph type="secondary">
                                Nhiều đề thi chất lượng theo từng môn học và cấp độ
                            </Paragraph>
                        </Card>
                    </Col>
                    <Col xs={24} md={8}>
                        <Card className={styles.featureCard} hoverable>
                            <div className={styles.featureIcon}>📊</div>
                            <Title level={4}>Kết quả chi tiết</Title>
                            <Paragraph type="secondary">
                                Xem điểm số và phân tích câu trả lời ngay sau khi hoàn thành
                            </Paragraph>
                        </Card>
                    </Col>
                    <Col xs={24} md={8}>
                        <Card className={styles.featureCard} hoverable>
                            <div className={styles.featureIcon}>⚡</div>
                            <Title level={4}>Giao diện thân thiện</Title>
                            <Paragraph type="secondary">
                                Trải nghiệm thi cử mượt mà và dễ sử dụng
                            </Paragraph>
                        </Card>
                    </Col>
                </Row>
            </section>

            {/* Exams Section */}
            <section className={styles.examsSection}>
                <div className={styles.sectionHeader}>
                    <div>
                        <Title level={2} className={styles.sectionTitle}>
                            <BookOutlined /> Đề thi
                        </Title>
                        <Paragraph type="secondary">
                            Danh sách các đề thi có sẵn
                        </Paragraph>
                    </div>
                    <Search
                        placeholder="Tìm kiếm đề thi..."
                        allowClear
                        enterButton={<SearchOutlined />}
                        size="large"
                        onSearch={handleSearch}
                        onChange={(e) => handleSearch(e.target.value)}
                        style={{ maxWidth: 500 }}
                        className={styles.searchBox}
                    />
                </div>

                <Tabs 
                    defaultActiveKey="all" 
                    onChange={handleTabChange}
                    className={styles.examTabs}
                    items={[
                        { 
                            key: 'all', 
                            label: (
                                <span>
                                    <FireOutlined /> Tất cả ({totalExams})
                                </span>
                            )
                        },
                        { 
                            key: 'popular', 
                            label: (
                                <span>
                                    <StarOutlined /> Phổ biến
                                </span>
                            )
                        },
                        { 
                            key: 'new', 
                            label: (
                                <span>
                                    <RocketOutlined /> Mới nhất
                                </span>
                            )
                        }
                    ]}
                />

                <ExamGrid 
                    exams={filteredExams}
                    loading={loading}
                    error={error}
                    onStartExam={handleStartExam}
                />

                {!loading && !error && filteredExams.length > 0 && (
                    <div className={styles.viewAllWrapper}>
                        <Button 
                            type="primary" 
                            size="large"
                            onClick={() => navigate('/exams')}
                            className={styles.viewAllBtn}
                        >
                            Xem tất cả
                            <RightOutlined />
                        </Button>
                    </div>
                )}
            </section>

            {/* CTA Section */}
            {!isAuthenticated && (
                <section className={styles.ctaSection}>
                    <Card className={styles.ctaCard} bordered={false}>
                        <Row align="middle" gutter={[24, 24]}>
                            <Col xs={24} md={16}>
                                <Title level={2} style={{ color: 'white', marginBottom: 16 }}>
                                    Bắt đầu hành trình học tập của bạn
                                </Title>
                                <Paragraph style={{ color: 'rgba(255,255,255,0.85)', fontSize: '16px' }}>
                                    Đăng ký ngay để truy cập đầy đủ các tính năng
                                </Paragraph>
                            </Col>
                            <Col xs={24} md={8} style={{ textAlign: 'right' }}>
                                <Button 
                                    type="primary" 
                                    size="large"
                                    icon={<RocketOutlined />}
                                    onClick={() => navigate('/register')}
                                    className={styles.ctaButton}
                                >
                                    Đăng ký miễn phí
                                </Button>
                            </Col>
                        </Row>
                    </Card>
                </section>
            )}
        </div>
    );
};

export default Home;