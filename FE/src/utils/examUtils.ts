// src/utils/examUtils.ts
export const getDifficultyTag = (questions?: number) => {
    if (!questions || questions === 0) return { color: 'default', text: 'N/A' };
    if (questions < 20) return { color: 'green', text: 'Dễ' };
    if (questions < 40) return { color: 'orange', text: 'Trung bình' };
    return { color: 'red', text: 'Khó' };
};
