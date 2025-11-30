import React, { useState } from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Typography,
  Statistic,
  Row,
  Col,
  Modal
} from 'antd';
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

// Components & Hooks
import { AdminTable, FilterBar } from '@components/Admin';
import { ExamDetailModal } from '@components/Admin/ExamDetail/ExamPreviewModal'; 
import { useExamManagement } from '@hooks/useExamManagement';
import { useSubject } from '@/hooks/useSubject';
import type { Exam } from '@app-types/exam';
import styles from './ManageExams.module.css';

const { Title, Text } = Typography;

const ManageExams: React.FC = () => {
  const navigate = useNavigate();
  const { subjects } = useSubject();

  // State hiển thị Modal
  const [detailVisible, setDetailVisible] = useState(false);
  // State lưu ID và data sơ bộ của hàng được chọn
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

  const {
    filteredExams,
    loading,
    fetchExams,
    deleteExam,
    handleSearch,
    handleFilter,
    handleClearFilter
  } = useExamManagement();

  // --- Handlers ---

  const handleEdit = (id: number) => {
    navigate(`/admin/exams/${id}/edit`);
  };

  const handleDelete = (id: number, name: string) => {
    // Giả sử bạn có hàm confirmDelete hoặc dùng Modal.confirm của Antd
    Modal.confirm({
        title: 'Xác nhận xóa',
        content: `Bạn có chắc muốn xóa đề thi "${name}" không?`,
        onOk: async () => await deleteExam(id)
    });
  };

  const handleViewClick = (record: Exam) => {
    setSelectedExam(record);
    setDetailVisible(true);
  };

  const handleCloseModal = () => {
    setDetailVisible(false);
    setSelectedExam(null);
  };

  // --- Table Columns ---
  const columns: ColumnsType<Exam> = [
    {
      title: 'Tên đề thi',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div>
          <Text strong>{text}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.subject}
          </Text>
        </div>
      ),
      sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'dateCreated',
      key: 'dateCreated',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
      sorter: (a, b) => dayjs(a.dateCreated).unix() - dayjs(b.dateCreated).unix()
    },
    {
      title: 'Thời gian',
      dataIndex: 'timeLimit',
      key: 'timeLimit',
      align: 'center',
      render: (time) => (
        <Tag icon={<ClockCircleOutlined />} color="blue">
          {time} phút
        </Tag>
      ),
      sorter: (a, b) => a.timeLimit - b.timeLimit
    },
    {
      title: 'Số câu hỏi',
      dataIndex: 'totalQuestions',
      key: 'totalQuestions',
      align: 'center',
      render: (count) => (
        <Tag icon={<FileTextOutlined />} color="purple">
          {count || 0} câu
        </Tag>
      )
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center',
      fixed: 'right',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewClick(record)}
          >
            Xem
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.id)}
          >
            Sửa
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id, record.name)}
          >
            Xóa
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Title level={2}>Quản lý đề thi</Title>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/exams/create')}
        >
          Tạo đề thi mới
        </Button>
      </div>

      {/* Statistics Section */}
      <Row gutter={[16, 16]} className={styles.statsRow}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tổng số đề thi"
              value={filteredExams.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Đề thi hoạt động"
              value={filteredExams.length}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Trung bình câu hỏi"
              value={filteredExams.length > 0
                ? Math.round(filteredExams.reduce((sum, exam) => sum + (exam.totalQuestions || 0), 0) / filteredExams.length)
                : 0
              }
              precision={0}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Môn học"
              value={new Set(filteredExams.map(e => e.subject)).size}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filter Bar */}
      <FilterBar
        onFilter={handleFilter}
        onClear={handleClearFilter}
        showDateRange={true}
        showSubject={true}
        showDifficulty={false}
        subjects={subjects}
      />

      {/* Exams Table */}
      <Card className={styles.tableCard}>
        <AdminTable
          columns={columns}
          dataSource={filteredExams}
          loading={loading}
          onSearch={handleSearch}
          onRefresh={fetchExams}
          searchPlaceholder="Tìm kiếm theo tên đề thi hoặc môn học..."
          showRefresh
        />
      </Card>

      {/* Component hiển thị chi tiết */}
      <ExamDetailModal
        visible={detailVisible}
        examId={selectedExam?.id || null}
        initialData={selectedExam}
        onClose={handleCloseModal}
        onEdit={handleEdit}
      />
    </div>
  );
};

export default ManageExams;