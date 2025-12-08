// KnowledgeWeaknessReportModal.tsx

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
  Statistic,
  Tabs,
  Progress,
  Card,
  Collapse
} from 'antd';
import {
  ExperimentOutlined,
  TrophyOutlined,
  QuestionCircleOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  FireOutlined,
  ThunderboltOutlined,
  ReadOutlined,
  RobotOutlined // Icon cho phần AI tư vấn
} from '@ant-design/icons';

import type { Subject } from '@app-types/subject';
import type {
  KnowledgeWeaknessReport,
  SkillAnalysisDetail,
  Insight
} from '@app-types/knowledgeAnalysis';
import { KNOWLEDGE_TYPE_OPTIONS } from '@constants/examOptions';
import styles from './KnowledgeWeaknessReportModal.module.css';

const { Title, Text, Paragraph } = Typography;

interface AnalysisResultModalProps {
  visible: boolean;
  loading: boolean;
  error: string | null;
  report: KnowledgeWeaknessReport | null;
  subjects: Subject[];
  onClose: () => void;
}

// ============================================================================
// 1. COMPONENT CON: Hiển thị danh sách kỹ năng (Tiến độ & Màu sắc)
// ============================================================================
const SkillList = ({ 
  data, 
  type 
}: { 
  data: SkillAnalysisDetail[], 
  type: 'weakness' | 'strength' 
}) => {
  if (!data || data.length === 0) return <Empty description="Không có dữ liệu mục này." />;

  return (
    <List
      itemLayout="vertical"
      dataSource={data}
      renderItem={(item) => {
        const color = type === 'weakness' ? '#ff4d4f' : '#52c41a';
        const status = type === 'weakness' ? 'exception' : 'success';
        
        return (
          <List.Item className={styles.listItemHover} style={{ padding: '12px 0' }}>
            {/* Dòng 1: Tên kỹ năng và Tag phân loại */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <Text strong style={{ fontSize: 16, width: '75%' }}>
                {item.skillName}
              </Text>
              <Tag color={item.category === 'Điểm yếu nghiêm trọng' ? 'volcano' : (type === 'strength' ? 'green' : 'orange')}>
                {item.category}
              </Tag>
            </div>
            
            {/* Dòng 2: Thanh Progress và Chỉ số chi tiết */}
            <Row gutter={24} align="middle">
              <Col span={14}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                   <Text type="secondary" style={{ fontSize: 12 }}>Độ chính xác:</Text>
                   <Text strong style={{ color: color, fontSize: 14 }}>
                     {Math.round(item.accuracyRate)}%
                   </Text>
                </div>
                <Progress 
                  percent={Math.round(item.accuracyRate)} 
                  status={status} 
                  size="small" 
                  strokeColor={color}
                  showInfo={false}
                />
              </Col>
              
              <Col span={10} style={{ textAlign: 'right', borderLeft: '1px solid #f0f0f0' }}>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                   <Text type="secondary" style={{ fontSize: 12 }}>
                     Đã làm: <Text strong>{item.totalAnswered}</Text> câu
                   </Text>
                   <Text type="secondary" style={{ fontSize: 12 }}>
                     Độ tin cậy: <Text strong>{item.confidence}</Text>
                   </Text>
                 </div>
              </Col>
            </Row>
          </List.Item>
        );
      }}
    />
  );
};

// ============================================================================
// 2. COMPONENT CON: Hiển thị lời khuyên văn bản từ AI (Đã nâng cấp parse HTML)
// ============================================================================
const AiConsultationSection = ({ text }: { text ?: string }) => {
  if (!text) return null;

  // HÀM XỬ LÝ TEXT: Tách chuỗi để render in đậm
  const renderFormattedText = (rawText: string) => {
    // 1. Tách chuỗi dựa trên dấu **
    // Ví dụ: "ABC **XYZ** DEF" => ["ABC ", "XYZ", " DEF"]
    const parts = rawText.split('**');

    return parts.map((part, index) => {
      // Logic: Các phần tử ở vị trí lẻ (1, 3, 5...) chính là nội dung nằm giữa **...**
      if (index % 2 === 1) {
        return (
          <Text strong key={index} style={{ color: '#1d39c4' }}>
            {part}
          </Text>
        );
      }
      // Các phần tử chẵn là văn bản thường
      // whiteSpace: 'pre-line' giữ vai trò quan trọng để hiển thị xuống dòng (\n)
      return (
        <span key={index} style={{ whiteSpace: 'pre-line' }}>
          {part}
        </span>
      );
    });
  };

  return (
    <Alert
      message={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <RobotOutlined style={{ fontSize: 18, color: '#1890ff' }} />
          <Text strong style={{ fontSize: 16 }}>Góc tư vấn AI</Text>
        </div>
      }
      description={
        <div style={{ marginTop: 12 }}>
          <Paragraph style={{ fontSize: 15, marginBottom: 0, color: '#262626', lineHeight: '1.6' }}>
            {renderFormattedText(text)}
          </Paragraph>
        </div>
      }
      type="info"
      style={{ 
        marginBottom: 24, 
        border: '1px solid #91caff', 
        background: '#e6f7ff',
        borderRadius: 8 
      }}
    />
  );
};

// ============================================================================
// 3. COMPONENT CON: Hiển thị Insights (Các thẻ Alert cảnh báo/khen ngợi)
// ============================================================================
const AiInsightsSection = ({ insights }: { insights: Insight[] }) => {
  if (!insights || insights.length === 0) return null;

  return (
    <div style={{ marginBottom: 24 }}>
      <Title level={5}><ThunderboltOutlined /> Chi tiết nhận định</Title>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {insights.map((insight, idx) => {
          let type: 'info' | 'warning' | 'success' | 'error' = 'info';
          let icon = <ReadOutlined />;
          
          if (insight.type === 'critical_weakness') {
            type = 'error';
            icon = <WarningOutlined />;
          } else if (insight.type === 'strength') {
            type = 'success';
            icon = <TrophyOutlined />;
          }

          return (
            <Alert
              key={idx}
              message={<Text strong>{insight.message}</Text>}
              type={type}
              showIcon
              icon={icon}
              style={{ borderRadius: 8 }}
            />
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 4. HÀM RENDER CHÍNH (LOGIC XỬ LÝ DỮ LIỆU AN TOÀN)
// ============================================================================
const renderReport = (reportData: KnowledgeWeaknessReport, subjects: Subject[]) => {
  const knowledgeLabel = KNOWLEDGE_TYPE_OPTIONS.find(opt => opt.value === reportData.knowledgeType)?.label || reportData.knowledgeType;
  const subjectName = subjects.find(sub => sub.id === reportData.subjectId)?.name;

  // --- SAFETY CHECK START: Tránh lỗi "Cannot read properties of undefined" ---
  // Nếu aiAnalysis không tồn tại, dùng object rỗng
  const aiAnalysis = reportData.aiAnalysis || {};
  
  // Nếu overallStats không tồn tại, dùng số liệu mặc định là 0
  const overallStats = aiAnalysis.overallStats || {
    totalSkillsAnalyzed: 0,
    overallAccuracy: 0,
    criticalWeaknessCount: 0,
    strengthCount: 0,
    needsImprovementCount: 0
  };

  const criticalWeaknesses = aiAnalysis.criticalWeaknesses || [];
  const needsImprovement = aiAnalysis.needsImprovement || [];
  const strengths = aiAnalysis.strengths || [];
  const insights = aiAnalysis.insights || [];
  const aiText = reportData.aiTextResult; 
  // --- SAFETY CHECK END ---

  // Gộp điểm yếu và sắp xếp theo điểm ưu tiên
  const weakSkills = [...criticalWeaknesses, ...needsImprovement].sort((a, b) => b.priorityScore - a.priorityScore);
  const strongSkills = strengths;
  const wrongQuestions = reportData.wrongQuestions || [];

  // Cấu hình các Tabs
  const items = [
    {
      key: '1',
      label: (
        <span>
          <FireOutlined /> Cần cải thiện <Tag color="volcano" style={{marginLeft: 4}}>{weakSkills.length}</Tag>
        </span>
      ),
      children: <SkillList data={weakSkills} type="weakness" />,
    },
    {
      key: '2',
      label: (
        <span>
          <TrophyOutlined /> Điểm mạnh <Tag color="green" style={{marginLeft: 4}}>{strongSkills.length}</Tag>
        </span>
      ),
      children: <SkillList data={strongSkills} type="strength" />,
    },
    {
      key: '3',
      label: (
        <span>
          <QuestionCircleOutlined /> Câu sai chi tiết <Tag color="default" style={{marginLeft: 4}}>{wrongQuestions.length}</Tag>
        </span>
      ),
      children: (
        <List
          pagination={{ pageSize: 5, align: 'center', showSizeChanger: false }}
          dataSource={wrongQuestions}
          renderItem={(q) => (
            <List.Item>
               <Card 
                 size="small" 
                 type="inner"
                 style={{ width: '100%', background: '#fff1f0', borderColor: '#ffa39e' }}
               >
                 <div style={{marginBottom: 8}}>
                    <Tag color="blue">Kỹ năng: {q.skill__skillName}</Tag>
                 </div>
                 
                 <Text strong style={{color: '#cf1322', marginRight: 8}}>Câu hỏi:</Text> 
                 <div dangerouslySetInnerHTML={{ __html: q.content }} style={{ marginBottom: 12 }} />

                 {/* Phần xem đáp án (Expand) */}
                 {q.correctAnswer && (
                   <Collapse 
                     ghost 
                     size="small" 
                     items={[
                       {
                         key: '1',
                         label: <Text type="secondary" style={{fontSize: 12, fontStyle: 'italic', cursor: 'pointer'}}>Xem đáp án đúng</Text>,
                         children: (
                           <div style={{ marginTop: 8 }}>
                             <div style={{ marginBottom: 8, padding: '10px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
                               <Text type="success" strong>✅ Đáp án đúng:</Text>
                               <div dangerouslySetInnerHTML={{ __html: q.correctAnswer }} style={{ marginTop: 4 }} />
                             </div>
                           </div>
                         )
                       }
                     ]}
                   />
                 )}
               </Card>
            </List.Item>
          )}
        />
      ),
    },
  ];

  return (
    <div>
      {/* HEADER */}
      <div className={styles.summaryHeader} style={{ textAlign: 'center', marginBottom: 24 }}>
        <Title level={4}>
          Báo cáo: <span style={{ color: '#1890ff' }}>{knowledgeLabel}</span> - {subjectName}
        </Title>
      </div>

      {/* STATS CARDS (Hiển thị các con số thống kê) */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card bordered={false} className={styles.statCard}>
            <Statistic title="Tổng kỹ năng" value={overallStats.totalSkillsAnalyzed} prefix={<ExperimentOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className={styles.statCard}>
            <Statistic 
              title="Độ chính xác chung" 
              value={overallStats.overallAccuracy} 
              precision={1} 
              suffix="%" 
              valueStyle={{ color: overallStats.overallAccuracy > 50 ? '#3f8600' : '#cf1322' }} 
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className={styles.statCard}>
            <Statistic title="Điểm yếu" value={overallStats.criticalWeaknessCount} valueStyle={{ color: '#cf1322' }} prefix={<WarningOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className={styles.statCard}>
            <Statistic title="Điểm mạnh" value={overallStats.strengthCount} valueStyle={{ color: '#3f8600' }} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
      </Row>

      {/* --- PHẦN AI ANALYSIS --- */}
      
      {/* 1. Ưu tiên hiển thị Lời khuyên văn bản (Nếu có) */}
      <AiConsultationSection text={aiText} />

      {/* 2. Hiển thị Insights (Các Alert) - LUÔN HIỂN THỊ nếu có dữ liệu */}
      <AiInsightsSection insights={insights} />

      <Divider />

      {/* TABS NỘI DUNG CHI TIẾT */}
      <Tabs defaultActiveKey="1" items={items} type="card" />
    </div>
  );
};

// ============================================================================
// 5. MAIN COMPONENT (MODAL)
// ============================================================================
const AnalysisResultModal: React.FC<AnalysisResultModalProps> = ({
  visible, loading, error, report, subjects, onClose
}) => {
  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={null}
      width={1000}
      centered
      className={styles.reportModal}
    >
      {loading && <div className={styles.loader}><Spin tip="Đang phân tích..." size="large" /></div>}
      
      {error && <Alert message="Lỗi" description={error} type="error" showIcon />}
      
      {/* Chỉ render report khi không loading, không error và có dữ liệu report (dù aiAnalysis thiếu cũng không sao vì đã xử lý) */}
      {!loading && !error && report ? renderReport(report, subjects) : (!loading && !error && <Empty description="Không có dữ liệu" />)}
    </Modal>
  );
};

export default AnalysisResultModal;