// Định nghĩa cho một lựa chọn (trong mảng allChoices)
export interface Choice {
  id: number;
  content: string;
  isCorrect: boolean;
}

// Định nghĩa cho câu trả lời đã chọn (userAnswer và correctAnswer)
export interface SelectedAnswer {
  id: number;
  content: string;
}

// Định nghĩa cho đối tượng "question" (thông tin gốc của câu hỏi)
export interface Question {
  id: number;
  content: string;
  difficulty: string;
  knowledgeType: string;
  skillName: string;
}

// Định nghĩa cho một câu hỏi chi tiết trong danh sách (bao gồm câu hỏi, lựa chọn, và câu trả lời)
export interface QuestionDetail {
  question: Question;
  allChoices: Choice[];
  userAnswer: SelectedAnswer;
  correctAnswer: SelectedAnswer;
  isCorrect: boolean;
}

// Định nghĩa cho thông tin đề thi (phần "exam")
export interface ExamInfo {
  id: number;
  name: string;
  timeLimit: number;
  subject: string;
}

// Định nghĩa cho thông tin người dùng (phần "user")
export interface UserInfo {
  id: number;
  fullName: string;
  email: string;
}

// Định nghĩa cho đối tượng "result" (kết quả chính)
export interface ExamResultDetail {
  id: number;
  score: number;
  timeTaken: number;
  dateTaken: string; 
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  exam: ExamInfo;
  user: UserInfo;
  questions: QuestionDetail[];
}

// Định nghĩa cho toàn bộ đối tượng JSON trả về
export interface ExamResultDetailResponse {
  success: boolean;
  result: ExamResultDetail;
}