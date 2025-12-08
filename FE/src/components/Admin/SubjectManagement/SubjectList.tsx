import React from 'react';
import { Button, Space, Tag, Typography, Modal } from 'antd';
import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AdminTable from '../AdminTable'; // Giả định đường dẫn này đúng
import type { ISubjectSummary } from '@app-types/subject'; // 👈 Import Interface chuẩn từ file types

const { Text } = Typography;

interface SubjectListProps {
  data: ISubjectSummary[]; // Sử dụng dữ liệu chuẩn từ API
  loading: boolean;
  onEdit: (subject: ISubjectSummary) => void;
  onDelete: (subject: ISubjectSummary) => void;
}

export const SubjectList: React.FC<SubjectListProps> = ({
  data,
  loading,
  onEdit,
  onDelete
}) => {
  
  // Xử lý xác nhận xóa
  const handleDelete = (record: ISubjectSummary) => {
    Modal.confirm({
      title: 'Xác nhận xóa môn học',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>Bạn có chắc chắn muốn xóa môn: <Text strong>{record.name}</Text>?</p>
          <p><Text type="danger">Hành động này sẽ xóa tất cả chương và bài học liên quan!</Text></p>
        </div>
      ),
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: () => onDelete(record)
    });
  };

  // Định nghĩa cột bảng (Map theo key của ISubjectSummary)
  const columns: ColumnsType<ISubjectSummary> = [
    {
      title: 'Mã',
      dataIndex: 'id', // 👈 Cập nhật: idMonHoc -> id
      key: 'id',
      width: 120,
      render: (text) => <Tag color="green">{text}</Tag>
    },
    {
      title: 'Tên môn học',
      dataIndex: 'name', // 👈 Cập nhật: tenMonHoc -> name
      key: 'name',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Mô tả',
      dataIndex: 'description', // 👈 Cập nhật: moTa -> description
      key: 'description',
      ellipsis: true
    },
    {
      title: 'Số chương',
      dataIndex: 'chapterCount', // 👈 Cập nhật: soChuong -> chapterCount
      key: 'chapterCount',
      align: 'center',
      width: 110,
      render: (num) => <Tag color="cyan">{num ?? 0}</Tag> // Fallback 0 nếu null
    },
    {
      title: 'Số bài học',
      dataIndex: 'lessonCount', // 👈 Cập nhật: soBaiHoc -> lessonCount
      key: 'lessonCount',
      align: 'center',
      width: 110,
      render: (num) => <Tag color="blue">{num ?? 0}</Tag>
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

  return (
    <AdminTable
      columns={columns}
      dataSource={data}
      loading={loading}
      showSearch={false}
      showRefresh={false}
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showTotal: (total) => `Tổng ${total} môn học`
      }}
    />
  );
};