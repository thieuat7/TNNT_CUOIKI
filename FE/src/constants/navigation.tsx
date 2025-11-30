import {
    HomeOutlined,
    BookOutlined,
    InfoCircleOutlined,
    QuestionCircleOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined,
    BarChartOutlined
} from '@ant-design/icons';

export interface NavItem {
    path: string;
    icon: React.ReactNode;
    label: string;
}

export const NAV_ITEMS: NavItem[] = [
    { path: '/', icon: <HomeOutlined />, label: 'Trang chủ' },
    { path: '/exams', icon: <BookOutlined />, label: 'Đề thi' },
    { path: '/about', icon: <InfoCircleOutlined />, label: 'Giới thiệu' },
    { path: '/guide', icon: <QuestionCircleOutlined />, label: 'Hướng dẫn' }
];

export const getUserMenuItems = (
    isAdmin: boolean,
    onNavigate: (path: string) => void,
    onLogout: () => void
) => [
    {
        key: 'profile',
        label: 'Hồ sơ cá nhân',
        icon: <UserOutlined />,
        onClick: () => onNavigate('/profile')
    },
    ...(!isAdmin ? [
        {
            key: 'analytics',
            label: 'Phân tích năng lực',
            icon: <BarChartOutlined />,
            onClick: () => onNavigate('/analytics')
        }
    ] : []),
    ...(isAdmin ? [
        {
            key: 'admin',
            label: 'Quản trị',
            icon: <SettingOutlined />,
            onClick: () => onNavigate('/admin')
        }
    ] : []),
    {
        type: 'divider' as const
    },
    {
        key: 'logout',
        label: 'Đăng xuất',
        icon: <LogoutOutlined />,
        danger: true,
        onClick: onLogout
    }
];