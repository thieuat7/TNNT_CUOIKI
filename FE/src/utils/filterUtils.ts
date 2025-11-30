import { Exam } from '@app-types/exam';


export interface ExamHistory {
  id: number;
  examName: string;
  score: number;
  date: string; 
}

/**
 * Lọc exams theo search text
 * Cập nhật: ExamData -> Exam, tende -> name
 */
export const filterExamsBySearch = (exams: Exam[], searchText: string): Exam[] => {
  if (!searchText) return exams;
  const lowerSearch = searchText.toLowerCase();
  
  return exams.filter(exam => 
    (exam.name && exam.name.toLowerCase().includes(lowerSearch)) ||
    (exam.subject && exam.subject.toLowerCase().includes(lowerSearch))
  );
};

/**
 * Lọc exams theo subject
 * Cập nhật: ExamData -> Exam
 */
export const filterExamsBySubject = (exams: Exam[], subject?: string): Exam[] => {
  if (!subject || subject === 'all') return exams;
  return exams.filter(exam => exam.subject === subject);
};

/**
 * Lọc history theo date range
 * Cập nhật: ExamHistoryData -> ExamHistory, ngaythi -> date
 */
export const filterHistoryByDateRange = (
  history: ExamHistory[],
  dateFrom?: string | Date, // Hỗ trợ cả string và Date
  dateTo?: string | Date
): ExamHistory[] => {
  if (!dateFrom && !dateTo) return history;
  
  const fromTime = dateFrom ? new Date(dateFrom).getTime() : null;
  const toTime = dateTo ? new Date(dateTo).getTime() : null;

  return history.filter(item => {
    // 👈 Sử dụng item.date thay vì item.ngaythi
    const itemTime = new Date(item.date).getTime(); 

    if (fromTime && toTime) {
      return itemTime >= fromTime && itemTime <= toTime;
    }
    if (fromTime) {
      return itemTime >= fromTime;
    }
    if (toTime) {
      return itemTime <= toTime;
    }
    return true;
  });
};