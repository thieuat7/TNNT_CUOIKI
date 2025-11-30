import React, { useState } from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import { AdminSidebar, AdminHeader } from '../components/Admin/Layout';
import styles from './AdminLayout.module.css';

const { Content } = Layout;

const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  const handleToggle = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Layout className={styles.adminLayout}>
      <AdminSidebar collapsed={collapsed} />

      <Layout className={styles.mainLayout}>
        <AdminHeader collapsed={collapsed} onToggle={handleToggle} />

        <Content className={styles.content}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
