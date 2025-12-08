// Tệp: src/components/Header/Header.tsx

import React, { useState } from 'react';
import { Button, Space, Typography, Dropdown, Avatar, Badge, Drawer } from 'antd';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
    LoginOutlined, 
    UserAddOutlined, 
    UserOutlined,
    TrophyOutlined,
    MenuOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { NAV_ITEMS, getUserMenuItems } from '../../constants/navigation';
import { isActiveNav } from '../../utils/navigation';
import styles from './Header.module.css';

const { Text } = Typography;

const AppHeader: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [drawerVisible, setDrawerVisible] = useState(false);
    
    const { isAuthenticated, currentUser, loading, handleLogout } = useAuth();

    const isValidUser = currentUser && 
                        typeof currentUser === 'object' && 
                        !Array.isArray(currentUser) &&
                        'fullName' in currentUser &&
                        'email' in currentUser;

    const isAdmin: boolean = !!(isValidUser && (currentUser?.role  === 'Admin'));

    const userMenuItems = getUserMenuItems(isAdmin, navigate, handleLogout);
    console.log('Header render - isAuthenticated:', isAuthenticated, 'currentUser:', currentUser);
    if (loading) {
        return null;
    }
    return (
        <>
            <header className={styles.modernHeader}>
                <div className={styles.headerContainer}>
                    {/* Logo Section */}
                    <Link to="/" className={styles.logoLink}>
                        <div className={styles.logoWrapper}>
                            <div className={styles.logoIcon}>
                                <TrophyOutlined />
                            </div>
                            <div className={styles.logoText}>
                                <span className={styles.logoMain}>EduTest</span>
                                <span className={styles.logoSub}>Thi trắc nghiệm online</span>
                            </div>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className={styles.navMenu}>
                        {NAV_ITEMS.map(item => (
                            <Link 
                                key={item.path}
                                to={item.path} 
                                className={`${styles.navItem} ${
                                    isActiveNav(location.pathname, item.path) ? styles.active : ''
                                }`}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    {/* Auth Section */}
                    <Space size="large" className={styles.authSection}>
                        {isAuthenticated && isValidUser ? (
                            <Dropdown 
                                menu={{ items: userMenuItems }} 
                                placement="bottomRight" 
                                arrow 
                                trigger={['click']}
                            >
                                <div className={styles.userProfile}>
                                    <div className={styles.userInfo}>
                                        <Text 
                                            className={styles.userName}
                                            style={{
                                                fontSize: '15px',
                                                fontWeight: 600,
                                                color: '#1f2937',
                                                lineHeight: '20px',
                                                display: 'block',
                                                marginBottom: '2px'
                                            }}
                                        >
                                            {currentUser.fullName || 'User'}
                                        </Text>
                                        {currentUser.role && (
                                            <Text 
                                                className={styles.userRole} 
                                                type="secondary"
                                                style={{
                                                    fontSize: '13px',
                                                    color: '#6b7280',
                                                    lineHeight: '16px',
                                                    display: 'block'
                                                }}
                                            >
                                                {currentUser.role}
                                            </Text>
                                        )}
                                    </div>
                                    <Badge 
                                        dot 
                                        status="success"
                                        offset={[-4, 32]}
                                    >
                                        <Avatar 
                                            size={42}
                                            style={{ 
                                                backgroundColor: '#059669',
                                                cursor: 'pointer',
                                                border: '2px solid #fff',
                                                boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)'
                                            }} 
                                            icon={<UserOutlined />}
                                        />
                                    </Badge>
                                </div>
                            </Dropdown>
                        ) : (
                            <>
                                <Button 
                                    className={styles.loginBtn}
                                    onClick={() => navigate('/login')} 
                                    icon={<LoginOutlined />}
                                    size="large"
                                >
                                    Đăng nhập
                                </Button>
                                <Button 
                                    type="primary"
                                    className={styles.registerBtn}
                                    onClick={() => navigate('/register')} 
                                    icon={<UserAddOutlined />}
                                    size="large"
                                >
                                    Đăng ký
                                </Button>
                            </>
                        )}
                    </Space>

                    {/* Mobile Menu Button */}
                    <Button 
                        className={styles.mobileMenuBtn}
                        icon={<MenuOutlined />}
                        onClick={() => setDrawerVisible(true)}
                    />
                </div>
            </header>

            {/* Mobile Drawer */}
            <Drawer
                title={
                    <div className={styles.drawerLogo}>
                        <TrophyOutlined /> Menu
                    </div>
                }
                placement="right"
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
                className={styles.mobileDrawer}
            >
                <div className={styles.drawerContent}>
                    {/* User Info in Mobile */}
                    {isAuthenticated && isValidUser && (
                        <div className={styles.drawerUserSection}>
                            <Avatar 
                                size={64}
                                style={{ backgroundColor: '#059669' }} 
                                icon={<UserOutlined />}
                            />
                            <Text 
                                strong 
                                className={styles.drawerUserName}
                                style={{
                                    fontSize: '18px',
                                    fontWeight: 600,
                                    color: '#1f2937',
                                    marginTop: '12px',
                                    display: 'block'
                                }}
                            >
                                {currentUser.fullName}
                            </Text>
                            <Text 
                                type="secondary" 
                                className={styles.drawerUserEmail}
                                style={{
                                    fontSize: '14px',
                                    color: '#6b7280',
                                    marginTop: '4px',
                                    display: 'block'
                                }}
                            >
                                {currentUser.email}
                            </Text>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className={styles.drawerNav}>
                        {NAV_ITEMS.map(item => (
                               <Link
                                key={item.path}
                                to={item.path}
                                className={`${styles.drawerNavItem} ${
                                    isActiveNav(location.pathname, item.path) ? styles.active : ''
                                }`}
                                onClick={() => setDrawerVisible(false)}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        ))}

                        {isAuthenticated && isValidUser && (
                                <>
                                    {userMenuItems.map(item => {
                                        // Nếu là vạch kẻ ngang
                                        if (item.type === 'divider') {
                                            return <div key={item.key || Math.random()} className={styles.drawerDivider} />;
                                        }

                                        // Nếu là một mục menu thông thường
                                        return (
                                            <div
                                                key={item.key}
                                                className={`${styles.drawerNavItem} ${item.danger ? styles.danger : ''}`}
                                                onClick={() => {
                                                    setDrawerVisible(false);
                                                    if (item.onClick) {
                                                        item.onClick(); 
                                                    }
                                                }}
                                            >
                                                {item.icon}
                                                <span>{item.label}</span>
                                            </div>
                                        );
                                    })}
                                </>
                            )}

                        {!isAuthenticated && (
                            <>
                                <div className={styles.drawerDivider} />
                                
                                <Button 
                                    block
                                    size="large"
                                    icon={<LoginOutlined />}
                                    onClick={() => {
                                        setDrawerVisible(false);
                                        navigate('/login');
                                    }}
                                    style={{ marginBottom: 12 }}
                                >
                                    Đăng nhập
                                </Button>

                                <Button 
                                    block
                                    type="primary"
                                    size="large"
                                    icon={<UserAddOutlined />}
                                    onClick={() => {
                                        setDrawerVisible(false);
                                        navigate('/register');
                                    }}
                                >
                                    Đăng ký
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </Drawer>
        </>
    );
};

export default AppHeader;