import { Exam } from '@app-types/exam';

/**
 * Sắp xếp exams theo các tiêu chí
 */
export const sortExams = (exams: Exam[], sortBy: string): Exam[] => {
    // Tạo bản sao mảng để không ảnh hưởng dữ liệu gốc
    const result = [...exams];

    switch (sortBy) {
        // 1. Sắp xếp theo Tên (name)
        case 'name-asc':
            return result.sort((a, b) => a.name.localeCompare(b.name));
        case 'name-desc':
            return result.sort((a, b) => b.name.localeCompare(a.name));

        // 2. Sắp xếp theo Thời gian quy định (timeLimit)
        case 'time-asc':
            return result.sort((a, b) => a.timeLimit - b.timeLimit);
        case 'time-desc':
            return result.sort((a, b) => b.timeLimit - a.timeLimit);

        // 3. Sắp xếp theo Số câu hỏi (totalQuestions)
        // Lưu ý: Vì totalQuestions là optional (?), ta cần fallback về 0 nếu undefined
        case 'questions-asc':
            return result.sort((a, b) => 
                (a.totalQuestions ?? 0) - (b.totalQuestions ?? 0)
            );
        case 'questions-desc':
            return result.sort((a, b) => 
                (b.totalQuestions ?? 0) - (a.totalQuestions ?? 0)
            );
        
        // 4. (Bổ sung) Sắp xếp theo Ngày tạo (dateCreated)
        // Rất hữu ích nếu bạn muốn hiển thị đề mới nhất trước
        case 'date-newest':
            return result.sort((a, b) => 
                new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()
            );
        case 'date-oldest':
            return result.sort((a, b) => 
                new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime()
            );

        default:
            return result;
    }
};