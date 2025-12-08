import React, { useState, useEffect } from 'react';
import { 
    Card, 
    Row, 
    Col, 
    Button, 
    Typography, 
    Space, 
    Input,
    Tabs,
    Tag,
    Statistic
} from 'antd';
import { 
    FileTextOutlined, 
    TrophyOutlined,
    RightOutlined,
    SearchOutlined,
    BookOutlined,
    RocketOutlined,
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
            {/* Background Decor Elements */}
            <div className={styles.bgShape1}></div>
            <div className={styles.bgShape2}></div>

            {/* Hero Section */}
            <section className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <Tag color="cyan" className={styles.heroBadge}>✨ Nền tảng ôn thi số 1</Tag>
                    <Title level={1} className={styles.heroTitle}>
                        Chinh phục tri thức
                        <br />
                        <span className={styles.highlightText}>Vươn tới tương lai</span>
                    </Title>
                    <Paragraph className={styles.heroDescription}>
                        Hệ thống thi trắc nghiệm trực tuyến thông minh, giúp bạn rèn luyện kỹ năng, 
                        thử sức với hàng ngàn đề thi và nhận kết quả phân tích chi tiết ngay lập tức.
                    </Paragraph>
                    
                    <div className={styles.searchWrapper}>
                         <Search
                            placeholder="Bạn muốn ôn thi môn gì hôm nay?"
                            allowClear
                            enterButton={<Button type="primary" icon={<SearchOutlined />}>Tìm kiếm</Button>}
                            size="large"
                            onSearch={handleSearch}
                            onChange={(e) => handleSearch(e.target.value)}
                            className={styles.mainSearch}
                        />
                    </div>

                    <Space size="middle" className={styles.heroButtons}>
                        {!isAuthenticated && (
                             <Button 
                                type="primary" 
                                size="large" 
                                className={styles.primaryBtn}
                                onClick={() => navigate('/login')}
                            >
                                Bắt đầu ngay
                            </Button>
                        )}
                        <Button 
                            size="large" 
                            className={styles.secondaryBtn}
                            icon={<BookOutlined />}
                            onClick={() => navigate('/exams')}
                        >
                            Khám phá đề thi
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
                                <div className={`${styles.statIcon} ${styles.primary}`}>
                                    <FileTextOutlined />
                                </div>
                                <Statistic
                                    title="Đề thi có sẵn"
                                    value={totalExams}
                                    valueStyle={{ color: '#059669', fontWeight: 'bold' }}
                                />
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card className={styles.statCard} bordered={false}>
                            <div className={styles.statCardContent}>
                                <div className={`${styles.statIcon} ${styles.success}`}>
                                    <BookOutlined />
                                </div>
                                <Statistic
                                    title="Tổng câu hỏi"
                                    value={totalQuestions}
                                    valueStyle={{ color: '#0891b2', fontWeight: 'bold' }}
                                />
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card className={styles.statCard} bordered={false}>
                            <div className={styles.statCardContent}>
                                <div className={`${styles.statIcon} ${styles.warning}`}>
                                    <TrophyOutlined />
                                </div>
                                <Statistic
                                    title={isAuthenticated ? 'Chào mừng' : 'Đăng nhập'}
                                    value={isAuthenticated ? currentUser?.fullName || 'User' : 'Khách'}
                                    valueStyle={{ color: '#64748b', fontWeight: 'bold', fontSize: '18px' }}
                                />
                            </div>
                        </Card>
                    </Col>
                </Row>
            </section>

            {/* Features Section */}
            <section className={styles.featuresSection}>
                <div className={styles.sectionHeaderCentered}>
                    <Title level={2}>Tại sao chọn chúng tôi?</Title>
                    <div className={styles.titleUnderline}></div>
                </div>
                <Row gutter={[32, 32]}>
                    <Col xs={24} md={8}>
                        <Card className={styles.featureCard} bordered={false}>
                            <div className={styles.featureIconWrapper}>
                                <div className={styles.featureIcon}>🎯</div>
                                <div className={styles.blob}></div>
                            </div>
                            <Title level={4}>Đề thi đa dạng</Title>
                            <Paragraph type="secondary">
                                Ngân hàng đề thi phong phú, bao phủ nhiều môn học và cấp độ từ cơ bản đến nâng cao.
                            </Paragraph>
                        </Card>
                    </Col>
                    <Col xs={24} md={8}>
                        <Card className={styles.featureCard} bordered={false}>
                            <div className={styles.featureIconWrapper}>
                                <div className={styles.featureIcon}>📊</div>
                                <div className={styles.blob} style={{background: '#e0f2fe'}}></div>
                            </div>
                            <Title level={4}>Phân tích chi tiết</Title>
                            <Paragraph type="secondary">
                                Hệ thống tự động chấm điểm và phân tích điểm mạnh, điểm yếu giúp bạn cải thiện kiến thức.
                            </Paragraph>
                        </Card>
                    </Col>
                    <Col xs={24} md={8}>
                        <Card className={styles.featureCard} bordered={false}>
                            <div className={styles.featureIconWrapper}>
                                <div className={styles.featureIcon}>⚡</div>
                                <div className={styles.blob} style={{background: '#fef3c7'}}></div>
                            </div>
                            <Title level={4}>Giao diện hiện đại</Title>
                            <Paragraph type="secondary">
                                Tối ưu hóa trải nghiệm người dùng trên mọi thiết bị, giúp việc ôn thi trở nên thú vị hơn.
                            </Paragraph>
                        </Card>
                    </Col>
                </Row>
            </section>

            {/* Exams Section */}
            <section className={styles.examsSection}>
                <div className={styles.examHeaderRow}>
                    <div>
                        <Title level={2} className={styles.sectionTitle}>
                            Đề thi nổi bật
                        </Title>
                        <Paragraph type="secondary">
                            Lựa chọn đề thi phù hợp với nhu cầu của bạn
                        </Paragraph>
                    </div>
                    
                    <Tabs 
                        defaultActiveKey="all" 
                        onChange={handleTabChange}
                        className={styles.modernTabs}
                        items={[
                            { key: 'all', label: 'Tất cả' },
                            { key: 'popular', label: 'Phổ biến nhất' },
                            { key: 'new', label: 'Mới nhất' }
                        ]}
                    />
                </div>

                <div className={styles.gridWrapper}>
                    <ExamGrid 
                        exams={filteredExams}
                        loading={loading}
                        error={error}
                        onStartExam={handleStartExam}
                    />
                </div>

                {!loading && !error && filteredExams.length > 0 && (
                    <div className={styles.viewAllWrapper}>
                        <Button 
                            size="large"
                            onClick={() => navigate('/exams')}
                            className={styles.viewAllBtn}
                        >
                            Xem kho đề thi <RightOutlined />
                        </Button>
                    </div>
                )}
            </section>

            {/* CTA Section */}
            {!isAuthenticated && (
                <section className={styles.ctaSection}>
                    <div className={styles.ctaContent}>
                        <div className={styles.ctaText}>
                            <Title level={2} style={{ color: 'white', margin: 0 }}>
                                Sẵn sàng bứt phá điểm số?
                            </Title>
                            <Paragraph style={{ color: 'rgba(255,255,255,0.9)', marginTop: 12, fontSize: 16 }}>
                                Tham gia cộng đồng hàng ngàn học viên đang ôn luyện mỗi ngày.
                            </Paragraph>
                        </div>
                        <Button 
                            type="primary" 
                            size="large"
                            icon={<RocketOutlined />}
                            onClick={() => navigate('/register')}
                            className={styles.ctaButton}
                        >
                            Đăng ký miễn phí ngay
                        </Button>
                    </div>
                    {/* Decorative circles */}
                    <div className={styles.circle1}></div>
                    <div className={styles.circle2}></div>
                </section>
            )}
        </div>
    );
};

export default Home;