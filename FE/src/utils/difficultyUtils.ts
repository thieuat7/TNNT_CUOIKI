/**
 * Xác định độ khó dựa trên số lượng câu hỏi
 */
export const getDifficultyTag = (questions?: number) => {
    if (!questions || questions === 0) return { color: 'default', text: 'N/A' };
    if (questions < 20) return { color: 'green', text: 'Dễ' };
    if (questions < 40) return { color: 'orange', text: 'Trung bình' };
    return { color: 'red', text: 'Khó' };
};

/**
 * Xác định độ khó từ enum
 */
export const getDifficultyFromEnum = (difficulty: 'De' | 'TrungBinh' | 'Kho') => {
    switch (difficulty) {
        case 'De':
            return { color: 'green', text: 'Dễ' };
        case 'TrungBinh':
            return { color: 'orange', text: 'Trung bình' };
        case 'Kho':
            return { color: 'red', text: 'Khó' };
        default:
            return { color: 'default', text: 'N/A' };
    }
};
