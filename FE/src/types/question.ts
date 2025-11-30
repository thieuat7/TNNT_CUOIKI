/**
 * Mức độ khó của câu hỏi.
 * Phải khớp chính xác với giá trị trong 'DoKhoChoices' của model Question.
 */
export type Difficulty = 'De' | 'TrungBinh' | 'Kho';

/**
 * Loại kiến thức.
 * Phải khớp chính xác với giá trị trong 'LoaiKienThucChoices' của model Question.
 */
export type KnowledgeType = 'KhaiNiem' | 'DinhLy' | 'TinhChat' | 'DangBaiTap';

// =================================================================
// 2. INTERFACE DỮ LIỆU (KHỚP VỚI API RESPONSE)
// =================================================================

/**
 * Thông tin Kỹ năng (Skill) được lồng trong Câu hỏi.
 * Khớp với đối tượng 'skill' trả về từ BE.
 */
export interface Skill {
  skillId: number;
  skillName: string;
}

/**
 * Lựa chọn trả lời.
 * Khớp với các đối tượng trong mảng 'answerChoices' trả về từ BE.
 */
export interface AnswerChoice {
  choiceId: number;
  content: string;
  isCorrectAnswer: boolean; // Khớp chính xác với key 'isCorrectAnswer'
}

/**
 * Đại diện cho một Câu hỏi đầy đủ (Full Question).
 * Đây là cấu trúc chính bạn nhận được cho mỗi câu hỏi
 * từ service 'list_all_questions'.
 */
export interface Question {
  questionId: number;
  content: string;
  difficulty: Difficulty;       // Sử dụng type 'Difficulty' đã định nghĩa ở trên
  knowledgeType: KnowledgeType; // Sử dụng type 'KnowledgeType' đã định nghĩa ở trên
  skill: Skill;                 // Đối tượng Skill lồng ghép
  answerChoices: AnswerChoice[];  // Mảng các lựa chọn trả lời
}

// =================================================================
// 3. INTERFACE CHO API RESPONSE (TRẢ VỀ)
// =================================================================

/**
 * Cấu trúc response cho API lấy danh sách câu hỏi
 * (ví dụ: GET /api/questions)
 */
export interface QuestionListResponse {
  success: boolean;
  questions: Question[]; // Sử dụng interface Question đã định nghĩa
  total: number;
  
  // Các trường này có thể giữ lại nếu BE của bạn hỗ trợ phân trang
  page?: number;
  limit?: number;
  totalPages?: number;
}

/**
 * Cấu trúc response cho API lấy/tạo/cập nhật 1 câu hỏi
 * (ví dụ: GET /api/questions/1)
 */
export interface QuestionResponse {
  success: boolean;
  question: Question; // Sử dụng interface Question đã định nghĩa
  message?: string;
}

// =================================================================
// 4. INTERFACE CHO API REQUEST (GỬI ĐI)
// =================================================================

/**
 * Dữ liệu gửi đi khi TẠO MỚI một câu hỏi
 * (ví dụ: POST /api/questions)
 * * LƯU Ý: Các trường này có thể cần điều chỉnh
 * tùy theo logic API 'create_question' của bạn.
 */
export interface CreateQuestionRequest {
  content: string;
  optionA: string; // Giả định BE sẽ xử lý 'optionA'...'optionD'
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D'; // Giả định
  
  difficulty: Difficulty;       // Sử dụng type 'Difficulty'
  knowledgeType: KnowledgeType; // Sử dụng type 'KnowledgeType'
  
  // Các ID để xác định vị trí của câu hỏi
  subjectId: string;
  chapterId?: string;
  lessonId?: string;
  
  explanation?: string;
}

/**
 * Dữ liệu gửi đi khi CẬP NHẬT một câu hỏi
 * (ví dụ: PUT /api/questions/1)
 */
export type UpdateQuestionRequest = Partial<CreateQuestionRequest>;


// Danh sách các interface để tạo và cập nhật câu hỏi
export  interface QuestionSubmitData {
  content: string; 
  difficulty: Difficulty;
  skillId: number;
  knowledgeType: KnowledgeType;
  choices: Array<{
    content: string;
    is_correct: boolean; 
  }>;
}

export interface QuestionFormData {
  content: string;
  difficulty: Difficulty;
  skillId: number;
  knowledgeType: KnowledgeType;
  choices: Array<{
    content: string;
    is_correct: boolean;
  }>;
}

export interface QuestionFormProps {
  initialValues?: Partial<QuestionFormData>;
  onSubmit: (values: QuestionSubmitData) => Promise<void>; 
  loading?: boolean;
  isEdit?: boolean;
}

export interface QuestionBriefResponse {
  id: number;
  content: string;
}
export interface QuestionFormResponse {
  success: boolean;
  message?: string;
  question?: QuestionBriefResponse;
}
