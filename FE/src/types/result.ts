// 1. Interface cho đối tượng "exam" lồng bên trong
export interface ExamInfo {
  id: number;
  name: string;
  subject: string;
}

// 2. Interface cho mỗi mục trong mảng "results"
export interface ExamResult {
  id: number;      
  score: number;
  timeTaken: number;  
  dateTaken: string;  
  exam: ExamInfo;     
}

// 3. Interface cho toàn bộ phản hồi API
export interface ExamHistoryResponse {
  success: boolean;
  results: ExamResult[];
  total: number;
}