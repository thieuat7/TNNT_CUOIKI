import React, { useState } from 'react';
import {
  Card,
  Button,
  Typography,
  message,
  Modal,
  Form,
  Input,
  Row,
  Col,
  Select,
  Divider
} from 'antd';
import {
  PlusOutlined,
  BookOutlined,
  FolderOutlined,
  FileTextOutlined
} from '@ant-design/icons';

// Import Components
import { SubjectList } from '@components/Admin/SubjectManagement/SubjectList';
import { LessonList } from '@components/Admin/SubjectManagement/LessonList';
import { ChapterList } from '@components/Admin/SubjectManagement/ChapterList'; 

// Import Hooks
import { useChapterSummary } from '@hooks/useChapters'; 
import { useSubjectSummary } from '@hooks/useSubject';
import { useLessonSummary } from '@hooks/useLessons'; 

import styles from './ManageSubjects.module.css';

const { Title } = Typography;
const { TextArea } = Input;

// --- 1. Định nghĩa các Interface (Khuôn mẫu dữ liệu) ---
// Bạn nên chuyển các interface này sang file types.ts riêng nếu dùng ở nhiều nơi
export interface ISubject {
  id: string;
  name: string;
  description?: string;
}

export interface IChapter {
  id: string;
  name: string;
  subjectID: string;
}

export interface ILesson {
  id: string;
  name: string;
  chapterId: string;
}

// Kiểu dữ liệu tổng hợp cho item đang chỉnh sửa
type EditingItemType = ISubject | IChapter | ILesson;

type ViewMode = 'subjects' | 'chapters' | 'lessons';

const ManageSubjects: React.FC = () => {
  // --- State quản lý UI ---
  const [viewMode, setViewMode] = useState<ViewMode>('subjects');
  const [modalVisible, setModalVisible] = useState(false);
  
  // Thay thế any bằng Union Type
  const [editingItem, setEditingItem] = useState<EditingItemType | null>(null);
  
  const [form] = Form.useForm();

  // --- Hook: Quản lý Môn Học ---
  // Giả sử hook trả về mảng ISubject[], nếu không bạn cần ép kiểu ở hook
  const { 
    subjects, 
    loading: subjectLoading, 
    refetch: refetchSubjects 
  } = useSubjectSummary();

  // --- Hook: Quản lý Chương ---
  const { 
    chapters,       
    loading: chapterLoading, 
    refetch: refetchChapters 
  } = useChapterSummary();

  // --- Hook: Quản lý Bài Học ---
  const {
    lessons,
    loading: lessonLoading,
    refetch: refetchLessons
  } = useLessonSummary();

  // --- Filter State ---
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);

  // --- Helpers ---
  const getTypeLabel = (): string => {
    switch (viewMode) {
      case 'subjects': return 'môn học';
      case 'chapters': return 'chương';
      case 'lessons': return 'bài học';
      default: return '';
    }
  };

  // --- Handlers ---

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    
    // Tự động điền Subject ID nếu đang lọc ở tab Chương
    if (viewMode === 'chapters' && selectedSubject) {
      form.setFieldsValue({ subjectID: selectedSubject });
    }
    // Tự động điền Chapter ID nếu đang lọc ở tab Bài học
    if (viewMode === 'lessons' && selectedChapter) {
      form.setFieldsValue({ chapterId: selectedChapter });
    }

    setModalVisible(true);
  };

  // Thay thế any bằng EditingItemType
  const handleEdit = (item: EditingItemType) => {
    setEditingItem(item);
    form.setFieldsValue(item);
    setModalVisible(true);
  };

  // Thay thế any bằng EditingItemType
  const handleDelete = async (item: EditingItemType) => {
    try {
      console.log(`Deleting ${viewMode}:`, item);
      // TODO: Gọi API Delete thực tế tại đây

      message.success(`Xóa ${getTypeLabel()} thành công`);
      
      if (viewMode === 'subjects') refetchSubjects();
      else if (viewMode === 'chapters') refetchChapters();
      else refetchLessons();

    } catch {
      message.error(`Không thể xóa ${getTypeLabel()}`);
    }
  };

  // Thay thế any bằng EditingItemType (Form values sẽ khớp với interface này)
  const handleSubmit = async (values: EditingItemType) => {
    try {
      console.log('Submitting values:', values);
      // TODO: Gọi API Create/Update thực tế tại đây
      
      message.success(editingItem ? `Cập nhật ${getTypeLabel()} thành công` : `Thêm ${getTypeLabel()} thành công`);
      setModalVisible(false);
      
      if (viewMode === 'subjects') refetchSubjects();
      else if (viewMode === 'chapters') refetchChapters();
      else refetchLessons();

    } catch {
      message.error('Có lỗi xảy ra');
    }
  };

  const getModalTitle = () => {
    const action = editingItem ? 'Chỉnh sửa' : 'Thêm';
    return `${action} ${getTypeLabel()}`;
  };

  return (
    <div className={styles.container}>
      <Card className={styles.mainCard}>
        <div className={styles.header}>
          <Title level={3} style={{ margin: 0 }}>
            Quản lý nội dung học tập
          </Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="large"
          >
            Thêm {getTypeLabel()}
          </Button>
        </div>

        <Divider />

        {/* Navigation Tabs */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col>
            <Button
              type={viewMode === 'subjects' ? 'primary' : 'default'}
              icon={<BookOutlined />}
              onClick={() => {
                setViewMode('subjects');
                setSelectedSubject(null);
              }}
            >
              Môn học ({subjects?.length || 0})
            </Button>
          </Col>
          <Col>
            <Button
              type={viewMode === 'chapters' ? 'primary' : 'default'}
              icon={<FolderOutlined />}
              onClick={() => {
                setViewMode('chapters');
                setSelectedChapter(null);
              }}
            >
              Chương ({chapters?.length || 0})
            </Button>
          </Col>
          <Col>
            <Button
              type={viewMode === 'lessons' ? 'primary' : 'default'}
              icon={<FileTextOutlined />}
              onClick={() => setViewMode('lessons')}
            >
              Bài học ({lessons?.length || 0})
            </Button>
          </Col>
        </Row>

        {/* Content Areas - Đã xóa "as any" */}
        {/* Lưu ý: Các Component con (SubjectList, v.v.) cũng cần cập nhật Props Interface để khớp với kiểu dữ liệu */}
        
        {viewMode === 'subjects' && (
          <SubjectList
            data={subjects} 
            loading={subjectLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {viewMode === 'chapters' && (
          <ChapterList
            data={chapters}
            subjects={subjects} 
            loading={chapterLoading}
            selectedSubject={selectedSubject}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSubjectFilter={setSelectedSubject}
          />
        )}

        {viewMode === 'lessons' && (
          <LessonList
            data={lessons}
            subjects={subjects}
            chapters={chapters}
            loading={lessonLoading}
            selectedSubject={selectedSubject}
            selectedChapter={selectedChapter}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSubjectFilter={setSelectedSubject}
            onChapterFilter={setSelectedChapter}
          />
        )}
      </Card>

      {/* Modal Form */}
      <Modal
        title={getModalTitle()}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={600}
        destroyOnHidden={true}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          
          {/* --- FORM MÔN HỌC --- */}
          {viewMode === 'subjects' && (
            <>
              <Form.Item name="id" label="Mã môn học" rules={[{ required: true, message: 'Vui lòng nhập mã môn' }]}>
                <Input placeholder="VD: MATH_10" disabled={!!editingItem} />
              </Form.Item>
              <Form.Item name="name" label="Tên môn học" rules={[{ required: true, message: 'Vui lòng nhập tên môn' }]}>
                <Input placeholder="VD: Toán học lớp 10" />
              </Form.Item>
              <Form.Item name="description" label="Mô tả">
                <TextArea rows={4} placeholder="Mô tả về môn học..." />
              </Form.Item>
            </>
          )}

          {/* --- FORM CHƯƠNG --- */}
          {viewMode === 'chapters' && (
            <>
              <Form.Item name="id" label="Mã chương" rules={[{ required: true, message: 'Vui lòng nhập mã chương' }]}>
                <Input placeholder="VD: CH_MATH_01" disabled={!!editingItem} />
              </Form.Item>

              <Form.Item name="name" label="Tên chương" rules={[{ required: true, message: 'Vui lòng nhập tên chương' }]}>
                <Input placeholder="VD: Hàm số và đồ thị" />
              </Form.Item>

              <Form.Item name="subjectID" label="Môn học" rules={[{ required: true, message: 'Vui lòng chọn môn học' }]}>
                <Select placeholder="Chọn môn học" notFoundContent="Đang tải môn học...">
                  {subjects?.map((s: ISubject) => (
                    <Select.Option key={s.id} value={s.id}>
                      {s.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </>
          )}

          {/* --- FORM BÀI HỌC --- */}
          {viewMode === 'lessons' && (
            <>
              <Form.Item name="id" label="Mã bài học" rules={[{ required: true, message: 'Vui lòng nhập mã bài học' }]}>
                <Input placeholder="VD: L1" disabled={!!editingItem} />
              </Form.Item>
              
              <Form.Item name="name" label="Tên bài học" rules={[{ required: true, message: 'Vui lòng nhập tên bài học' }]}>
                <Input placeholder="VD: Hàm số bậc nhất" />
              </Form.Item>
              
              <Form.Item name="chapterId" label="Chương" rules={[{ required: true, message: 'Vui lòng chọn chương' }]}>
                <Select placeholder="Chọn chương">
                  {chapters?.map((c: IChapter) => (
                    <Select.Option key={c.id} value={c.id}>
                      {c.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default ManageSubjects;