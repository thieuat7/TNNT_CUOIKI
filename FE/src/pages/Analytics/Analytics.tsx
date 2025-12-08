// src/pages/Analytics/Analytics.tsx

import React, { useState, useEffect } from 'react'; // THAY ĐỔI: Thêm useEffect
import {
 Row,
 Col,
 Spin,
 message,
} from 'antd';
import { Navigate } from 'react-router-dom';
// Bỏ axios vì chúng ta dùng hook
// import axios from 'axios'; 

// 1. IMPORT CÁC COMPONENT CON (Giữ nguyên)
import UserProfileCard from './components/UserProfileCard/UserProfileCard';
import ScoreProgressChart from './components/ScoreProgressChart/ScoreProgressChart';
import RecentActivity from './components/RecentActivity/RecentActivity';
import HistoryTable from './components/HistoryTable/HistoryTable';
import ViewDetailModal from './components/ViewDetailModal/ViewDetailModal';
import AnalysisModal from './components/AnalysisModal/AnalysisModal';
import KnowledgeWeaknessAnalyzer from './components/KnowledgeWeaknessAnalyzer/KnowledgeWeaknessAnalyzer';

// 2. IMPORT HOOKS VÀ TYPES
import { useAuth } from '../../hooks/useAuth';
import { useResult } from '@hooks/useResult';
import { useAnalysis } from '@hooks/useAnalysis';

// THAY ĐỔI: Import hook mới và kiểu chi tiết
import { useResultDetail } from '@hooks/useResultDetail'; 

// Import CSS
import styles from './Analytics.module.css';

// THAY ĐỔI: Xóa interface 'ExamDetail' cục bộ
// interface ExamDetail { ... }

// ============================================
// COMPONENT HỒ SƠ NĂNG LỰC (CHA)
// ============================================
const Analytics: React.FC = () => {
 // --- STATE VÀ HOOKS ---

 const { isAuthenticated, currentUser, loading: authLoading } = useAuth();
 const { results: historyData, loading: resultsLoading, error: resultsError } = useResult();
 // 💡 TÍNH TOÁN SỐ LƯỢNG BÀI LÀM
const totalExamsTaken = historyData ? historyData.length : 0;
 
 // State cho modal Phân tích (Giữ nguyên)
 const [selectedResultId, setSelectedResultId] = useState<string | number | null>(null);
 const { analysis, loading: analysisLoading, error: analysisError } = useAnalysis(selectedResultId);
 const [analysisModalVisible, setAnalysisModalVisible] = useState(false);
 
 // THAY ĐỔI: State cho modal Xem chi tiết (Dùng hook mới)
 const [selectedDetailId, setSelectedDetailId] = useState<number | null>(null);
 const [detailModalVisible, setDetailModalVisible] = useState(false);
 
 // Gọi hook để lấy chi tiết
 const { 
    resultDetail, 
    loading: detailLoading, 
    error: detailError 
  } = useResultDetail(selectedDetailId);
  
  // (Xóa state cũ: selectedExamDetail, detailLoading)

 // --- LOGIC XỬ LÝ DỮ LIỆU (Giữ nguyên) ---
  // (Không thay đổi phần logic cho scoreHistoryChartData và recentActivityData)
 const scoreHistoryChartData = historyData
  .sort((a, b) => new Date(a.dateTaken).getTime() - new Date(b.dateTaken).getTime())
  .map(result => ({
   date: new Date(result.dateTaken).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
   score: result.score,
   examTitle: result.exam.name
  }));

 const recentActivityData = historyData
  .sort((a, b) => new Date(b.dateTaken).getTime() - new Date(a.dateTaken).getTime())
  .slice(0, 5);


 // --- HÀM HỖ TRỢ ---

 // THAY ĐỔI: Cập nhật hàm handleViewDetail
 // Nó sẽ không 'async' nữa, chỉ cần set state
 const handleViewDetail = (examId: number) => {
  setSelectedDetailId(examId); // 1. Đặt ID để hook bắt đầu fetch
  setDetailModalVisible(true); // 2. Mở modal
 };
 
 // THAY ĐỔI: Cập nhật hàm đóng modal chi tiết
 const handleCloseDetailModal = () => {
  setDetailModalVisible(false);
    setSelectedDetailId(null); // 3. Reset ID để hook dừng fetch
 };
 
 // THAY ĐỔI: Thêm useEffect để xử lý lỗi từ hook
 useEffect(() => {
    if (detailError) {
      message.error(`Lỗi khi tải chi tiết: ${detailError}`);
    }
  }, [detailError]);

 const getScoreColor = (score: number) => {
  if (score >= 8) return '#52c41a';
  if (score >= 5) return '#faad14';
  return '#ff4d4f';
 };
 
 const handleCloseAnalysisModal = () => {
  setAnalysisModalVisible(false);
  setSelectedResultId(null); 
 };
 
 const handleOpenAnalysis = (resultId: string | number) => {
  setSelectedResultId(resultId);
  setAnalysisModalVisible(true);
 };

 // --- XỬ LÝ TRẠNG THÁI LOADING/AUTH (Giữ nguyên) ---
  // (Không thay đổi)
 if (authLoading) {
  return <div className={styles.loadingContainer}><Spin size="large" /></div>;
 }

 if (!isAuthenticated) {
  return <Navigate to="/login" replace />;
 }

 // --- RENDER GIAO DIỆN ---

 return (
  <div className={styles.container}>
   <div className={styles.wrapper}>
    {/* Header với UserProfileCard component */}
    <UserProfileCard user={currentUser} 
    isAuthenticated={isAuthenticated} 
    totalExams={totalExamsTaken}

    />
        
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
     <Col xs={24} lg={16}>
      <ScoreProgressChart data={scoreHistoryChartData} loading={resultsLoading} />
     </Col>
     <Col xs={24} lg={8}>
      <RecentActivity 
       data={recentActivityData} 
       loading={resultsLoading} 
       getScoreColor={getScoreColor} 
      />
     </Col>
    </Row>

    <HistoryTable
     data={historyData}
     loading={resultsLoading}
     error={resultsError}
     getScoreColor={getScoreColor}
     onViewDetail={handleViewDetail} 
     onViewAnalysis={handleOpenAnalysis}
    />

        {/* === PHẦN 4 (Giữ nguyên) === */}
    <KnowledgeWeaknessAnalyzer />

    {/* === MODAL XEM LẠI (CHI TIẾT BÀI THI) === */}
        {/* THAY ĐỔI: Cập nhật props cho ViewDetailModal */}
    <ViewDetailModal
     visible={detailModalVisible}
     loading={detailLoading}  // Lấy từ hook
     detail={resultDetail}    // Lấy từ hook
     error={detailError}      // (Thêm prop error nếu modal của bạn có thể hiển thị nó)
     onClose={handleCloseDetailModal} // Đã được cập nhật
     getScoreColor={getScoreColor}
    />

    {/* === MODAL PHÂN TÍCH NĂNG LỰC (Giữ nguyên) === */}
    <AnalysisModal
     visible={analysisModalVisible}
     loading={analysisLoading}
     error={analysisError}
     analysisData={analysis}
     onClose={handleCloseAnalysisModal}
    />
    
   </div>
  </div>
 );
};

export default Analytics;