import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Typography,
  message,
  Modal,
  Descriptions,
  Statistic,
  Row,
  Col,
  Avatar,
  Progress,
  Tooltip,
  List
} from 'antd';
import {
  UserOutlined,
  EyeOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  MailOutlined,
  CalendarOutlined,
  BarChartOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { Dayjs } from 'dayjs';
import { AdminTable, FilterBar } from '../../components/Admin';
import styles from './ManageStudents.module.css';
import { useStudents } from '@hooks/useStudents'; 

const { Title, Text } = Typography;

// --- ĐỊNH NGHĨA TYPES ---

// 1. Interface dữ liệu mong đợi từ Hook (API)
interface StudentFromHook {
  id: number;
  fullName: string;
  email: string;
  dateCreated: string;
  statistics: {
    totalAttempts: number;
    averageScore: number;
    highestScore: number;
  };
}

// 2. Interface dữ liệu hiển thị trên Table (Đã format)
interface StudentData {
  key: string;
  idHocSinh: number;
  hoTen: string;
  email: string;
  ngayTao: string;
  soLuotThi: number;
  diemTrungBinh: number;
  diemCaoNhat: number;
  diemThapNhat: number;
  xepHang: number;
  trangThai: 'active' | 'inactive';
}

// 3. Interface cho tham số bộ lọc
interface FilterParams {
  status?: string | null;
  dateRange?: [Dayjs, Dayjs] | null;
}

// 4. Interface lịch sử thi
interface ExamHistory {
  idKetQua: number;
  tenDe: string;
  diem: number;
  ngayLam: string;
  thoiGianLam: number;
}

const ManageStudents: React.FC = () => {
  // State
  const [students, setStudents] = useState<StudentData[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<StudentData[]>([]);
  
  const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [examHistory, setExamHistory] = useState<ExamHistory[]>([]);
  
  // Hook lấy dữ liệu
  // Ép kiểu apiStudents để TypeScript hiểu cấu trúc dữ liệu trả về
  const { students: apiStudents, loading, error } = useStudents();

  // --- EFFECT: XỬ LÝ DỮ LIỆU TỪ API ---
  useEffect(() => {
    if (apiStudents && apiStudents.length > 0) {
      
      // 1. Sắp xếp để tính hạng (Rank)
      // Cần ép kiểu apiStudents sang StudentFromHook[] nếu hook trả về any, 
      // hoặc nếu hook đã type chuẩn thì không cần 'as unknown'.
      const data = apiStudents as unknown as StudentFromHook[];
      
      const sortedStudents = [...data].sort(
        (a, b) => b.statistics.averageScore - a.statistics.averageScore
      );

      // 2. Map sang format của Table
      const formattedStudents: StudentData[] = sortedStudents.map((student, index) => ({
        key: student.id.toString(),
        idHocSinh: student.id,
        hoTen: student.fullName,
        email: student.email,
        ngayTao: student.dateCreated,
        soLuotThi: student.statistics.totalAttempts,
        diemTrungBinh: student.statistics.averageScore,
        diemCaoNhat: student.statistics.highestScore,
        diemThapNhat: 0, // Fallback vì API chưa có
        xepHang: index + 1,
        trangThai: 'active', // Fallback
      }));

      setStudents(formattedStudents);
      setFilteredStudents(formattedStudents);
    } 
    
    if (error) {
      message.error('Không thể tải danh sách học sinh');
      console.error('Error fetching students:', error);
    }
  }, [apiStudents, error]);


  // --- CÁC HÀM XỬ LÝ (HANDLERS) ---

  const fetchExamHistory = async (idHocSinh: number) => {
    try {
      // Giả lập API call
      console.log('Fetching exam history for:', idHocSinh);
      const mockHistory: ExamHistory[] = [
        {
          idKetQua: 1,
          tenDe: 'Đề thi Hóa học kỳ 1',
          diem: 85,
          ngayLam: '2025-12-30 14:30',
          thoiGianLam: 55
        },
        {
           idKetQua: 2,
           tenDe: 'Kiểm tra 15 phút - Chương 1',
           diem: 40,
           ngayLam: '2025-12-28 09:00',
           thoiGianLam: 15
        }
      ];
      setExamHistory(mockHistory);
    } catch (err) {
      console.error(err);
      message.error('Không thể tải lịch sử thi');
    }
  };

  const handleViewDetail = async (student: StudentData) => {
    setSelectedStudent(student);
    await fetchExamHistory(student.idHocSinh);
    setDetailModalVisible(true);
  };

  const handleDelete = (idHocSinh: number, hoTen: string) => {
    Modal.confirm({
      title: 'Xác nhận xóa học sinh',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>Bạn có chắc chắn muốn xóa học sinh:</p>
          <p><Text strong>{hoTen}</Text></p>
          <p><Text type="danger">Hành động này sẽ xóa toàn bộ dữ liệu liên quan!</Text></p>
        </div>
      ),
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          // TODO: Gọi API xóa thật ở đây
          // await api.deleteStudent(idHocSinh);
          
          // Cập nhật UI tạm thời
          const updatedStudents = students.filter(s => s.idHocSinh !== idHocSinh);
          setStudents(updatedStudents);
          setFilteredStudents(updatedStudents); // Cập nhật cả list hiển thị
          
          message.success('Xóa học sinh thành công');
        } catch {
          message.error('Không thể xóa học sinh');
        }
      }
    });
  };

  const handleSearch = (value: string) => {
    const lowerValue = value.toLowerCase();
    const filtered = students.filter(s =>
      s.hoTen.toLowerCase().includes(lowerValue) ||
      s.email.toLowerCase().includes(lowerValue)
    );
    setFilteredStudents(filtered);
  };

  // Hàm Filter chuẩn type, không dùng any
  const handleFilter = (filters: FilterParams) => {
    let filtered = [...students];

    // Lọc theo trạng thái
    if (filters.status) {
      filtered = filtered.filter(s => s.trangThai === filters.status);
    }

    // Lọc theo ngày tạo
    if (filters.dateRange) {
      const [start, end] = filters.dateRange;
      filtered = filtered.filter(s => {
        const studentDate = dayjs(s.ngayTao);
        // Kiểm tra nằm trong khoảng (inclusive check thường tốt hơn cho UX)
        // Dùng start.startOf('day') và end.endOf('day') nếu muốn chính xác theo ngày
        return (
            (studentDate.isAfter(start) || studentDate.isSame(start, 'day')) && 
            (studentDate.isBefore(end) || studentDate.isSame(end, 'day'))
        );
      });
    }

    setFilteredStudents(filtered);
  };

  const handleClearFilter = () => {
    setFilteredStudents(students);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#52c41a';
    if (score >= 50) return '#faad14';
    return '#ff4d4f';
  };

  // --- CẤU HÌNH CỘT BẢNG ---
  const columns: ColumnsType<StudentData> = [
    {
      title: 'Xếp hạng',
      dataIndex: 'xepHang',
      key: 'xepHang',
      width: 100,
      align: 'center',
      render: (rank) => (
        <Avatar
          style={{
            backgroundColor: rank <= 3 ? '#faad14' : '#1890ff',
            fontSize: 16,
            fontWeight: 'bold'
          }}
        >
          {rank}
        </Avatar>
      ),
      sorter: (a, b) => a.xepHang - b.xepHang
    },
    {
      title: 'Họ tên',
      dataIndex: 'hoTen',
      key: 'hoTen',
      render: (text, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
          <div>
            <Text strong>{text}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              <MailOutlined /> {record.email}
            </Text>
          </div>
        </Space>
      ),
      sorter: (a, b) => a.hoTen.localeCompare(b.hoTen)
    },
    {
      title: 'Ngày tham gia',
      dataIndex: 'ngayTao',
      key: 'ngayTao',
      width: 140,
      render: (date) => (
        <Tooltip title={dayjs(date).format('DD/MM/YYYY HH:mm')}>
          <Space>
            <CalendarOutlined />
            <Text>{dayjs(date).format('DD/MM/YYYY')}</Text>
          </Space>
        </Tooltip>
      ),
      sorter: (a, b) => dayjs(a.ngayTao).unix() - dayjs(b.ngayTao).unix()
    },
    {
      title: 'Số lượt thi',
      dataIndex: 'soLuotThi',
      key: 'soLuotThi',
      width: 120,
      align: 'center',
      render: (count) => (
        <Tag icon={<TrophyOutlined />} color="blue">
          {count} lượt
        </Tag>
      ),
      sorter: (a, b) => a.soLuotThi - b.soLuotThi
    },
    {
      title: 'Điểm trung bình',
      dataIndex: 'diemTrungBinh',
      key: 'diemTrungBinh',
      width: 150,
      align: 'center',
      render: (score) => (
        <Progress
          type="circle"
          percent={score}
          width={40}
          format={(percent) => `${percent}`}
          strokeColor={getScoreColor(score)}
        />
      ),
      sorter: (a, b) => a.diemTrungBinh - b.diemTrungBinh
    },
    {
      title: 'Điểm cao nhất',
      dataIndex: 'diemCaoNhat',
      key: 'diemCaoNhat',
      width: 120,
      align: 'center',
      render: (score) => (
        <Tag color="green" style={{ fontSize: 14 }}>
          {score}
        </Tag>
      ),
      sorter: (a, b) => a.diemCaoNhat - b.diemCaoNhat
    },
    {
      title: 'Trạng thái',
      dataIndex: 'trangThai',
      key: 'trangThai',
      width: 130,
      align: 'center',
      render: (status) => (
        <Tag
          icon={status === 'active' ? <CheckCircleOutlined /> : undefined}
          color={status === 'active' ? 'success' : 'default'}
        >
          {status === 'active' ? 'Hoạt động' : 'Không hoạt động'}
        </Tag>
      ),
      filters: [
        { text: 'Hoạt động', value: 'active' },
        { text: 'Không hoạt động', value: 'inactive' }
      ],
      onFilter: (value, record) => record.trangThai === value
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center',
      fixed: 'right',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            Xem
          </Button>
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.idHocSinh, record.hoTen)}
          >
            Xóa
          </Button>
        </Space>
      )
    }
  ];

  // Tính toán thống kê
  const stats = {
    total: students.length,
    active: students.filter(s => s.trangThai === 'active').length,
    avgScore: students.length > 0 
        ? students.reduce((sum, s) => sum + s.diemTrungBinh, 0) / students.length 
        : 0,
    avgAttempts: students.length > 0 
        ? students.reduce((sum, s) => sum + s.soLuotThi, 0) / students.length 
        : 0
  };

  // --- RENDER GIAO DIỆN ---
  return (
    <div className={styles.container}>
      
      {/* 1. Statistics Cards */}
      <Row gutter={[16, 16]} className={styles.statsRow}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Tổng số học sinh"
              value={stats.total}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Học sinh hoạt động"
              value={stats.active}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Điểm trung bình"
              value={stats.avgScore}
              precision={1}
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="TB lượt thi"
              value={stats.avgAttempts}
              precision={0}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 2. Filter Bar */}
      <FilterBar
        onFilter={handleFilter}
        onClear={handleClearFilter}
        showDateRange
        showSubject={false}
        showDifficulty={false}
      />

      {/* 3. Table */}
      <Card className={styles.tableCard} bodyStyle={{ padding: 0 }}>
        <AdminTable
          columns={columns}
          dataSource={filteredStudents}
          loading={loading}
          onSearch={handleSearch}
          onRefresh={() => message.info('Đang làm mới dữ liệu...')} // Giả lập refresh
          searchPlaceholder="Tìm kiếm theo tên hoặc email..."
          showRefresh
        />
      </Card>

      {/* 4. Modal Detail */}
      <Modal
        title="Chi tiết học sinh"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Đóng
          </Button>
        ]}
        width={900}
      >
        {selectedStudent && (
          <>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card className={styles.studentProfile}>
                  <Space size="large">
                    <Avatar
                      size={80}
                      icon={<UserOutlined />}
                      style={{ backgroundColor: '#1890ff' }}
                    />
                    <div>
                      <Title level={4} style={{ margin: 0 }}>
                        {selectedStudent.hoTen}
                      </Title>
                      <Text type="secondary">{selectedStudent.email}</Text>
                      <br />
                      <Space style={{ marginTop: 8 }}>
                        <Tag icon={<TrophyOutlined />} color="gold">
                          Xếp hạng #{selectedStudent.xepHang}
                        </Tag>
                        <Tag
                          icon={<CheckCircleOutlined />}
                          color={selectedStudent.trangThai === 'active' ? 'success' : 'default'}
                        >
                          {selectedStudent.trangThai === 'active' ? 'Hoạt động' : 'Không hoạt động'}
                        </Tag>
                      </Space>
                    </div>
                  </Space>
                </Card>
              </Col>
            </Row>

            <Descriptions
              bordered
              column={2}
              style={{ marginTop: 16 }}
            >
              <Descriptions.Item label="ID học sinh">
                {selectedStudent.idHocSinh}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày tham gia">
                {dayjs(selectedStudent.ngayTao).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Điểm cao nhất">
                 <Tag color="green">{selectedStudent.diemCaoNhat}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedStudent.email}
              </Descriptions.Item>
            </Descriptions>

            <div className={styles.historySection}>
              <Title level={5} style={{ marginTop: 24 }}>Lịch sử thi gần đây</Title>
              <List
                itemLayout="horizontal"
                dataSource={examHistory}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={<Avatar icon={<FileTextOutlined />} style={{ backgroundColor: '#1890ff' }} />}
                      title={item.tenDe}
                      description={
                        <Space>
                          <Text type="secondary">{item.ngayLam}</Text>
                          <Text type="secondary">• Thời gian: {item.thoiGianLam} phút</Text>
                        </Space>
                      }
                    />
                    <Tag color={getScoreColor(item.diem)}>
                      {item.diem} điểm
                    </Tag>
                  </List.Item>
                )}
                locale={{ emptyText: 'Chưa có lịch sử thi' }}
              />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ManageStudents;