// types.ts

/**
 * 1. Mô tả một CÂU HỎI CẦN ÔN TẬP
 * (Tìm thấy trong analysis.wrongQuestions)
 * (Giao diện này của bạn đã chính xác, giữ nguyên)
 */
export interface ReviewQuestion {
  questionId: number;
  content: string;
  skill__skillName: string;
  correctAnswer: string;
}

/**
 * 2. Mô tả CHI TIẾT PHÂN TÍCH của một KỸ NĂNG
 * (Tìm thấy trong criticalWeaknesses, needsImprovement, strengths, allSkillSummary)
 * (Đây là interface thay thế cho 'WeakSkillSummary' của bạn để khớp với JSON)
 */
export interface SkillAnalysisDetail {
  skillId: number;
  skillName: string;
  totalAnswered: number;
  totalWrong: number;
  totalCorrect: number;
  wrongRate: number;
  accuracyRate: number;
  category: string;
  confidence: string;
  priorityScore: number;
}

/**
 * 3. Thống kê TỔNG QUAN
 * (Tìm thấy trong analysis.aiAnalysis.overallStats)
 */
export interface OverallStats {
  totalSkillsAnalyzed: number;
  totalQuestionsAnswered: number;
  overallAccuracy: number;
  criticalWeaknessCount: number;
  needsImprovementCount: number;
  strengthCount: number;
}

/**
 * 4. Mô tả một "Insight" (thông điệp phân tích)
 * (Tìm thấy trong analysis.aiAnalysis.insights)
 * Lưu ý: 'data' có thể là thống kê chung hoặc chi tiết 1 kỹ năng.
 */
export interface Insight {
  type: string;
  message: string;
  /** Dữ liệu liên quan, có thể là OverallStats hoặc SkillAnalysisDetail */
  data: OverallStats | SkillAnalysisDetail;
}

/**
 * 5. Đối tượng PHÂN TÍCH CỦA AI (Phần lõi)
 * (Tìm thấy trong analysis.aiAnalysis)
 * Đây là đối tượng lồng chứa tất cả các kết quả phân tích.
 */
export interface AiAnalysis {
  overallStats: OverallStats;
  insights: Insight[];
  criticalWeaknesses: SkillAnalysisDetail[];
  needsImprovement: SkillAnalysisDetail[];
  strengths: SkillAnalysisDetail[];
  allSkillSummary: SkillAnalysisDetail[];
}

/**
 * 6. BÁO CÁO ĐIỂM YẾU (Nội dung của 'analysis')
 * (Đây là 'analysis' - cấu trúc chính chứa toàn bộ dữ liệu)
 * (Cập nhật từ 'KnowledgeWeaknessReport' của bạn)
 */
export interface KnowledgeWeaknessReport {
  userId: number;
  knowledgeType: string;
  subjectId: string;
  
  /** Đối tượng chứa tất cả phân tích chi tiết từ AI */
  aiAnalysis: AiAnalysis;
  aiTextResult?: string;
  
  /** Danh sách các câu hỏi sai (lần cuối) */
  wrongQuestions: ReviewQuestion[];
}

/**
 * 7. PHẢN HỒI API (Response)
 * (Đây là cấu trúc JSON gốc trả về)
 * (Cập nhật từ 'KnowledgeWeaknessApiResponse' của bạn)
 */
export interface KnowledgeWeaknessApiResponse {
  success: boolean;
  
  /** Dữ liệu báo cáo chính */
  analysis: KnowledgeWeaknessReport;

  errors ?: string[];
}