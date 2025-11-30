import React, { useState } from 'react';
import {
  Card,
  Select,
  Row,
  Col,
  Typography,
  Button,
  message,
} from 'antd';
import {
  ExperimentOutlined,
  BookOutlined,
  FilterOutlined,
} from '@ant-design/icons';

// 1. IMPORT HOOKS VÀ CONSTANTS
import { useKnowledgeWeakness } from '@hooks/useKnowledgeWeakness';
import { useSubject } from '@hooks/useSubject';
import { KNOWLEDGE_TYPE_OPTIONS } from '@constants/examOptions';
import type { Subject } from '@app-types/subject';

// 2. IMPORT COMPONENT CON MỚI
import AnalysisResultModal from '../KnowledgeWeaknessReportModal/KnowledgeWeaknessReportModal'; 

// Import CSS
import styles from './KnowledgeWeaknessAnalyzer.module.css';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

// ==============================================================
// COMPONENT CHÍNH (CHA)
// ==============================================================
const KnowledgeWeaknessAnalyzer: React.FC = () => {
  // --- State cho Modal ---
  const [isModalVisible, setIsModalVisible] = useState(false);

  // --- State cho Bộ lọc (chọn bên ngoài) ---
  const [selectedKnowledgeType, setSelectedKnowledgeType] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | undefined>(undefined);

  // --- State để kích hoạt Hook (chỉ chạy khi nhấn nút) ---
  const [analysisKnowledgeType, setAnalysisKnowledgeType] = useState<string | null>(null);
  const [analysisSubjectId, setAnalysisSubjectId] = useState<string | undefined>(undefined);

  // --- Gọi Hooks ---
  const {
    subjects,
    loading: subjectsLoading,
    error: subjectsError,
  } = useSubject();

  const {
    report,
    loading: reportLoading,
    error: reportError,
  } = useKnowledgeWeakness(analysisKnowledgeType, analysisSubjectId);

  // --- Hàm xử lý ---
  const handleAnalyzeClick = () => {
    if (!selectedKnowledgeType) {
      message.warning('Vui lòng chọn loại kiến thức để phân tích.');
      return;
    }
    // Kích hoạt hook
    setAnalysisKnowledgeType(selectedKnowledgeType);
    setAnalysisSubjectId(selectedSubjectId);
    // Mở modal
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    // Tắt hook
    setAnalysisKnowledgeType(null);
    setAnalysisSubjectId(undefined);
  };

  // --- Render Component chính ---
  return (
    <>
      {/* Card chứa bộ lọc */}
      <Card
        title={
          <Title level={4} style={{ margin: 0 }}>
            <ExperimentOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            Phân tích Điểm yếu theo Loại Kiến thức
          </Title>
        }
        bordered={false}
        style={{ marginTop: 16 }}
      >
        <Paragraph type="secondary" style={{ marginBottom: 24 }}>
          Chọn loại kiến thức và môn học (tùy chọn), sau đó nhấn "Phân tích" 
          để xem báo cáo chi tiết về các kỹ năng bạn cần cải thiện.
        </Paragraph>
        
        {/* === PHẦN BỘ LỌC === */}
        <Row gutter={[16, 16]} className={styles.filterBar}>
          <Col xs={24} md={12}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              <BookOutlined /> 1. Chọn loại kiến thức (bắt buộc):
            </Text>
            <Select
              style={{ width: '100%' }}
              placeholder="Chọn loại kiến thức..."
              options={KNOWLEDGE_TYPE_OPTIONS}
              onChange={(value) => setSelectedKnowledgeType(value)}
              value={selectedKnowledgeType}
            />
          </Col>
          <Col xs={24} md={12}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              <FilterOutlined /> 2. Lọc theo môn học (tùy chọn):
            </Text>
            <Select
              style={{ width: '100%' }}
              placeholder="Tất cả môn học"
              allowClear
              loading={subjectsLoading}
              onChange={(value) => setSelectedSubjectId(value)}
              value={selectedSubjectId}
            >
              <Option value={undefined}>Tất cả môn học</Option>
              {subjects.map((subject: Subject) => (
                <Option key={subject.id} value={subject.id}>
                  {subject.name}
                </Option>
              ))}
            </Select>
            {subjectsError && (
              <Text type="danger" style={{ fontSize: '12px', marginTop: 4 }}>
                {subjectsError}
              </Text>
            )}
          </Col>
        </Row>

        {/* === NÚT KÍCH HOẠT PHÂN TÍCH === */}
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Button 
            type="primary" 
            size="large" 
            icon={<ExperimentOutlined />}
            onClick={handleAnalyzeClick}
            loading={reportLoading} // Gắn loading vào nút
          >
            Phân tích Ngay
          </Button>
        </div>
      </Card>

      {/* === MODAL HIỂN THỊ KẾT QUẢ ===
        Truyền tất cả dữ liệu cần thiết xuống component con
      */}
      <AnalysisResultModal
        visible={isModalVisible}
        loading={reportLoading}
        error={reportError}
        report={report}
        subjects={subjects} 
        onClose={handleCancel}
      />
    </>
  );
};

export default KnowledgeWeaknessAnalyzer;