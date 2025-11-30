import apiClient from './apiClient'; 

import type { 
    ITestResultSummaryResponse
} from '../types/analysis'; 

import type {
    KnowledgeWeaknessApiResponse,
    KnowledgeWeaknessReport
} from '../types/knowledgeAnalysis';

// ============================================
// ANALYSIS API CLASS
// ============================================

class AnalysisAPI {
    // Endpoint gốc cho 'results'
    private endpoint = 'results/';

    /**
    * Lấy dữ liệu phân tích (analysis) cho một kết quả (result) cụ thể.
    * @param resultId - ID của bài làm (result) cần lấy phân tích.
    */
    async getAnalysisByResultId(resultId: string | number): Promise<ITestResultSummaryResponse> {
        try {
            // Xây dựng đường dẫn động, ví dụ: "results/1/analysis/"
            const path = `${this.endpoint}${resultId}/analysis/`;

            // Gọi API bằng apiClient
            const response = await apiClient.get<ITestResultSummaryResponse>(path);

            console.log(`API response for getAnalysisByResultId (${resultId}):`, response.data);
            
            return response.data; 
            
        } catch (error) {
            // Log lỗi rõ ràng hơn
            console.error(`❌ Error fetching analysis for result ${resultId}:`, error);
            throw error;
        }
    }

    // === HÀM LẤY DỮ LIỆU PHÂN TÍCH THEO LOẠI KIẾN THỨC ===
    /**
     * Lấy báo cáo điểm yếu (weakness report) cho user (đã đăng nhập)
     * dựa trên Loại Kiến thức (Knowledge Type).
     *
     * @param knowledgeType Chuỗi loại kiến thức (ví dụ: 'KhaiNiem')
     * @param subjectId (Tùy chọn) ID môn học để lọc (ví dụ: 'HOA_10')
     */
    async getKnowledgeWeaknessReport(
        knowledgeType: string, 
        subjectId?: string
    ): Promise<KnowledgeWeaknessReport> { 
        
        try {
            const path = `${this.endpoint}knowledge`;
            const params = new URLSearchParams({
                knowledge_type: knowledgeType
            });

            if (subjectId) {
                // Key 'monhoc_id' này phải khớp với BE
                params.append('monhoc_id', subjectId); 
            }

            // Gọi API
            const response = await apiClient.get<KnowledgeWeaknessApiResponse>(path, { params });

            console.log(`API response for getKnowledgeWeaknessReport:`, response.data);
            
            if (!response.data.success || !response.data.analysis) {
                 throw new Error(response.data.errors?.[0] || 'Lỗi không xác định từ API');
            }

            return response.data.analysis; 
            
        } catch (error) {
            console.error(`❌ Error fetching knowledge weakness report:`, error);
            throw error;
        }
    }
}



export const analysisApi = new AnalysisAPI();