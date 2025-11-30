import React, { useState } from 'react';
import {
    Card,
    Button,
    Spin,
    Space,
    Avatar,
    Typography,
    Form,
    Input,
    Modal,
    message,
    Row,
    Col,
    Divider,
    Tabs,
    Descriptions
} from 'antd';
import {
    UserOutlined,
    LogoutOutlined,
    MailOutlined,
    EditOutlined,
    LockOutlined,
    IdcardOutlined
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios'; // Import AxiosError
import styles from './Profile.module.css';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

// --- ĐỊNH NGHĨA KIỂU DỮ LIỆU (TYPES) ---

// Interface cho dữ liệu trả về từ API khi lỗi (Giả định structure)
interface ApiErrorResponse {
    message: string;
}

// Interface cho Form cập nhật thông tin
interface UpdateProfileValues {
    fullName: string;
    email: string;
}

// Interface cho Form đổi mật khẩu
interface ChangePasswordValues {
    currentPassword: string;
    newPassword: string;
    confirmPassword?: string;
}

const Profile: React.FC = () => {
    const { currentUser, loading, handleLogout, isAuthenticated, checkAuthStatus } = useAuth();
    const [updateForm] = Form.useForm();
    const [passwordForm] = Form.useForm();
    const [isUpdateModalVisible, setIsUpdateModalVisible] = useState(false);
    const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
    const [updating, setUpdating] = useState(false);

    if (loading) {
        return (
            <div className={styles.profileLoading}>
                <Spin size="large" tip="Đang tải..." />
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        return <Navigate to="/login" replace />;
    }

    // --- XỬ LÝ LOGIC ---

    const handleUpdateProfile = async (values: UpdateProfileValues) => {
        setUpdating(true);
        try {
            // Chỉ gửi fullName và email
            await axios.put('/api/user/profile', values);
            message.success('Cập nhật thông tin thành công');
            setIsUpdateModalVisible(false);
            checkAuthStatus();
            updateForm.resetFields();
        } catch (error) {
            // Xử lý lỗi chuẩn TypeScript với Axios
            const err = error as AxiosError<ApiErrorResponse>;
            message.error(err.response?.data?.message || 'Cập nhật thông tin thất bại');
        } finally {
            setUpdating(false);
        }
    };

    const handleChangePassword = async (values: ChangePasswordValues) => {
        setUpdating(true);
        try {
            await axios.put('/api/user/change-password', {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
            });
            message.success('Đổi mật khẩu thành công');
            setIsPasswordModalVisible(false);
            passwordForm.resetFields();
        } catch (error) {
            // Xử lý lỗi chuẩn TypeScript với Axios
            const err = error as AxiosError<ApiErrorResponse>;
            message.error(err.response?.data?.message || 'Đổi mật khẩu thất bại');
        } finally {
            setUpdating(false);
        }
    };

    const showUpdateModal = () => {
        // Loại bỏ phone ở đây
        updateForm.setFieldsValue({
            fullName: currentUser.fullName,
            email: currentUser.email,
        });
        setIsUpdateModalVisible(true);
    };

    // --- GIAO DIỆN ---
    return (
        <div className={styles.profilePageContainer}>
            <Row gutter={[24, 24]}>

                {/* ====== CỘT BÊN TRÁI (USER CARD) ====== */}
                <Col xs={24} md={8}>
                    <Card className={styles.userCard}>
                        <div className={styles.userCardHeader}>
                            <Avatar
                                size={120}
                                icon={<UserOutlined />}
                                className={styles.profileAvatar}
                            />
                            <Title level={3} className={styles.profileName}>
                                {currentUser.fullName || 'Người dùng'}
                            </Title>
                            <Text type="secondary" strong>
                                <IdcardOutlined /> {currentUser.role || 'User'}
                            </Text>
                        </div>
                        <Divider />
                        <div className={styles.userCardInfo}>
                            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                                <Space>
                                    <MailOutlined className={styles.infoIcon} />
                                    <Text>{currentUser.email}</Text>
                                </Space>
                                {/* Đã xóa phần hiển thị Phone ở đây */}
                            </Space>
                        </div>
                        <Divider />
                        <Button
                            type="primary"
                            danger
                            icon={<LogoutOutlined />}
                            onClick={handleLogout}
                            block
                            size="large"
                        >
                            Đăng xuất
                        </Button>
                    </Card>
                </Col>

                {/* ====== CỘT BÊN PHẢI (SETTINGS CARD) ====== */}
                <Col xs={24} md={16}>
                    <Card className={styles.settingsCard}>
                        <Tabs defaultActiveKey="1" size="large">
                            {/* --- Tab 1: Thông tin --- */}
                            <TabPane
                                tab={
                                    <span>
                                        <EditOutlined />
                                        Thông tin cá nhân
                                    </span>
                                }
                                key="1"
                            >
                                <Descriptions
                                    title="Thông tin chi tiết"
                                    bordered
                                    column={1}
                                    layout="horizontal"
                                    style={{ marginBottom: 24 }}
                                >
                                    <Descriptions.Item label="Họ và tên">
                                        {currentUser.fullName || 'Chưa cập nhật'}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Email">
                                        {currentUser.email}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Vai trò">
                                        {currentUser.role || 'User'}
                                    </Descriptions.Item>
                                    {/* Đã xóa Descriptions.Item Phone ở đây */}
                                </Descriptions>

                                <Button
                                    type="primary"
                                    icon={<EditOutlined />}
                                    onClick={showUpdateModal}
                                    size="large"
                                >
                                    Cập nhật thông tin
                                </Button>
                            </TabPane>

                            {/* --- Tab 2: Bảo mật --- */}
                            <TabPane
                                tab={
                                    <span>
                                        <LockOutlined />
                                        Bảo mật & Mật khẩu
                                    </span>
                                }
                                key="2"
                            >
                                <Title level={4}>Đổi mật khẩu</Title>
                                <Paragraph type="secondary">
                                    Để bảo vệ tài khoản, vui lòng không chia sẻ mật khẩu cho người khác.
                                    Mật khẩu nên được thay đổi định kỳ.
                                </Paragraph>
                                <Button
                                    icon={<LockOutlined />}
                                    onClick={() => setIsPasswordModalVisible(true)}
                                    size="large"
                                >
                                    Bắt đầu đổi mật khẩu
                                </Button>
                            </TabPane>
                        </Tabs>
                    </Card>
                </Col>

            </Row>

            {/* ====== MODALS ====== */}

            {/* Modal cập nhật thông tin */}
            <Modal
                title="Cập nhật thông tin"
                open={isUpdateModalVisible}
                onCancel={() => {
                    setIsUpdateModalVisible(false);
                    updateForm.resetFields();
                }}
                footer={null}
            >
                <Form
                    form={updateForm}
                    layout="vertical"
                    onFinish={handleUpdateProfile}
                >
                    <Form.Item
                        label="Họ và tên"
                        name="fullName"
                        rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Nhập họ và tên"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: 'Vui lòng nhập email' },
                            { type: 'email', message: 'Email không hợp lệ' }
                        ]}
                    >
                        <Input
                            prefix={<MailOutlined />}
                            placeholder="Nhập email"
                        />
                    </Form.Item>

                    {/* Đã xóa Form.Item Phone ở đây */}

                    <Form.Item>
                        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                            <Button onClick={() => setIsUpdateModalVisible(false)}>
                                Hủy
                            </Button>
                            <Button type="primary" htmlType="submit" loading={updating}>
                                Cập nhật
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal đổi mật khẩu */}
            <Modal
                title="Đổi mật khẩu"
                open={isPasswordModalVisible}
                onCancel={() => {
                    setIsPasswordModalVisible(false);
                    passwordForm.resetFields();
                }}
                footer={null}
            >
                <Form
                    form={passwordForm}
                    layout="vertical"
                    onFinish={handleChangePassword}
                >
                    <Form.Item
                        label="Mật khẩu hiện tại"
                        name="currentPassword"
                        rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Nhập mật khẩu hiện tại"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Mật khẩu mới"
                        name="newPassword"
                        rules={[
                            { required: true, message: 'Vui lòng nhập mật khẩu mới' },
                            { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' }
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Nhập mật khẩu mới"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Xác nhận mật khẩu mới"
                        name="confirmPassword"
                        dependencies={['newPassword']}
                        rules={[
                            { required: true, message: 'Vui lòng xác nhận mật khẩu mới' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('newPassword') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Xác nhận mật khẩu mới"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                            <Button onClick={() => setIsPasswordModalVisible(false)}>
                                Hủy
                            </Button>
                            <Button type="primary" htmlType="submit" loading={updating}>
                                Đổi mật khẩu
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Profile;