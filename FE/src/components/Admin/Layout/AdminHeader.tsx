import React from 'react';
import { Layout, Avatar, Dropdown, Space, Typography, Badge, Button } from 'antd';
import {
  UserOutlined,
  SettingOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { MenuProps } from 'antd';
import styles from './AdminHeader.module.css';

const { Header } = Layout;
const { Text } = Typography;

interface AdminHeaderProps {
  collapsed: boolean;
  onToggle: () => void;
}

const AdminHeader: React.FC<AdminHeaderProps> = ({ collapsed, onToggle }) => {
  const navigate = useNavigate();
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Thông tin cá nhân',
      onClick: () => navigate('/admin/profile')
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Cài đặt',
      onClick: () => navigate('/admin/settings')
    }
  ];

  return (
    <Header className={styles.header}>
      <div className={styles.headerLeft}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          className={styles.trigger}
        />
      </div>

      <div className={styles.headerRight}>
        <Space size="large">
          <Badge count={5} size="small">
            <Button
              type="text"
              icon={<BellOutlined style={{ fontSize: 18 }} />}
              className={styles.iconButton}
            />
          </Badge>

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space className={styles.userInfo}>
              <Avatar
                icon={<UserOutlined />}
                className={styles.avatar}
              />
              <div className={styles.userDetails}>
                <Text strong className={styles.userName}>
                  Admin User
                </Text>
                <Text type="secondary" className={styles.userRole}>
                  Quản trị viên
                </Text>
              </div>
            </Space>
          </Dropdown>
        </Space>
      </div>
    </Header>
  );
};

export default AdminHeader;
