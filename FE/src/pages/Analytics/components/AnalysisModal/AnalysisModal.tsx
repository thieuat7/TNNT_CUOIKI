// src/components/AnalysisModal/AnalysisModal.tsx

import React from 'react';
import { Modal, Spin, Empty, Typography, Row, Col, Divider } from 'antd';
import { BarChartOutlined } from '@ant-design/icons';
import AnalysisSummaryCard from '@components/AnalysisSummaryCard/AnalysisSummaryCard';
import StatisticsCharts from '@components/StatisticsCharts/StatisticsCharts';

// Import CSS Module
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
  const analysisString = analysisData?.analysis?.messages
    ? analysisData.analysis.messages.join('\n\n')
    : '';

  return (
    <Modal
      // 1. Gắn class CSS cho Modal
      className={styles.analysisModal}
      
      title={
        <Title level={4} style={{ margin: 0 }}>
          {/* 2. Đổi màu icon sang xanh ngọc (#059669) */}
          <BarChartOutlined style={{ marginRight: 8, color: '#059669' }} />
          Đánh giá Năng lực Chi tiết
        </Title>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={1200}
      centered // Căn giữa màn hình
    >
      {loading && (
        <div className={styles.loadingContainer}>
          <Spin tip="Đang tải phân tích..." size="large" />
        </div>
      )}

      {error && !loading && (
        <div style={{ padding: '32px 0', textAlign: 'center' }}>
          <Empty description={<Text type="danger">Lỗi: {error}</Text>} />
        </div>
      )}

      {analysisData && !loading && (
        <Row gutter={[32, 24]}> {/* Tăng gutter để khoảng cách thoáng hơn */}
          
          {/* CỘT TRÁI: BIỂU ĐỒ THỐNG KÊ */}
          <Col xs={24} lg={14}>
            {/* 3. Thêm class style cho tiêu đề */}
            <Title level={4} className={styles.sectionTitle}>
              Thống kê điểm yếu
            </Title>
            <StatisticsCharts statistics={analysisData.statistics} />
          </Col>

          {/* Dấu gạch phân cách */}
          <Col xs={0} lg={1} className={styles.dividerCol}>
            <Divider type="vertical" />
          </Col>

          {/* CỘT PHẢI: NHẬN XÉT */}
          <Col xs={24} lg={9}>
             {/* Có thể thêm tiêu đề cột phải nếu muốn cân đối */}
             <Title level={4} className={styles.sectionTitle}>
              Nhận xét tổng quan
            </Title>
            <AnalysisSummaryCard analysis={analysisString} />
          </Col>
        </Row>
      )}
    </Modal>
  );
};

export default AnalysisModal;