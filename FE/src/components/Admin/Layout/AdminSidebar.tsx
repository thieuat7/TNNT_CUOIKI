import React from 'react';
import { Layout, Menu, Typography } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  BookOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import type { MenuProps } from 'antd';
import styles from './AdminSidebar.module.css';

const { Sider } = Layout;
const { Title } = Typography;

type MenuItem = Required<MenuProps>['items'][number];

interface AdminSidebarProps {
  collapsed: boolean;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuItem[] = [
    {
      key: '/admin',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/admin')
    },
    {
      key: '/admin/exams',
      icon: <FileTextOutlined />,
      label: 'Quản lý đề thi',
      children: [
        {
          key: '/admin/exams/list',
          label: 'Danh sách đề thi',
          onClick: () => navigate('/admin/exams')
        },
        {
          key: '/admin/exams/create',
          label: 'Tạo đề thi mới',
          onClick: () => navigate('/admin/exams/create')
        }
      ]
    },
    {
      key: '/admin/questions',
      icon: <QuestionCircleOutlined />,
      label: 'Quản lý câu hỏi',
      children: [
        {
          key: '/admin/questions/list',
          label: 'Danh sách câu hỏi',
          onClick: () => navigate('/admin/questions')
        },
        {
          key: '/admin/questions/create',
          label: 'Tạo câu hỏi mới',
          onClick: () => navigate('/admin/questions/create')
        }
      ]
    },
    {
      key: '/admin/students',
      icon: <TeamOutlined />,
      label: 'Quản lý học sinh',
      onClick: () => navigate('/admin/students')
    },
    {
      key: '/admin/subjects',
      icon: <BookOutlined />,
      label: 'Quản lý môn học',
      onClick: () => navigate('/admin/subjects')
    },
    {
      key: '/admin/settings',
      icon: <SettingOutlined />,
      label: 'Cài đặt',
      onClick: () => navigate('/admin/settings')
    }
  ];

  const getSelectedKeys = () => {
    const path = location.pathname;
    const keys = menuItems
      .flatMap(item => {
        if (!item) return [];
        if ('children' in item && item.children) {
          return [
            item.key as string,
            ...item.children.filter(child => child !== null).map(child => child.key as string)
          ];
        }
        return [item.key as string];
      })
      .filter(key => path.startsWith(key))
      .sort((a, b) => b.length - a.length);
    
    return keys.length > 0 ? [keys[0]] : ['/admin'];
  };

  const getOpenKeys = () => {
    const path = location.pathname;
    const openKeys: string[] = [];
    
    menuItems.forEach(item => {
      if (!item) return;
      if ('children' in item && item.children) {
        const hasActiveChild = item.children.some(child => 
          child !== null && path.startsWith(child.key as string)
        );
        if (hasActiveChild) {
          openKeys.push(item.key as string);
        }
      }
    });
    
    return openKeys;
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      className={styles.sider}
      width={250}
    >
      <Link to="/">
      <div className={styles.logo}>
        <div className={styles.logoIcon}>🎓</div>
        {!collapsed && (
          
          <Title level={4} className={styles.logoText}>
            EduTest Admin
          </Title>
         
        )}
      </div>
       </Link>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={getSelectedKeys()}
        defaultOpenKeys={getOpenKeys()}
        items={menuItems}
        className={styles.menu}
      />
    </Sider>
  );
};

export default AdminSidebar;
