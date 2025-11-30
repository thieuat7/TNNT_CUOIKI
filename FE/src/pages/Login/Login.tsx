import React from 'react';
import { Form, Input, Button, Card, Typography, Alert, Checkbox, Divider } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import styles from './Login.module.css';
import { useLogin } from '@hooks/useLogin'; // Import hook logic

const { Title, Text } = Typography;

/**
 * Đây là Component Hiển thị (Presentational Component).
 * Nó chỉ chịu trách nhiệm render giao diện dựa trên
 * props (dữ liệu) nhận được từ hook `useLogin`.
 */
const Login: React.FC = () => {
    // Chỉ cần gọi hook là có tất cả logic
    const { form, loading, error, setError, onFinish } = useLogin();

    return (
        <div className={styles.loginContainer}>
            <div className={styles.loginContent}>
                {/* Left Side - Branding (Không thay đổi) */}
                <div className={styles.brandingSection}>
                    <div className={styles.brandingContent}>
                        <div className={styles.logo}>
                            <div className={styles.logoIcon}>🎓</div>
                            <Title level={2} className={styles.brandTitle}>
                                EduTest
                            </Title>
                        </div>
                        <Text className={styles.brandDescription}>
                            Hệ thống thi trắc nghiệm trực tuyến hàng đầu
                        </Text>
                        <div className={styles.features}>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>✓</span>
                                <Text className={styles.featureText}>Đề thi đa dạng</Text>
                            </div>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>✓</span>
                                <Text className={styles.featureText}>Chấm điểm tự động</Text>
                            </div>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>✓</span>
                                <Text className={styles.featureText}>Thống kê chi tiết</Text>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form (Sử dụng state từ hook) */}
                <div className={styles.formSection}>
                    <Card className={styles.loginCard}>
                        <div className={styles.cardHeader}>
                            <Title level={3} className={styles.formTitle}>
                                Đăng nhập
                            </Title>
                            <Text className={styles.formSubtitle}>
                                Chào mừng trở lại! Vui lòng đăng nhập để tiếp tục
                            </Text>
                        </div>

                        {/* Hiển thị lỗi nếu có (lấy từ hook) */}
                        {error && (
                            <Alert
                                message={error}
                                type="error"
                                showIcon
                                closable
                                onClose={() => setError(null)} // Dùng hàm setError từ hook
                                style={{ marginBottom: 24 }}
                            />
                        )}

                        {/* Form (sử dụng props từ hook) */}
                        <Form
                            form={form}                
                            name="login_form"
                            onFinish={onFinish}         // Lấy từ hook
                            autoComplete="off"
                            layout="vertical"
                            size="large"
                            validateTrigger={[]}
                        >
                            <Form.Item
                                name="email"
                                rules={[
                                    { required: true, message: 'Vui lòng nhập email!' },
                                    { type: 'email', message: 'Email không hợp lệ!' }
                                ]}
                            >
                                <Input
                                    prefix={<MailOutlined className={styles.inputIcon} />}
                                    placeholder="Email"
                                    className={styles.inputField}
                                />
                            </Form.Item>

                            <Form.Item
                                name="password"
                                rules={[
                                    { required: true, message: 'Vui lòng nhập mật khẩu!' },
                                    { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự!' }
                                ]}
                            >
                                <Input.Password
                                    prefix={<LockOutlined className={styles.inputIcon} />}
                                    placeholder="Mật khẩu"
                                    className={styles.inputField}
                                />
                            </Form.Item>

                            <div className={styles.formOptions}>
                                <Form.Item name="remember" valuePropName="checked" noStyle>
                                    <Checkbox>Ghi nhớ đăng nhập</Checkbox>
                                </Form.Item>
                                <Link to="/forgot-password" className={styles.forgotLink}>
                                    Quên mật khẩu?
                                </Link>
                            </div>

                            <Form.Item>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={loading} // Lấy từ hook
                                    block
                                    className={styles.submitButton}
                                >
                                    Đăng nhập
                                </Button>
                            </Form.Item>
                        </Form>

                        <Divider plain>
                            <Text className={styles.dividerText}>hoặc</Text>
                        </Divider>

                        <div className={styles.registerSection}>
                            <Text className={styles.registerText}>
                                Chưa có tài khoản?{' '}
                                <Link to="/register" className={styles.registerLink}>
                                    Đăng ký ngay
                                </Link>
                            </Text>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Login;