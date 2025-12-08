import React from 'react';
import { Card, Steps, Typography, Collapse, Space, Tag, Alert } from 'antd';
import {
    UserAddOutlined,
    LoginOutlined,
    FileSearchOutlined,
    EditOutlined,
    CheckCircleOutlined,
    BarChartOutlined,
    QuestionCircleOutlined
} from '@ant-design/icons';
import styles from './Guide.module.css';

const { Title, Paragraph, Text } = Typography;
const { Panel } = Collapse;

const Guide: React.FC = () => {
    const steps = [
        {
            title: 'Đăng ký tài khoản',
            icon: <UserAddOutlined />,
            description: 'Tạo tài khoản miễn phí để bắt đầu'
        },
        {
            title: 'Chọn đề thi',
            icon: <FileSearchOutlined />,
            description: 'Tìm kiếm và chọn đề thi phù hợp'
        },
        {
            title: 'Làm bài thi',
            icon: <EditOutlined />,
            description: 'Hoàn thành bài thi trong thời gian quy định'
        },
        {
            title: 'Xem kết quả',
            icon: <CheckCircleOutlined />,
            description: 'Nhận kết quả ngay lập tức sau khi nộp bài'
        }
    ];

    return (
        <div className={styles.guideContainer}>
            {/* Hero */}
            <section className={styles.heroSection}>
                <div className={styles.heroContent}>
                    <Title level={1} className={styles.heroTitle}>
                        📚 Hướng dẫn sử dụng
                    </Title>
                    <Paragraph className={styles.heroDescription}>
                        Tất cả những gì bạn cần biết để sử dụng EduTest hiệu quả
                    </Paragraph>
                </div>
            </section>

            <div className={styles.contentWrapper}>
                {/* Quick Start */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        Bắt đầu Nhanh
                    </Title>
                    <Card className={styles.stepsCard}>
                        <Steps
                            current={-1}
                            items={steps.map(step => ({
                                title: step.title,
                                description: step.description,
                                icon: step.icon
                            }))}
                            responsive
                        />
                    </Card>
                </section>

                {/* Chi tiết từng bước */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        Hướng dẫn Chi tiết
                    </Title>
                    
                    <Collapse 
                        defaultActiveKey={['1']} 
                        className={styles.collapse}
                        expandIconPosition="end"
                    >
                        <Panel 
                            header={
                                <Space>
                                    <UserAddOutlined className={styles.panelIcon} />
                                    <Text strong>1. Đăng Ký Tài khoản</Text>
                                </Space>
                            } 
                            key="1"
                        >
                            <div className={styles.panelContent}>
                                <Paragraph>
                                    <strong>Bước 1:</strong> Nhấn vào nút <Tag color="blue">Đăng ký</Tag> ở góc trên bên phải
                                </Paragraph>
                                <Paragraph>
                                    <strong>Bước 2:</strong> Điền đầy đủ thông tin:
                                </Paragraph>
                                <ul>
                                    <li>Họ và tên</li>
                                    <li>Email (dùng để đăng nhập)</li>
                                    <li>Số điện thoại (không bắt buộc)</li>
                                    <li>Mật khẩu (tối thiểu 6 ký tự)</li>
                                </ul>
                                <Paragraph>
                                    <strong>Bước 3:</strong> Đồng ý với điều khoản sử dụng và nhấn <Tag color="green">Đăng ký</Tag>
                                </Paragraph>
                                <Alert 
                                    message="Lưu ý" 
                                    description="Hãy nhớ mật khẩu của bạn để đăng nhập lần sau!"
                                    type="warning" 
                                    showIcon 
                                />
                            </div>
                        </Panel>

                        <Panel 
                            header={
                                <Space>
                                    <LoginOutlined className={styles.panelIcon} />
                                    <Text strong>2. Đăng Nhập</Text>
                                </Space>
                            } 
                            key="2"
                        >
                            <div className={styles.panelContent}>
                                <Paragraph>
                                    <strong>Bước 1:</strong> Nhấn vào nút <Tag color="blue">Đăng nhập</Tag>
                                </Paragraph>
                                <Paragraph>
                                    <strong>Bước 2:</strong> Nhập email và mật khẩu đã đăng ký
                                </Paragraph>
                                <Paragraph>
                                    <strong>Bước 3:</strong> Có thể chọn "Ghi nhớ đăng nhập" để không phải đăng nhập lại
                                </Paragraph>
                                <Alert 
                                    message="Quên mật khẩu?" 
                                    description="Nhấn vào 'Quên mật khẩu?' để được hỗ trợ khôi phục"
                                    type="info" 
                                    showIcon 
                                />
                            </div>
                        </Panel>

                        <Panel 
                            header={
                                <Space>
                                    <FileSearchOutlined className={styles.panelIcon} />
                                    <Text strong>3. Tìm Kiếm Và Chọn Đề Thi</Text>
                                </Space>
                            } 
                            key="3"
                        >
                            <div className={styles.panelContent}>
                                <Paragraph>
                                    <strong>Cách 1: Từ trang chủ</strong>
                                </Paragraph>
                                <ul>
                                    <li>Xem danh sách đề thi nổi bật</li>
                                    <li>Sử dụng thanh tìm kiếm để tìm đề thi theo tên</li>
                                    <li>Lọc theo tab: Tất cả, Phổ biến, Mới nhất</li>
                                </ul>
                                <Paragraph>
                                    <strong>Cách 2: Từ trang Danh sách Thi</strong>
                                </Paragraph>
                                <ul>
                                    <li>Nhấn vào "Danh sách Thi" trên thanh menu</li>
                                    <li>Lọc theo môn học và thời gian</li>
                                    <li>Sắp xếp theo tên, thời gian hoặc số câu hỏi</li>
                                </ul>
                                <Alert 
                                    message="Mẹo" 
                                    description="Xem số câu hỏi và thời gian làm bài để chọn đề phù hợp với thời gian của bạn"
                                    type="success" 
                                    showIcon 
                                />
                            </div>
                        </Panel>

                        <Panel 
                            header={
                                <Space>
                                    <EditOutlined className={styles.panelIcon} />
                                    <Text strong>4. Làm Bài Thi</Text>
                                </Space>
                            } 
                            key="4"
                        >
                            <div className={styles.panelContent}>
                                <Paragraph>
                                    <strong>Giao diện Làm Bài:</strong>
                                </Paragraph>
                                <ul>
                                    <li><strong>Timer:</strong> Đếm ngược thời gian còn lại ở góc trên</li>
                                    <li><strong>Câu hỏi:</strong> Hiển thị từng câu hỏi với 4 đáp án A, B, C, D</li>
                                    <li><strong>Navigation:</strong> Danh sách câu hỏi bên phải để nhảy nhanh</li>
                                    <li><strong>Progress bar:</strong> Hiển thị tiến độ hoàn thành</li>
                                </ul>
                                <Paragraph>
                                    <strong>Các nút điều khiển:</strong>
                                </Paragraph>
                                <ul>
                                    <li><Tag color="blue">Câu trước</Tag> - Quay lại câu trước đó</li>
                                    <li><Tag color="blue">Câu sau</Tag> - Chuyển sang câu tiếp theo</li>
                                    <li><Tag color="red">Nộp bài</Tag> - Hoàn thành và nộp bài thi</li>
                                </ul>
                                <Alert 
                                    message="Quan trọng!" 
                                    description="Hãy kiểm tra kỹ đáp án trước khi nộp bài. Sau khi nộp bạn không thể sửa lại."
                                    type="error" 
                                    showIcon 
                                />
                            </div>
                        </Panel>

                        <Panel 
                            header={
                                <Space>
                                    <CheckCircleOutlined className={styles.panelIcon} />
                                    <Text strong>5. Xem Kết Quả</Text>
                                </Space>
                            } 
                            key="5"
                        >
                            <div className={styles.panelContent}>
                                <Paragraph>
                                    Sau khi nộp bài, hệ thống sẽ tự động chấm điểm và hiển thị:
                                </Paragraph>
                                <ul>
                                    <li><strong>Điểm số:</strong> Thang điểm 10</li>
                                    <li><strong>Số câu đúng/sai:</strong> Chi tiết từng câu</li>
                                    <li><strong>Thời gian làm bài:</strong> So với thời gian quy định</li>
                                    <li><strong>Phân tích:</strong> Biểu đồ tỷ lệ đúng/sai</li>
                                </ul>
                                <Paragraph>
                                    Kết quả sẽ được lưu vào <Tag color="purple">Lịch sử thi</Tag> để bạn xem lại bất cứ lúc nào.
                                </Paragraph>
                            </div>
                        </Panel>

                        <Panel 
                            header={
                                <Space>
                                    <BarChartOutlined className={styles.panelIcon} />
                                    <Text strong>6. Theo Dõi Tiến Độ</Text>
                                </Space>
                            } 
                            key="6"
                        >
                            <div className={styles.panelContent}>
                                <Paragraph>
                                    <strong>Trang Lịch sử Thi:</strong>
                                </Paragraph>
                                <ul>
                                    <li>Xem tất cả bài thi đã làm</li>
                                    <li>Lọc theo môn học và thời gian</li>
                                    <li>Xem chi tiết kết quả từng bài</li>
                                    <li>Thống kê điểm trung bình, tỷ lệ đạt</li>
                                </ul>
                                <Paragraph>
                                    <strong>Trang Hồ sơ:</strong>
                                </Paragraph>
                                <ul>
                                    <li>Thống kê tổng quan thành tích</li>
                                    <li>Cập nhật thông tin cá nhân</li>
                                    <li>Xem điểm cao nhất đạt được</li>
                                </ul>
                            </div>
                        </Panel>
                    </Collapse>
                </section>

                {/* FAQ */}
                <section className={styles.section}>
                    <Title level={2} className={styles.sectionTitle}>
                        <QuestionCircleOutlined /> Câu hỏi Thường gặp
                    </Title>
                    <Collapse className={styles.collapse}>
                        <Panel header="Có mất phí khi sử dụng EduTest không?" key="faq1">
                            <Paragraph>
                                Không, EduTest hoàn toàn miễn phí cho tất cả người dùng. 
                                Bạn có thể thi không giới hạn số lần.
                            </Paragraph>
                        </Panel>
                        <Panel header="Tôi có thể xem lại đáp án sau khi thi không?" key="faq2">
                            <Paragraph>
                                Hiện tại chỉ hiển thị kết quả tổng quan (điểm số, số câu đúng/sai). 
                                Tính năng xem chi tiết đáp án đang được phát triển.
                            </Paragraph>
                        </Panel>
                        <Panel header="Nếu hết giờ mà chưa làm xong thì sao?" key="faq3">
                            <Paragraph>
                                Hệ thống sẽ tự động nộp bài và chấm điểm dựa trên những câu đã trả lời. 
                                Các câu chưa làm sẽ được tính là sai.
                            </Paragraph>
                        </Panel>
                        <Panel header="Tôi có thể làm lại bài thi không?" key="faq4">
                            <Paragraph>
                                Có, bạn có thể làm lại bất kỳ đề thi nào nhiều lần. 
                                Mỗi lần làm sẽ được lưu riêng trong lịch sử thi.
                            </Paragraph>
                        </Panel>
                    </Collapse>
                </section>

                {/* Liên hệ hỗ trợ */}
                <section className={styles.section}>
                    <Card className={styles.supportCard}>
                        <Title level={3} style={{ textAlign: 'center', color: '#fff' }}>
                            Cần thêm trợ giúp?
                        </Title>
                        <Paragraph style={{ textAlign: 'center', color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>
                            Liên hệ với chúng tôi qua email: <strong>support@edutest.com</strong>
                        </Paragraph>
                    </Card>
                </section>
            </div>
        </div>
    );
};

export default Guide;
