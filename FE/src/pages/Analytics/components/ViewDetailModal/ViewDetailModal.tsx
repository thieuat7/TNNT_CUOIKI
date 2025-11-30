import React from 'react';
import {
 Modal,
 Spin,
 Empty,
 Button,
 Progress,
 Row,
 Col,
 Descriptions,
 Tag,
 Radio,
 Card,
 Typography,
 Alert
} from 'antd';
import { 
    CheckCircleOutlined, 
    CloseCircleOutlined, 
    ClockCircleOutlined, 
    CalendarOutlined,
    FileDoneOutlined,
    ReadOutlined
} from '@ant-design/icons';

// 1. IMPORT CÁC INTERFACE CẦN THIẾT
// (Đảm bảo đường dẫn này khớp với cấu trúc dự án của bạn)
import { 
    ExamResultDetail, 
    QuestionDetail, 
    Choice 
} from '@app-types/resultDetail'; 

const { Title, Text } = Typography;

// 2. ĐỊNH NGHĨA PROPS CHO MODAL
interface ViewDetailModalProps {
 visible: boolean;
 loading: boolean;
 detail: ExamResultDetail | null; // Dữ liệu chi tiết từ hook
 error: string | null;            // Lỗi từ hook
 onClose: () => void;
 getScoreColor: (score: number) => string;
}

// === CÁC HÀM TIỆN ÍCH (HELPER FUNCTIONS) ===

// Chuyển đổi giây sang "phút:giây"
const formatTime = (totalSeconds: number) => {
 const minutes = Math.floor(totalSeconds / 60);
 const seconds = (totalSeconds % 60).toString().padStart(2, '0');
 return `${minutes}:${seconds}`;
};

// Định dạng ngày
const formatDate = (dateString: string) => {
 return new Date(dateString).toLocaleDateString('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
 });
};

// ============================================
// COMPONENT VIEW DETAIL MODAL
// ============================================
const ViewDetailModal: React.FC<ViewDetailModalProps> = ({
 visible,
 loading,
 detail,
 error,
 onClose,
 getScoreColor,
}) => {

 // === HÀM RENDER NỘI DUNG CHÍNH ===
 const renderContent = () => {
  // --- Trạng thái 1: Đang tải ---
  if (loading) {
   return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
     <Spin size="large" />
    </div>
   );
  }

  // --- Trạng thái 2: Có lỗi ---
  if (error) {
   return (
    <Alert
     message="Không thể tải chi tiết"
     description={error}
     type="error"
     showIcon
     style={{ margin: 20 }}
    />
   );
  }

  // --- Trạng thái 3: Không có dữ liệu (nhưng không lỗi) ---
  if (!detail) {
   return (
    <Empty description="Không tìm thấy dữ liệu chi tiết" style={{ marginTop: 50 }} />
   );
  }
    
  // --- Trạng thái 4: Tải thành công (Hiển thị dữ liệu) ---
  return (
   <div>
    {/* PHẦN 1: TÓM TẮT KẾT QUẢ */}
    <Row gutter={[16, 16]} align="middle">
     {/* Cột điểm số (Progress) */}
     <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
      <Progress
       type="circle"
       percent={detail.percentage}
       width={120}
       format={() => (
        <span style={{ color: getScoreColor(detail.score), fontSize: '24px', fontWeight: 'bold' }}>
         {detail.score}
        </span>
       )}
       strokeColor={getScoreColor(detail.score)}
      />
     </Col>

     {/* Cột thông tin chi tiết (Descriptions) */}
     <Col xs={24} sm={18}>
      <Descriptions bordered column={2} size="small">
       <Descriptions.Item label={<><ReadOutlined /> Môn học</>} span={2}>
                    <Text strong>{detail.exam.subject}</Text>
                </Descriptions.Item>
       <Descriptions.Item label={<><FileDoneOutlined /> Kết quả</>} span={1}>
        <Tag color={detail.percentage >= 50 ? 'success' : 'error'}>
         {detail.correctCount} / {detail.totalQuestions}
        </Tag>
       </Descriptions.Item>
       <Descriptions.Item label={<><ClockCircleOutlined /> Thời gian</>} span={1}>
        {formatTime(detail.timeTaken)}
       </Descriptions.Item>
       <Descriptions.Item label={<><CalendarOutlined /> Ngày thi</>} span={2}>
        {formatDate(detail.dateTaken)}
       </Descriptions.Item>
      </Descriptions>
     </Col>
    </Row>

    <Title level={4} style={{ marginTop: 24, borderTop: '1px solid #f0f0f0', paddingTop: 24 }}>
     Chi tiết câu trả lời
    </Title>
        
    {/* PHẦN 2: DANH SÁCH CÂU HỎI */}
        <div style={{ maxHeight: '50vh', overflowY: 'auto', padding: '8px' }}>
    {detail.questions.map((q: QuestionDetail, index: number) => (
     <Card 
            key={q.question.id} 
            type="inner" 
            style={{ marginBottom: 16 }}
            title={
                <Text>
                    <Tag color={q.isCorrect ? 'green' : 'red'} style={{fontWeight: 'bold'}}>
                        Câu {index + 1}
                    </Tag> 
                    {q.question.content}
                </Text>
            }
          >
      <Radio.Group 
              value={q.userAnswer.id} // Đặt giá trị là câu trả lời của người dùng
              disabled // Không cho phép thay đổi
              style={{ width: '100%' }}
            >
       <Row gutter={[8, 8]}>
        {q.allChoices.map((choice: Choice) => (
         <Col span={24} key={choice.id}>
          <Radio value={choice.id}>
           {choice.content}
           
           {/* Gắn tag "Đáp án đúng" */}
           {choice.isCorrect && (
            <Tag color="green" style={{ marginLeft: 8 }} icon={<CheckCircleOutlined />}>
             Đáp án đúng
            </Tag>
           )}
                        
           {/* Gắn tag "Bạn đã chọn" (nếu sai) */}
           {!choice.isCorrect && choice.id === q.userAnswer.id && (
            <Tag color="red" style={{ marginLeft: 8 }} icon={<CloseCircleOutlined />}>
             Bạn đã chọn
            </Tag>
           )}
          </Radio>
         </Col>
        ))}
       </Row>
      </Radio.Group>
     </Card>
    ))}
        </div>
   </div>
  );
 };

 // === RENDER MODAL CHÍNH ===
 return (
  <Modal
   title={
    <Title level={4} style={{ margin: 0 }}>
     Chi tiết bài thi: {loading ? "Đang tải..." : (detail?.exam.name || "Không rõ")}
    </Title>
   }
   visible={visible}
   onCancel={onClose}
   width={1000} // Tăng chiều rộng modal để xem câu hỏi
   footer={[
    <Button key="close" type="primary" onClick={onClose}>
     Đóng
    </Button>,
   ]}
  >
   {renderContent()}
  </Modal>
 );
};

export default ViewDetailModal;