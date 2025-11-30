// KnowledgeWeaknessReportModal.tsx (ĐÃ CẬP NHẬT)

import React from 'react';
import {
  Modal,
  Spin,
  Empty,
  Typography,
  List,
  Tag,
  Alert,
  Divider,
  Row,
  Col,
  Statistic, // Thêm Statistic để hiển thị số liệu đẹp hơn
} from 'antd';
import {
  ExperimentOutlined,
  TrophyOutlined,
  QuestionCircleOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined, 
} from '@ant-design/icons';

// Import các Types và Constants cần thiết
import type { Subject } from '@app-types/subject';
import type {
  KnowledgeWeaknessReport,
  SkillAnalysisDetail, // <-- THAY ĐỔI: Import kiểu chi tiết mới
  ReviewQuestion,
} from '@app-types/knowledgeAnalysis';
import { KNOWLEDGE_TYPE_OPTIONS } from '@constants/examOptions';
// Import CSS
import styles from './KnowledgeWeaknessReportModal.module.css'; 

const { Title, Text } = Typography;

// Định nghĩa Props cho component (Giữ nguyên)
interface AnalysisResultModalProps {
  visible: boolean;
  loading: boolean;
  error: string | null;
  report: KnowledgeWeaknessReport | null;
  subjects: Subject[]; 
  onClose: () => void;
}

/**
 * Hàm render báo cáo chi tiết (Đã cập nhật logic Empty)
 */
const renderReport = (reportData: KnowledgeWeaknessReport, subjects: Subject[]) => {
  const knowledgeLabel =
    KNOWLEDGE_TYPE_OPTIONS.find(
      (opt) => opt.value === reportData.knowledgeType
    )?.label || reportData.knowledgeType;

  const subjectName = subjects.find(
    (sub: Subject) => sub.id === reportData.subjectId
  )?.name;

  // === Đọc dữ liệu từ cấu trúc aiAnalysis ===
  const stats = reportData.aiAnalysis.overallStats;
  const critical = reportData.aiAnalysis.criticalWeaknesses || [];
  const improvement = reportData.aiAnalysis.needsImprovement || [];
  
  // Gộp cả hai loại điểm yếu để hiển thị trong 1 danh sách
  const allWeakSkills: SkillAnalysisDetail[] = [...critical, ...improvement].sort(
    (a, b) => b.priorityScore - a.priorityScore // Sắp xếp theo điểm ưu tiên
  );
  
  const reviewQuestions = reportData.wrongQuestions || [];
  
  // Lấy lời khuyên từ insight đầu tiên (nếu có)
  const mainInsight = reportData.aiAnalysis.insights.find(
    (i) => i.type === 'critical_weakness'
  );
  
  const advice = mainInsight 
    ? mainInsight.message 
    : (stats.criticalWeaknessCount > 0 
        ? "Hãy tập trung vào các điểm yếu nghiêm trọng." 
        : "Không tìm thấy điểm yếu rõ rệt nào.");

  return (
    <div>
      {/* === PHẦN 1: TÓM TẮT TIÊU ĐỀ === */}
      <div className={styles.summaryHeader}>
        <Title level={5} style={{ margin: 0 }}>
          Kết quả phân tích cho: <Tag color="blue">{knowledgeLabel}</Tag>
          {subjectName && (
            <>
              <Text type="secondary" style={{ marginLeft: 8, marginRight: 8 }}>
                thuộc môn
              </Text>
              <Tag color="purple">{subjectName}</Tag>
            </>
          )}
        </Title>
      </div>

      {/* === THỐNG KÊ TỔNG QUAN (Dùng <Statistic>) === */}
      <div className={styles.statsRow}>
        <Row gutter={16} justify="center">
          <Col xs={12} sm={6}>
            <Statistic title="Kỹ năng" value={stats.totalSkillsAnalyzed} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="Câu đã trả lời" value={stats.totalQuestionsAnswered} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic 
              title="Chính xác" 
              value={stats.overallAccuracy} 
              precision={2} 
              suffix="%" 
              valueStyle={{ color: stats.overallAccuracy < 50 ? '#cf1322' : '#3f8600' }}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic 
              title="Điểm yếu nghiêm trọng" 
              value={stats.criticalWeaknessCount} 
              valueStyle={{ color: '#cf1322' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Col>
        </Row>
      </div>

      <Divider />

      {/* === PHẦN 2: LỜI KHUYÊN === */}
      {allWeakSkills.length > 0 && (
        <Alert
          message="Ưu tiên hàng đầu"
          description={advice}
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
          style={{ marginBottom: 24 }}
        />
      )}

      <Row gutter={[32, 24]}>
        {/* === CỘT 1: KỸ NĂNG YẾU (Đã cập nhật logic Empty) === */}
        <Col xs={24} md={12}>
          <Title level={5}>
            <TrophyOutlined style={{ color: '#ff4d4f' }} /> Kỹ năng cần cải thiện
          </Title>
          {allWeakSkills.length > 0 ? (
            <List
              className={styles.reportList}
              itemLayout="horizontal"
              dataSource={allWeakSkills} 
              renderItem={(item: SkillAnalysisDetail) => ( 
                <List.Item
                  actions={[
                    <Tag 
                      key="category" 
                      color={item.category === 'Điểm yếu nghiêm trọng' ? 'volcano' : 'warning'}
                    >
                      {item.category}
                    </Tag>,
                    <Tag color="red" key="count">
                      Chính xác: {item.accuracyRate.toFixed(0)}%
                    </Tag>,
                  ]}
                >
                  <List.Item.Meta
                    title={<Text strong>{item.skillName}</Text>}
                    description={`(Đã làm ${item.totalAnswered} câu | Độ tự tin: ${item.confidence})`}
                  />
                </List.Item>
              )}
            />
          ) : (
            // === LOGIC CẬP NHẬT NẰM Ở ĐÂY ===
            (() => {
              // (Hàm IIFE để chạy logic ngay tại chỗ)
              
              // 1. Kiểm tra xem phân tích CÓ chạy không (tức là có dữ liệu để xem xét)
              // (Chúng ta đã biết allWeakSkills.length === 0)
              if (stats.totalSkillsAnalyzed > 0) {
                
                // 2. Kiểm tra xem có kỹ năng nào bị "Chưa đủ dữ liệu" không
                // Chúng ta dùng mảng 'allSkillSummary' để kiểm tra việc này
                const hasInsufficientData = (reportData.aiAnalysis.allSkillSummary || []).some(
                  skill => skill.category === 'Chưa đủ dữ liệu'
                );
                
                if (hasInsufficientData) {
                  // 3a. Nếu CÓ, hiển thị thông báo "Chưa đủ dữ liệu"
                  return <Empty description="Chưa đủ dữ liệu để xác định điểm yếu. Vui lòng làm thêm câu hỏi." />;
                } else {
                  // 3b. Nếu KHÔNG (tức là mọi kỹ năng đều là "Điểm mạnh")
                  return <Empty description="Tuyệt vời! Không tìm thấy kỹ năng yếu nào." />;
                }
              } else {
                // 4. Trường hợp 2: Phân tích KHÔNG chạy (chưa có dữ liệu ban đầu)
                return <Empty description="Chưa có dữ liệu để phân tích." />;
              }
            })()
            // === KẾT THÚC LOGIC CẬP NHẬT ===
          )}
        </Col>

        {/* === CỘT 2: CÂU HỎI CẦN ÔN TẬP === */}
        <Col xs={24} md={12}>
          <Title level={5}>
            <QuestionCircleOutlined style={{ color: '#1890ff' }} /> Câu hỏi ({reviewQuestions.length}) cần ôn tập
          </Title>
          {reviewQuestions.length > 0 ? (
            <List
              className={styles.reportList}
              itemLayout="horizontal"
              dataSource={reviewQuestions}
              renderItem={(item: ReviewQuestion) => (
                <List.Item>
                  <List.Item.Meta
                    title={<Text>{item.content}</Text>} 
                    description={`Kỹ năng: ${item.skill__skillName}`}
                  />
                </List.Item>
              )}
            />
          ) : (
            <Empty description="Không có câu hỏi cụ thể nào cần ôn tập." />
          )}
        </Col>
      </Row>
    </div>
  );
};

/**
 * Component chính của Modal (Giữ nguyên)
 */
const AnalysisResultModal: React.FC<AnalysisResultModalProps> = ({
  visible,
  loading,
  error,
  report,
  subjects,
  onClose,
}) => {
  
  const renderModalContent = () => {
    if (loading) {
      return (
        <div className={styles.loader}>
          <Spin tip="Đang phân tích dữ liệu..." size="large" />
        </div>
      );
    }
    if (error) {
      return (
        <Alert
          message="Lỗi phân tích"
          description={error}
          type="error"
          showIcon
        />
      );
    }
    // Cập nhật: Kiểm tra nếu có report VÀ có aiAnalysis
    if (report && report.aiAnalysis) {
      // Hàm này giờ đã được cập nhật để đọc cấu trúc mới
      return renderReport(report, subjects);
    }
    // Hiển thị khi hook chạy xong nhưng không có report
    return <Empty description="Không tìm thấy dữ liệu phân tích phù hợp." />;
  };

  return (
    <Modal
      title={
        <Title level={4} style={{ margin: 0 }}>
          <ExperimentOutlined style={{ marginRight: 8, color: '#1890ff' }} />
          Báo cáo Phân tích Điểm yếu
        </Title>
      }
      open={visible} // AntD v5+ dùng 'open' thay 'visible'
      onCancel={onClose}
      footer={null} // Không cần nút OK/Cancel
      width={900} // Giữ độ rộng
    >
      {/* Hiển thị nội dung đã được xử lý */}
      {renderModalContent()}
    </Modal>
  );
};

export default AnalysisResultModal; 