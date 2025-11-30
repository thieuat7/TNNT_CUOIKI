import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, Alert, Checkbox, Divider, Modal } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import styles from './Register.module.css';

const { Title, Text } = Typography;

interface RegisterFormValues {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    agree: boolean;
}

interface RegisterResponse {
    message: string;
    user?: {
        id: number;
        email: string;
        name: string;
    };
}

const Register: React.FC = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Kiểm tra nếu đã đăng nhập
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            navigate('/');
        }
    }, [navigate]);

    const onFinish = async (values: RegisterFormValues) => {
        setLoading(true);
        setError(null);

        try {
            await axios.post<RegisterResponse>('/api/register/', {
                ten: values.name,
                email: values.email,
                sodienthoai: values.phone,
                matkhau: values.password
            });

            // Hiển thị thông báo thành công
            Modal.success({
                title: 'Đăng ký thành công!',
                content: 'Vui lòng đăng nhập để tiếp tục.',
                onOk: () => navigate('/login')
            });
        } catch (err: unknown) {
            let errorMessage = 'Đăng ký thất bại. Vui lòng thử lại.';

            if (axios.isAxiosError(err)) {
                errorMessage = err.response?.data?.error
                    || err.response?.data?.message
                    || errorMessage;
            }

            setError(errorMessage);
            console.error('Register error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.registerContainer}>
            <div className={styles.registerContent}>
                {/* Left Side - Branding */}
                <div className={styles.brandingSection}>
                    <div className={styles.brandingContent}>
                        <div className={styles.logo}>
                            <div className={styles.logoIcon}>🎓</div>
                            <Title level={2} className={styles.brandTitle}>
                                EduTest
                            </Title>
                        </div>
                        <Text className={styles.brandDescription}>
                            Tham gia cộng đồng học tập trực tuyến hàng đầu
                        </Text>
                        <div className={styles.features}>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>✓</span>
                                <Text className={styles.featureText}>Miễn phí 100%</Text>
                            </div>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>✓</span>
                                <Text className={styles.featureText}>Không giới hạn số lần thi</Text>
                            </div>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>✓</span>
                                <Text className={styles.featureText}>Báo cáo chi tiết</Text>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Register Form */}
                <div className={styles.formSection}>
                    <Card className={styles.registerCard}>
                        <div className={styles.cardHeader}>
                            <Title level={3} className={styles.formTitle}>
                                Đăng ký tài khoản
                            </Title>
                            <Text className={styles.formSubtitle}>
                                Tạo tài khoản để bắt đầu hành trình học tập
                            </Text>
                        </div>

                        {error && (
                            <Alert
                                message={error}
                                type="error"
                                showIcon
                                closable
                                onClose={() => setError(null)}
                                style={{ marginBottom: 24 }}
                            />
                        )}

                        <Form
                            form={form}
                            name="register_form"
                            onFinish={onFinish}
                            autoComplete="off"
                            layout="vertical"
                            size="large"
                        >
                            <Form.Item
                                name="name"
                                rules={[
                                    { required: true, message: 'Vui lòng nhập họ tên!' },
                                    { min: 2, message: 'Họ tên tối thiểu 2 ký tự!' }
                                ]}
                            >
                                <Input
                                    prefix={<UserOutlined className={styles.inputIcon} />}
                                    placeholder="Họ và tên"
                                    className={styles.inputField}
                                />
                            </Form.Item>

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
                                hasFeedback
                            >
                                <Input.Password
                                    prefix={<LockOutlined className={styles.inputIcon} />}
                                    placeholder="Mật khẩu"
                                    className={styles.inputField}
                                />
                            </Form.Item>

                            <Form.Item
                                name="confirmPassword"
                                dependencies={['password']}
                                hasFeedback
                                rules={[
                                    { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (!value || getFieldValue('password') === value) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error('Mật khẩu không khớp!'));
                                        },
                                    }),
                                ]}
                            >
                                <Input.Password
                                    prefix={<LockOutlined className={styles.inputIcon} />}
                                    placeholder="Xác nhận mật khẩu"
                                    className={styles.inputField}
                                />
                            </Form.Item>

                            <Form.Item
                                name="agree"
                                valuePropName="checked"
                                rules={[
                                    {
                                        validator: (_, value) =>
                                            value
                                                ? Promise.resolve()
                                                : Promise.reject(new Error('Vui lòng đồng ý với điều khoản!')),
                                    },
                                ]}
                            >
                                <Checkbox>
                                    Tôi đồng ý với{' '}
                                    <Link to="/terms" className={styles.termsLink}>
                                        Điều khoản sử dụng
                                    </Link>
                                    {' '}và{' '}
                                    <Link to="/privacy" className={styles.termsLink}>
                                        Chính sách bảo mật
                                    </Link>
                                </Checkbox>
                            </Form.Item>

                            <Form.Item>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={loading}
                                    block
                                    className={styles.submitButton}
                                >
                                    Đăng ký
                                </Button>
                            </Form.Item>
                        </Form>

                        <Divider plain>
                            <Text className={styles.dividerText}>hoặc</Text>
                        </Divider>

                        <div className={styles.loginSection}>
                            <Text className={styles.loginText}>
                                Đã có tài khoản?{' '}
                                <Link to="/login" className={styles.loginLink}>
                                    Đăng nhập ngay
                                </Link>
                            </Text>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Register;
