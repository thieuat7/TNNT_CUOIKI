import { Difficulty } from './question';

/**
 * Đề thi (API Response format)
 */
export interface Exam {
  id: number;
  name: string;
  timeLimit: number; 
  dateCreated: string; 
  subject: string;
  totalQuestions?: number;
}

/*
* dùng cho lấy danh sách đề thi
*/
export interface ExamResponse {
  success: boolean;
  exams: Exam[];
  total: number;
}

/**
 * Chi tiết đề thi (câu hỏi nào thuộc đề thi nào)
 */
export interface ExamDetail {
  examId: number;
  questionId: number;
  order: number;
}

export interface FormStructureRule {
  count?: number;
  useDifficulty?: boolean;
  useKnowledgeType?: boolean;
  filters?: {
    difficulty?: string;
    knowledgeType?: string;
  };
}

/**
 * Định nghĩa các giá trị (values) mà Form Ant Design sẽ quản lý
 */
export interface ExamFormValues {
  examName: string;
  subjectId: string;
  scopeType: 'chapter' | 'lesson';
  scopeIds?: string[];
  lessonIds?: string[];
  knowledgeTypes?: string[];
  quantity: number;
  timeLimit: number;
  difficulty: Difficulty;
  useAdvancedStructure: boolean;
  structureRules?: FormStructureRule[];
}

/**
 * Định nghĩa các props (thuộc tính) cho component ExamForm
 */
export interface ExamFormProps {
  initialValues?: Partial<Exam>;
  onSubmit: (values: CreateExamRequest) => Promise<void>;
  isEdit?: boolean;
  loading?: boolean;
}

/**
 * Yêu cầu tạo đề thi mới
 */
export interface ExamRuleFilters {
  difficulty?: string;
  knowledgeType?: string;
}

// Quy tắc cho từng phần trong đề thi
export interface ExamRule {
  type: 'chapter' | 'lesson';
  id: string;
  count: number;
  filters: ExamRuleFilters;
}

export interface ExamStructure {
  rules: ExamRule[];
}

// Yêu cầu tạo đề thi
export interface CreateExamRequest {
  subjectId: string;
  examName: string;
  timeLimit: number;
  examStructure: ExamStructure;
}
/**
 * Phản hồi khi tạo đề thi
 */
export interface CreatedExamInfo {
  id: string;
  name: string;
  totalQuestions: number;
}

export interface CreateExamResponse {
  success: boolean;
  message: string;
  exam: CreatedExamInfo;
}
export interface CreateExamErrorResponse {
  success: false;
  errors: string[];
}
/**
 * Định nghĩa các interface cho việc lấy chi tiết đề thi
 */

// Kiểu cho một lựa chọn
export interface ExamChoice {
  id: number;
  content: string;
}

// Kiểu cho một câu hỏi
export interface ExamQuestion {
  id: number;
  order: number;
  content: string;
  choices: ExamChoice[];
}

// Kiểu cho đối tượng Exam
export interface ExamFull {
  id: number;
  name: string;
  timeLimit: number;
  subject: string;
  questions: ExamQuestion[]; 
}

// Kiểu cho toàn bộ Response trả về từ API
export interface ExamFullResponse {
  success: boolean;
  exam: ExamFull;
  message?: string; 
}

//Kiểu cho dữ liệu trả về sau khi nộp bài thi
export interface ExamResultDetail {
  id: number; 
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeSpent: number; 
}

export interface SubmitExamResponse {
  success: boolean;
  result: ExamResultDetail; 
  errors?: string[];      
}


export interface SubmitExamRequest {
  answers: {
    [questionId: string]: number;
  };
  timeSpent: number;
}