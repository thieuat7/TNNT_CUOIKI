// src/components/AnalysisModal/AnalysisModal.tsx

import React from 'react';
// 1. Import Row, Col, và Divider
import { Modal, Spin, Empty, Typography, Row, Col, Divider } from 'antd'; 
import { BarChartOutlined } from '@ant-design/icons';
import AnalysisSummaryCard from '@components/AnalysisSummaryCard/AnalysisSummaryCard';
// 2. Import component biểu đồ mới
import StatisticsCharts from '@components/StatisticsCharts/StatisticsCharts'; 
import styles from './AnalysisModal.module.css';

import { ISummary } from '@app-types/analysis';

const { Title, Text } = Typography;

interface AnalysisModalProps {
  visible: boolean;
  loading: boolean;
  error: string | null;
  analysisData: ISummary | null;
  onClose: () => void;
}

const AnalysisModal: React.FC<AnalysisModalProps> = ({
  visible,
  loading,
  error,
  analysisData,
  onClose,
}) => {
  // Lấy chuỗi nhận xét (giữ nguyên)
  const analysisString = analysisData?.analysis?.messages
    ? analysisData.analysis.messages.join('\n\n')
    : '';

  return (
    <Modal
      title={
        <Title level={4} style={{ margin: 0 }}>
          <BarChartOutlined style={{ marginRight: 8, color: '#1890ff' }} />
          Đánh giá Năng lực Chi tiết
        </Title>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      // 3. Tăng chiều rộng Modal để chứa cả 2 cột
      width={1200} 
    >
      {loading && (
        <div className={styles.loadingContainer} style={{ minHeight: '400px' }}>
          <Spin tip="Đang tải phân tích..." />
        </div>
      )}

      {error && !loading && (
        <div style={{ padding: '32px 0' }}>
          <Empty description={<Text type="danger">Lỗi: {error}</Text>} />
        </div>
      )}

      {/* 4. Chia layout 2 cột khi có dữ liệu */}
      {analysisData && !loading && (
        <Row gutter={[24, 24]}>
          {/* CỘT TRÁI: BIỂU ĐỒ THỐNG KÊ */}
          <Col xs={24} lg={14}>
            <Title level={4} style={{ marginTop: 0 }}>
              Thống kê điểm yếu
            </Title>
            <StatisticsCharts statistics={analysisData.statistics} />
          </Col>

          {/* Dấu gạch phân cách (cho đẹp) */}
          <Col xs={24} lg={1}>
            <Divider type="vertical" style={{ height: '100%' }} />
          </Col>

          {/* CỘT PHẢI: NHẬN XÉT (component cũ) */}
          <Col xs={24} lg={9}>
            <AnalysisSummaryCard analysis={analysisString} />
          </Col>
        </Row>
      )}
    </Modal>
  );
};

export default AnalysisModal;