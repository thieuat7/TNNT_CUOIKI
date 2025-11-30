import React from 'react';
import { Button, Space, Tag, Typography, Modal, Select, Row, Col } from 'antd';
import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AdminTable from '../AdminTable';
// 👇 Import Interface chuẩn cho cả Môn học và Chương
import type { ISubjectSummary } from '@app-types/subject'; 
import type { IChapterSummary } from '@app-types/chapter'; 

const { Text } = Typography;

interface ChapterListProps {
  data: IChapterSummary[];       
  subjects: ISubjectSummary[]; 
  loading: boolean;
  selectedSubject: string | null;
  onEdit: (chapter: IChapterSummary) => void;
  onDelete: (chapter: IChapterSummary) => void;
  onSubjectFilter: (subjectId: string | null) => void;
}

export const ChapterList: React.FC<ChapterListProps> = ({
  data,
  subjects,
  loading,
  selectedSubject,
  onEdit,
  onDelete,
  onSubjectFilter
}) => {

  // Xử lý xác nhận xóa
  const handleDelete = (record: IChapterSummary) => {
    Modal.confirm({
      title: 'Xác nhận xóa chương',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>Bạn có chắc chắn muốn xóa chương: <Text strong>{record.name}</Text>?</p>
          <p>Thuộc môn: <Text type="secondary">{record.subjectName}</Text></p>
        </div>
      ),
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: () => onDelete(record)
    });
  };

  // Định nghĩa cột bảng
  const columns: ColumnsType<IChapterSummary> = [
    {
      title: 'Tên chương',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Môn học',
      dataIndex: 'subjectName', 
      key: 'subjectName',
      width: 200,
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: 'Số bài học',
      dataIndex: 'lessonCount',
      key: 'lessonCount',
      align: 'center',
      width: 120,
      render: (count) => <Tag color="green">{count ?? 0}</Tag>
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

  // Logic lọc dữ liệu client-side 
  // (Lưu ý: Nếu API đã lọc sẵn thì có thể bỏ đoạn này và dùng data trực tiếp)
  const filteredData = selectedSubject
    ? data.filter(c => c.subjectID === selectedSubject)
    : data;

  return (
    <>
      {/* Thanh công cụ lọc */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="Lọc theo môn học"
            value={selectedSubject}
            onChange={onSubjectFilter}
            allowClear
            style={{ width: '100%' }}
            suffixIcon={<SearchOutlined />}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.children as unknown as string)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            {subjects.map(s => (
              // 👇 Cập nhật: idMonHoc -> id, tenMonHoc -> name để khớp với ISubjectSummary
              <Select.Option key={s.id} value={s.id}>
                {s.name}
              </Select.Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* Bảng dữ liệu */}
      <AdminTable
        columns={columns}
        dataSource={filteredData}
        loading={loading}
        showSearch={false}
        showRefresh={false}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `Tổng ${total} chương`
        }}
      />
    </>
  );
};