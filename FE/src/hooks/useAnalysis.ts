import { useState, useEffect } from 'react';
import { analysisApi } from '../api/analysisApi';
import { ITestResultSummaryResponse, ISummary } from '../types/analysis';

/**
 * Custom hook để lấy dữ liệu phân tích (analysis) cho một bài làm (result)
 * @param resultId - ID của bài làm cần lấy phân tích.
 * Nếu là null, hook sẽ không fetch dữ liệu.
 */
export const useAnalysis = (resultId: string | number | null) => {
  // 2. Đổi kiểu dữ liệu của state để lưu trữ toàn bộ đối tượng ISummary
  const [analysis, setAnalysis] = useState<ISummary | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalysisData = async () => {
      if (!resultId) {
        setAnalysis(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // 3. API trả về ITestResultSummaryResponse
        const response: ITestResultSummaryResponse =
          await analysisApi.getAnalysisByResultId(resultId);

        console.log('API response for getAnalysis:', response);

        if (response.success && response.summary) {
          // 4. Set state bằng đối tượng response.summary (kiểu ISummary)
          setAnalysis(response.summary);
          console.log(
            '✅ Lấy dữ liệu phân tích thành công:',
            response.summary,
          );
        } else {
          setAnalysis(null);
          setError('Không tìm thấy dữ liệu phân tích.');
          console.warn('API trả về không có dữ liệu summary');
        }
      } catch (err: unknown) {
        console.error('❌ Lỗi khi lấy dữ liệu phân tích:', err);
        setError('Không thể lấy dữ liệu phân tích');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysisData();
  }, [resultId]); // Hook sẽ chạy lại khi resultId thay đổi

  // 5. Giá trị trả về 'analysis' giờ là một đối tượng ISummary | null
  return { analysis, loading, error };
};