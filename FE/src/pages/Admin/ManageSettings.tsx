import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Switch,
  Button,
  Typography,
  message,
  Divider,
  Select,
  Row,
  Col,
  Tabs,
  Upload,
  Avatar
} from 'antd';
import {
  SaveOutlined,
  UploadOutlined,
  UserOutlined,
  SettingOutlined,
  BellOutlined,
  SecurityScanOutlined,
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import styles from './ManageSettings.module.css';

const { Title } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface GeneralSettings {
  siteName: string;
  siteDescription: string;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  enableRegistration: boolean;
  enableEmailVerification: boolean;
  maintenanceMode: boolean;
}

interface ProfileSettings {
  fullName: string;
  email: string;
  phone: string;
  bio: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  newStudentAlert: boolean;
  newExamAlert: boolean;
  examResultAlert: boolean;
  systemAlert: boolean;
  weeklyReport: boolean;
}

interface SecuritySettings {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  twoFactorAuth?: boolean;
  loginAlerts?: boolean;
  sessionTimeout?: number;
}

const ManageSettings: React.FC = () => {
  const [generalForm] = Form.useForm<GeneralSettings>();
  const [profileForm] = Form.useForm<ProfileSettings>();
  const [notificationForm] = Form.useForm<NotificationSettings>();
  const [securityForm] = Form.useForm<SecuritySettings>();
  const [loading, setLoading] = useState(false);

  // General Settings
  const handleGeneralSubmit = async (values: GeneralSettings) => {
    setLoading(true);
    try {
      console.log('General settings:', values);
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Cập nhật cài đặt chung thành công');
    } catch {
      message.error('Không thể cập nhật cài đặt');
    } finally {
      setLoading(false);
    }
  };

  // Profile Settings
  const handleProfileSubmit = async (values: ProfileSettings) => {
    setLoading(true);
    try {
      console.log('Profile settings:', values);
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Cập nhật thông tin cá nhân thành công');
    } catch {
      message.error('Không thể cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  // Notification Settings
  const handleNotificationSubmit = async (values: NotificationSettings) => {
    setLoading(true);
    try {
      console.log('Notification settings:', values);
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Cập nhật cài đặt thông báo thành công');
    } catch {
      message.error('Không thể cập nhật cài đặt');
    } finally {
      setLoading(false);
    }
  };

  // Security Settings
  const handleSecuritySubmit = async (values: SecuritySettings) => {
    setLoading(true);
    try {
      console.log('Security settings:', values);
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Cập nhật cài đặt bảo mật thành công');
    } catch {
      message.error('Không thể cập nhật cài đặt');
    } finally {
      setLoading(false);
    }
  };

  const uploadProps: UploadProps = {
    name: 'file',
    action: '/api/upload',
    headers: {
      authorization: 'authorization-text',
    },
    onChange(info) {
      if (info.file.status === 'done') {
        message.success(`${info.file.name} tải lên thành công`);
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} tải lên thất bại`);
      }
    },
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Title level={2}>Cài đặt hệ thống</Title>
      </div>

      <Card className={styles.settingsCard}>
        <Tabs defaultActiveKey="general" className={styles.tabs}>
          {/* General Settings */}
          <TabPane
            tab={
              <span>
                <SettingOutlined />
                Cài đặt chung
              </span>
            }
            key="general"
          >
            <Form
              form={generalForm}
              layout="vertical"
              onFinish={handleGeneralSubmit}
              initialValues={{
                siteName: 'EduTest',
                siteDescription: 'Hệ thống thi trắc nghiệm trực tuyến',
                language: 'vi',
                timezone: 'Asia/Ho_Chi_Minh',
                dateFormat: 'DD/MM/YYYY',
                timeFormat: '24h',
                enableRegistration: true,
                enableEmailVerification: false,
                maintenanceMode: false
              }}
            >
              <Row gutter={[24, 0]}>
                <Col xs={24} lg={12}>
                  <Form.Item
                    name="siteName"
                    label="Tên website"
                    rules={[{ required: true, message: 'Vui lòng nhập tên website!' }]}
                  >
                    <Input size="large" placeholder="EduTest" />
                  </Form.Item>

                  <Form.Item
                    name="siteDescription"
                    label="Mô tả website"
                  >
                    <TextArea rows={4} placeholder="Mô tả ngắn về website..." />
                  </Form.Item>

                  <Form.Item
                    name="timezone"
                    label="Múi giờ"
                    rules={[{ required: true }]}
                  >
                    <Select size="large">
                      <Select.Option value="Asia/Ho_Chi_Minh">Việt Nam (GMT+7)</Select.Option>
                      <Select.Option value="Asia/Bangkok">Bangkok (GMT+7)</Select.Option>
                      <Select.Option value="Asia/Tokyo">Tokyo (GMT+9)</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>

                <Col xs={24} lg={12}>
                  <Form.Item
                    name="dateFormat"
                    label="Định dạng ngày"
                    rules={[{ required: true }]}
                  >
                    <Select size="large">
                      <Select.Option value="DD/MM/YYYY">DD/MM/YYYY</Select.Option>
                      <Select.Option value="MM/DD/YYYY">MM/DD/YYYY</Select.Option>
                      <Select.Option value="YYYY-MM-DD">YYYY-MM-DD</Select.Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="timeFormat"
                    label="Định dạng giờ"
                    rules={[{ required: true }]}
                  >
                    <Select size="large">
                      <Select.Option value="24h">24 giờ</Select.Option>
                      <Select.Option value="12h">12 giờ (AM/PM)</Select.Option>
                    </Select>
                  </Form.Item>

                  <Divider />

                  <Form.Item
                    name="enableRegistration"
                    label="Cho phép đăng ký"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>

                  <Form.Item
                    name="enableEmailVerification"
                    label="Xác thực email khi đăng ký"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>

                  <Form.Item
                    name="maintenanceMode"
                    label="Chế độ bảo trì"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
              </Row>

              <Divider />

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  icon={<SaveOutlined />}
                  size="large"
                >
                  Lưu cài đặt
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          {/* Profile Settings */}
          <TabPane
            tab={
              <span>
                <UserOutlined />
                Thông tin cá nhân
              </span>
            }
            key="profile"
          >
            <Form
              form={profileForm}
              layout="vertical"
              onFinish={handleProfileSubmit}
              initialValues={{
                fullName: 'Admin User',
                email: 'admin@edutest.com',
                phone: '0123456789',
                bio: 'Quản trị viên hệ thống'
              }}
            >
              <Row gutter={[24, 0]}>
                <Col xs={24} lg={8}>
                  <div className={styles.avatarSection}>
                    <Avatar size={120} icon={<UserOutlined />} />
                    <Upload {...uploadProps} showUploadList={false}>
                      <Button icon={<UploadOutlined />} style={{ marginTop: 16 }}>
                        Thay đổi ảnh đại diện
                      </Button>
                    </Upload>
                  </div>
                </Col>

                <Col xs={24} lg={16}>
                  <Form.Item
                    name="fullName"
                    label="Họ và tên"
                    rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                  >
                    <Input size="large" />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                      { required: true, message: 'Vui lòng nhập email!' },
                      { type: 'email', message: 'Email không hợp lệ!' }
                    ]}
                  >
                    <Input size="large" />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    label="Số điện thoại"
                  >
                    <Input size="large" />
                  </Form.Item>

                  <Form.Item
                    name="bio"
                    label="Giới thiệu"
                  >
                    <TextArea rows={4} />
                  </Form.Item>

                  <Divider />

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      icon={<SaveOutlined />}
                      size="large"
                    >
                      Cập nhật thông tin
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </TabPane>

          {/* Notification Settings */}
          <TabPane
            tab={
              <span>
                <BellOutlined />
                Thông báo
              </span>
            }
            key="notifications"
          >
            <Form
              form={notificationForm}
              layout="vertical"
              onFinish={handleNotificationSubmit}
              initialValues={{
                emailNotifications: true,
                newStudentAlert: true,
                newExamAlert: true,
                examResultAlert: true,
                systemAlert: true,
                weeklyReport: false
              }}
            >
              <Title level={4}>Thông báo qua Email</Title>
              <Form.Item
                name="emailNotifications"
                label="Bật thông báo email"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Divider />

              <Title level={5}>Loại thông báo</Title>
              
              <Form.Item
                name="newStudentAlert"
                label="Học sinh mới đăng ký"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="newExamAlert"
                label="Đề thi mới được tạo"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="examResultAlert"
                label="Kết quả thi mới"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="systemAlert"
                label="Cảnh báo hệ thống"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="weeklyReport"
                label="Báo cáo hàng tuần"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Divider />

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  icon={<SaveOutlined />}
                  size="large"
                >
                  Lưu cài đặt
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          {/* Security Settings */}
          <TabPane
            tab={
              <span>
                <SecurityScanOutlined />
                Bảo mật
              </span>
            }
            key="security"
          >
            <Form
              form={securityForm}
              layout="vertical"
              onFinish={handleSecuritySubmit}
            >
              <Title level={4}>Đổi mật khẩu</Title>
              
              <Row gutter={[24, 0]}>
                <Col xs={24} lg={12}>
                  <Form.Item
                    name="currentPassword"
                    label="Mật khẩu hiện tại"
                    rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại!' }]}
                  >
                    <Input.Password size="large" />
                  </Form.Item>

                  <Form.Item
                    name="newPassword"
                    label="Mật khẩu mới"
                    rules={[
                      { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
                      { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
                    ]}
                  >
                    <Input.Password size="large" />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    label="Xác nhận mật khẩu mới"
                    dependencies={['newPassword']}
                    rules={[
                      { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('newPassword') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password size="large" />
                  </Form.Item>
                </Col>

                <Col xs={24} lg={12}>
                  <Card className={styles.securityTips}>
                    <Title level={5}>Gợi ý bảo mật</Title>
                    <ul>
                      <li>Sử dụng mật khẩu mạnh với ít nhất 8 ký tự</li>
                      <li>Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt</li>
                      <li>Không sử dụng thông tin cá nhân dễ đoán</li>
                      <li>Thay đổi mật khẩu định kỳ</li>
                      <li>Không chia sẻ mật khẩu với người khác</li>
                    </ul>
                  </Card>
                </Col>
              </Row>

              <Divider />

              <Title level={4}>Cài đặt bảo mật khác</Title>

              <Form.Item
                name="twoFactorAuth"
                label="Xác thực hai yếu tố (2FA)"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="loginAlerts"
                label="Cảnh báo đăng nhập mới"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="sessionTimeout"
                label="Thời gian hết phiên (phút)"
              >
                <InputNumber min={5} max={120} size="large" />
              </Form.Item>

              <Divider />

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  icon={<SaveOutlined />}
                  size="large"
                >
                  Cập nhật bảo mật
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default ManageSettings;
