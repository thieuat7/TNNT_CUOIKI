import React, { useState, useEffect, useMemo } from 'react'; // --- (THAY ĐỔI 1: Import useMemo) ---
import {
  Card,
  Button,
  Space,
  Tag,
  Typography,
  message,
  Modal,
  Statistic,
  Row,
  Col,
  Tooltip
} from 'antd';
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';

import { AdminTable } from '@components/Admin';
import { QuestionDetailModal } from '@components/Admin'; 
import { 
  getDifficultyColor, 
  getDifficultyText, 
  getKnowledgeTypeText 
} from '@utils/questionUtils'; 
import { useQuestions } from '@hooks/useQuestions';
import type { 
  Question, 
  AnswerChoice, 
  Skill, 
  Difficulty, 
  KnowledgeType
} from '../../types/question'; 
import styles from './ManageQuestions.module.css';

const { Title, Text, Paragraph } = Typography;

const ManageQuestions: React.FC = () => {
  const navigate = useNavigate();

  const { questions: allQuestions, loading, error } = useQuestions();
  
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  useEffect(() => {
    setFilteredQuestions(allQuestions);
  }, [allQuestions]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // --- (THAY ĐỔI 2: Thêm useMemo để tạo filters) ---
  // Tạo danh sách filter cho Kỹ năng
  const skillFilters = useMemo(() => {
    const uniqueSkills = [...new Set(allQuestions.map(q => q.skill.skillName))];
    return uniqueSkills.map(skillName => ({
      text: skillName,
      value: skillName,
    }));
  }, [allQuestions]);

  // Tạo danh sách filter cho Loại kiến thức
  const knowledgeTypeFilters = useMemo(() => {
    const uniqueTypes = [...new Set(allQuestions.map(q => q.knowledgeType))];
    return uniqueTypes.map(type => ({
      text: getKnowledgeTypeText(type as KnowledgeType), // Ép kiểu nếu cần
      value: type,
    }));
  }, [allQuestions]);

  // Tạo danh sách filter cho Độ khó
  const difficultyFilters = useMemo(() => {
    const uniqueDifficulties = [...new Set(allQuestions.map(q => q.difficulty))];
    // Sắp xếp lại cho đúng thứ tự De -> TrungBinh -> Kho
    const difficultyOrder: Difficulty[] = ['De', 'TrungBinh', 'Kho'];
    const sortedDifficulties = uniqueDifficulties.sort((a, b) => 
      difficultyOrder.indexOf(a as Difficulty) - difficultyOrder.indexOf(b as Difficulty)
    );

    return sortedDifficulties.map(d => ({
      text: getDifficultyText(d as Difficulty), // Ép kiểu nếu cần
      value: d,
    }));
  }, [allQuestions]);


  const handleViewDetail = async (question: Question) => {
    // ... (giữ nguyên)
    setSelectedQuestion(question);
    setDetailModalVisible(true);
  };

  const handleEdit = (questionId: number) => {
    // ... (giữ nguyên)
    navigate(`/admin/questions/${questionId}/edit`);
  };

  const handleEditFromModal = (questionId: number) => {
    // ... (giữ nguyên)
    handleEdit(questionId);
    setDetailModalVisible(false); 
  };

  const handleDelete = (questionId: number, content: string) => {
    // ... (giữ nguyên)
    Modal.confirm({
      title: 'Xác nhận xóa câu hỏi',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>Bạn có chắc chắn muốn xóa câu hỏi:</p>
          <Paragraph ellipsis={{ rows: 2 }}>
            <Text strong>{content}</Text>
          </Paragraph>
          <p><Text type="danger">Hành động này không thể hoàn tác!</Text></p>
        </div>
      ),
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          console.log('Deleting question with ID:', questionId);
          const updatedQuestions = filteredQuestions.filter(q => q.questionId !== questionId);
          setFilteredQuestions(updatedQuestions);
          message.success('Xóa câu hỏi thành công (tạm thời)');
        } catch {
          message.error('Không thể xóa câu hỏi');
        }
      }
    });
  };

  const handleSearch = (value: string) => {
    // ... (giữ nguyên)
    const filtered = allQuestions.filter(q =>
      q.content.toLowerCase().includes(value.toLowerCase()) ||
      q.skill.skillName.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredQuestions(filtered);
  };
  const columns: ColumnsType<Question> = [
    {
      title: 'ID',
      // ... (giữ nguyên)
      dataIndex: 'questionId',
      key: 'questionId',
      width: 70,
      align: 'center'
    },
    {
      title: 'Nội dung câu hỏi',
      // ... (giữ nguyên)
      dataIndex: 'content',
      key: 'content',
      width: 300,
      render: (text) => (
        <Tooltip placement="topLeft" title={text}>
          <Text ellipsis={ true }>{text}</Text>
        </Tooltip>
      )
    },
    {
      title: 'Kỹ năng',
      dataIndex: 'skill',
      key: 'skillName',
      render: (skill: Skill) => <Tag color="blue">{skill.skillName}</Tag>,
      filters: skillFilters, // --- (THAY ĐỔI 3: Dùng skillFilters) ---
      onFilter: (value, record) => record.skill.skillName === value
    },
    {
      title: 'Loại kiến thức',
      dataIndex: 'knowledgeType',
      key: 'knowledgeType',
      width: 130,
      render: (knowledgeType) => (
        <Tag color="purple">{getKnowledgeTypeText(knowledgeType)}</Tag>
      ),
      filters: knowledgeTypeFilters, // --- (THAY ĐỔI 4: Dùng knowledgeTypeFilters) ---
      onFilter: (value, record) => record.knowledgeType === value
    },
    {
      title: 'Độ khó',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 110,
      align: 'center',
      render: (difficulty) => (
        <Tag color={getDifficultyColor(difficulty)}>
          {getDifficultyText(difficulty)}
        </Tag>
      ),
      filters: difficultyFilters, // --- (THAY ĐỔI 5: Dùng difficultyFilters) ---
      onFilter: (value, record) => record.difficulty === value,
      sorter: (a, b) => {
        const order = { 'De': 1, 'TrungBinh': 2, 'Kho': 3 };
        return order[a.difficulty as Difficulty] - order[b.difficulty as Difficulty];
      }
    },
    {
      title: 'Số lựa chọn',
      // ... (giữ nguyên)
      dataIndex: 'answerChoices',
      key: 'answerChoices',
      width: 100,
      align: 'center',
      render: (choices: AnswerChoice[]) => choices.length
    },
    {
      title: 'Thao tác',
      // ... (giữ nguyên)
      key: 'action',   
      align: 'center',
      fixed: 'right',
      width: 200,
      render: (_, record: Question) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            Xem
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.questionId)}
          >
            Sửa
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.questionId, record.content)}
          >
            Xóa
          </Button>
        </Space>
      )
    }
  ];

  const stats = {
    // ... (giữ nguyên)
    total: allQuestions.length,
    easy: allQuestions.filter(q => q.difficulty === 'De').length,
    medium: allQuestions.filter(q => q.difficulty === 'TrungBinh').length,
    hard: allQuestions.filter(q => q.difficulty === 'Kho').length
  };

  return (
    <div className={styles.container}>
      {/* ... (Giữ nguyên phần Header) ... */}
      <div className={styles.header}>
        <Title level={2}>Quản lý câu hỏi</Title>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/questions/create')}
        >
          Tạo câu hỏi mới
        </Button>
      </div>

      {/* ... (Giữ nguyên phần Statistics) ... */}
      <Row gutter={[16, 16]} className={styles.statsRow}>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Tổng số câu hỏi"
              value={stats.total}
              prefix={<QuestionCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Câu hỏi dễ"
              value={stats.easy}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Câu hỏi trung bình"
              value={stats.medium}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Câu hỏi khó"
              value={stats.hard}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>
      {/* ... (Giữ nguyên phần Questions Table) ... */}
      <Card className={styles.tableCard}>
        <AdminTable
          columns={columns}
          dataSource={filteredQuestions}
          loading={loading}
          onSearch={handleSearch}
          searchPlaceholder="Tìm kiếm theo nội dung câu hỏi hoặc kỹ năng..."
        />
      </Card>

      {/* ... (Giữ nguyên phần Modal) ... */}
      <QuestionDetailModal
        open={detailModalVisible}
        question={selectedQuestion}
        onClose={() => setDetailModalVisible(false)}
        onEdit={handleEditFromModal}
      />
      
    </div>
  );
};

export default ManageQuestions;