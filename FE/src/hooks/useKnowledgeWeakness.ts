// hooks/useKnowledgeWeakness.ts

import { useState, useEffect } from 'react';
import { analysisApi } from '../api/analysisApi'; 
// 1. Chúng ta chỉ cần import KnowledgeWeaknessReport
import type { KnowledgeWeaknessReport } from '../types/knowledgeAnalysis'; 

/**
 * Custom hook để lấy Báo cáo điểm yếu (Weakness Report)
 * @param knowledgeType - Loại kiến thức cần phân tích (ví dụ: 'KhaiNiem'). 
 * @param subjectId - (Tùy chọn) Lọc theo ID môn học.
 */
export const useKnowledgeWeakness = (
  knowledgeType: string | null,
  subjectId?: string 
) => {
  
  // State report vẫn chính xác là KnowledgeWeaknessReport | null
  const [report, setReport] = useState<KnowledgeWeaknessReport | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportData = async () => {
      // Nếu không có knowledgeType, không fetch
      if (!knowledgeType) {
        setReport(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const reportData: KnowledgeWeaknessReport = await analysisApi.getKnowledgeWeaknessReport(
          knowledgeType,
          subjectId
        );
        
        // 3. LƯU KẾT QUẢ
        // reportData bây giờ chính là đối tượng analysis
        setReport(reportData);
        console.log('✅ Lấy báo cáo điểm yếu thành công:', reportData);

      } catch (err: unknown) {
        // 4. HÀM API SẼ THROW ERROR
        let errorMessage = 'Không thể lấy báo cáo điểm yếu';
        if (err instanceof Error) {
          errorMessage = err.message; // Lấy lỗi đã được throw từ service
        }
        console.error('❌ Lỗi khi lấy báo cáo điểm yếu (từ hook):', err);
        setError(errorMessage);
        setReport(null);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();

  }, [knowledgeType, subjectId]); // Dependencies

  // 5. Trả về report (đã là đối tượng analysis)
  return { report, loading, error };
};