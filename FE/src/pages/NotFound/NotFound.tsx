import React from 'react';
import { Button, Typography } from 'antd';
import { HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styles from './NotFound.module.css';

const { Title, Text } = Typography;

const NotFound: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className={styles.container}>
            {/* Background Blobs (Updated Colors) */}
            <div className={styles.backgroundShapes}>
                <div className={`${styles.shape} ${styles.shape1}`}></div>
                <div className={`${styles.shape} ${styles.shape2}`}></div>
                <div className={`${styles.shape} ${styles.shape3}`}></div>
            </div>

            {/* Glass Card */}
            <div className={styles.glassCard}>
                <div className={styles.content}>
                    <div className={styles.errorCode}>
                        404
                    </div>
                    
                    <Title level={2} className={styles.title}>
                        Ôi! Trang này đi lạc vào rừng rồi.
                    </Title>
                    
                    <Text className={styles.description}>
                        Có vẻ như đường dẫn bạn tìm kiếm đã mọc rêu phong hoặc bị che khuất. Hãy thử quay lại lối cũ nhé.
                    </Text>

                    <div className={styles.actions}>
                        <Button 
                            size="large"
                            icon={<ArrowLeftOutlined />}
                            onClick={() => navigate(-1)}
                            className={styles.ghostBtn}
                        >
                            Quay lại lối cũ
                        </Button>
                        <Button 
                            type="primary"
                            size="large"
                            icon={<HomeOutlined />}
                            onClick={() => navigate('/')}
                            className={styles.primaryBtn}
                        >
                            Về trang chủ
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotFound;