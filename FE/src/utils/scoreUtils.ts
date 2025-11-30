/**
 * Tính điểm dựa trên số câu đúng
 */
export const calculateScore = (correctAnswers: number, totalQuestions: number): number => {
    if (totalQuestions === 0) return 0;
    return (correctAnswers / totalQuestions) * 10;
};

/**
 * Lấy màu cho điểm số
 */
export const getScoreColor = (score: number): string => {
    if (score >= 8) return '#52c41a'; // green
    if (score >= 5) return '#faad14'; // orange
    return '#ff4d4f'; // red
};

/**
 * Lấy grade từ điểm số
 */
export const getGrade = (score: number): string => {
    if (score >= 9) return 'Xuất sắc';
    if (score >= 8) return 'Giỏi';
    if (score >= 6.5) return 'Khá';
    if (score >= 5) return 'Trung bình';
    return 'Yếu';
};

/**
 * Tính phần trăm
 */
export const calculatePercentage = (value: number, total: number): number => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
};
