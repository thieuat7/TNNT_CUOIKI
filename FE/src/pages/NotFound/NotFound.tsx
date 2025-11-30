import React from 'react';
import { Button, Space, Typography } from 'antd';
import { HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styles from './NotFound.module.css';

const { Title, Text } = Typography;

const NotFound: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className={styles.notFoundContainer}>
            <div className={styles.content}>
                {/* 404 Animation */}
                <div className={styles.errorCode}>
                    <span className={styles.digit}>4</span>
                    <span className={styles.digit}>0</span>
                    <span className={styles.digit}>4</span>
                </div>

                {/* Message */}
                <Title level={2} className={styles.title}>
                    Oops! Trang không tồn tại
                </Title>
                <Text className={styles.description}>
                    Trang bạn đang tìm kiếm có thể đã bị xóa, đổi tên hoặc tạm thời không khả dụng.
                </Text>

                {/* Actions */}
                <Space size="large" className={styles.actions}>
                    <Button 
                        size="large"
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate(-1)}
                        className={styles.backBtn}
                    >
                        Quay lại
                    </Button>
                    <Button 
                        type="primary"
                        size="large"
                        icon={<HomeOutlined />}
                        onClick={() => navigate('/')}
                        className={styles.homeBtn}
                    >
                        Trang chủ
                    </Button>
                </Space>

                {/* Decorative Elements */}
                <div className={styles.decorations}>
                    <div className={styles.circle}></div>
                    <div className={styles.circle}></div>
                    <div className={styles.circle}></div>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
