import React from 'react';
import { Button, Space, Tag, Typography, Modal, Select, Row, Col } from 'antd';
import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AdminTable from '../AdminTable';

// Import Interface chuẩn
import type { ILessonSummary } from '@app-types/lesson';
import type { IChapterSummary } from '@app-types/chapter';
import type { ISubjectSummary } from '@app-types/subject';

const { Text } = Typography;

interface LessonListProps {
  data: ILessonSummary[];       // Dữ liệu bài học từ API
  subjects: ISubjectSummary[];  // Danh sách môn để lọc
  chapters: IChapterSummary[];  // Danh sách chương để lọc/lookup
  loading: boolean;
  selectedSubject: string | null;
  selectedChapter: string | null;
  onEdit: (lesson: ILessonSummary) => void;
  onDelete: (lesson: ILessonSummary) => void;
  onSubjectFilter: (subjectId: string | null) => void;
  onChapterFilter: (chapterId: string | null) => void;
}

export const LessonList: React.FC<LessonListProps> = ({
  data,
  subjects,
  chapters,
  loading,
  selectedSubject,
  selectedChapter,
  onEdit,
  onDelete,
  onSubjectFilter,
  onChapterFilter
}) => {
  
  // Xử lý xóa
  const handleDelete = (record: ILessonSummary) => {
    Modal.confirm({
      title: 'Xác nhận xóa bài học',
      icon: <ExclamationCircleOutlined />,
      content: `Bạn có chắc chắn muốn xóa bài học: "${record.name}"?`,
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: () => onDelete(record)
    });
  };

  // Định nghĩa cột
  const columns: ColumnsType<ILessonSummary> = [
    {
      title: 'Tên bài học',
      dataIndex: 'name', // 👈 Cập nhật: tenBaiHoc -> name
      key: 'name',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Chương',
      dataIndex: 'chapterName', // 👈 Hiển thị tên chương trực tiếp từ API
      key: 'chapterName',
      width: 250,
      render: (text, record) => (
        // Nếu API trả về chapterName thì hiển thị, nếu không fallback về chapterId
        <Tag>{text || record.chapterId}</Tag>
      )
    },
    {
      title: 'Số kỹ năng',
      dataIndex: 'skillCount', // 👈 Cập nhật: soKyNang -> skillCount
      key: 'skillCount',
      align: 'center',
      width: 120,
      render: (num) => <Tag color="purple">{num ?? 0}</Tag>
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          />
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          />
        </Space>
      )
    }
  ];

  // --- LOGIC LỌC DỮ LIỆU (Client-side) ---
  
  // 1. Lọc danh sách bài học hiển thị trong bảng
  const filteredData = data.filter(lesson => {
    // Nếu đang chọn chương cụ thể -> chỉ hiện bài của chương đó
    if (selectedChapter) {
      return lesson.chapterId === selectedChapter;
    }
    
    // Nếu chỉ chọn môn học -> tìm bài thuộc các chương của môn đó
    if (selectedSubject) {
      // Tìm chương chứa bài học này
      const parentChapter = chapters.find(c => c.id === lesson.chapterId);
      // Kiểm tra xem chương đó có thuộc môn đang chọn không
      return parentChapter?.subjectID === selectedSubject;
    }
    
    return true;
  });

  // 2. Lọc danh sách chương trong Dropdown (chỉ hiện chương thuộc môn đã chọn)
  const filteredChaptersDropdown = selectedSubject
    ? chapters.filter(c => c.subjectID === selectedSubject)
    : chapters;

  return (
    <>
      {/* Filter Bar */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="Lọc theo môn học"
            value={selectedSubject}
            onChange={(value) => {
              onSubjectFilter(value);
              onChapterFilter(null); // Reset filter chương khi đổi môn
            }}
            allowClear
            showSearch
            optionFilterProp="children"
            style={{ width: '100%' }}
            suffixIcon={<SearchOutlined />}
          >
            {subjects.map(s => (
              <Select.Option key={s.id} value={s.id}>
                {s.name}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="Lọc theo chương"
            value={selectedChapter}
            onChange={onChapterFilter}
            allowClear
            showSearch
            optionFilterProp="children"
            style={{ width: '100%' }}
            disabled={!selectedSubject} // Chỉ cho chọn chương khi đã chọn môn
          >
            {filteredChaptersDropdown.map(c => (
              <Select.Option key={c.id} value={c.id}>
                {c.name}
              </Select.Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* Table */}
      <AdminTable
        columns={columns}
        dataSource={filteredData}
        loading={loading}
        showSearch={false}
        showRefresh={false}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `Tổng ${total} bài học`
        }}
      />
    </>
  );
};