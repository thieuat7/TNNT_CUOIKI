import { useState, useEffect } from 'react';
import { resultApi } from '../api/resultApi';
// Import các kiểu (type) chi tiết mà bạn đã tạo
import { 
    ExamResultDetail, 
    ExamResultDetailResponse 
} from '../types/resultDetail';

/**
 * Hook tùy chỉnh để lấy chi tiết của một kết quả bài thi bằng ID
 * @param id - ID của kết quả bài thi cần lấy chi tiết. 
 * Có thể là null | undefined nếu chưa có ID.
 */
export const useResultDetail = (id: number | null | undefined) => {
    // 1. Trạng thái lưu trữ chi tiết kết quả, ban đầu là null
    const [resultDetail, setResultDetail] = useState<ExamResultDetail | null>(null);
    
    // 2. Trạng thái loading, ban đầu là true để hiển thị khi đang tải
    const [loading, setLoading] = useState<boolean>(true);
    
    // 3. Trạng thái lỗi
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // 4. Nếu không có ID, không gọi API, đặt loading=false
        if (!id) {
            setLoading(false);
            setResultDetail(null);
            return; // Dừng effect
        }

        const fetchResultDetail = async () => {
            setLoading(true);
            setError(null);
            
            try {
                // 5. Gọi hàm API mới: getExamResultDetail(id)
                const response: ExamResultDetailResponse = await resultApi.getExamResultDetail(id);
                
                console.log(`API response for getExamResultDetail (ID: ${id}):`, response);

                // 6. Kiểm tra response.success và response.result (thay vì .results)
                if (response.success && response.result) {
                    setResultDetail(response.result);
                    console.log(`✅ Lấy chi tiết kết quả (ID: ${id}) thành công:`, response.result);
                } else {
                    setResultDetail(null);
                    console.warn(`API trả về không có kết quả chi tiết (ID: ${id})`);
                }
            } catch (err: unknown) {
                console.error(`❌ Lỗi khi lấy chi tiết kết quả (ID: ${id}):`, err);
                let errorMessage = 'Không thể lấy chi tiết kết quả';
                if (err instanceof Error) {
                    errorMessage = err.message;
                }
                setError(errorMessage);
                setResultDetail(null);
            } finally {
                setLoading(false);
            }
        };

        fetchResultDetail();

    // 7. Thêm [id] vào mảng dependency
    // Hook sẽ chạy lại mỗi khi giá trị 'id' thay đổi
    }, [id]); 

    // 8. Trả về trạng thái chi tiết (resultDetail)
    return { resultDetail, loading, error };
};