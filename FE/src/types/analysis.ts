// Định nghĩa cho các mục trong mảng 'weaknessByKnowledge'
export interface IWeaknessByKnowledge {
  type: string;
  name: string;
  count: number;
}

// Định nghĩa cho các mục trong mảng 'weaknessBySkill'
export interface IWeaknessBySkill {
  skillName: string;
  count: number;
}

// Định nghĩa cho các mục trong mảng 'weaknessByDifficulty'
export interface IWeaknessByDifficulty {
  type: string;
  name: string;
  count: number;
}

// Định nghĩa cho đối tượng 'statistics'
export interface IStatistics {
  totalIncorrect: number;
  weaknessByKnowledge: IWeaknessByKnowledge[];
  weaknessBySkill: IWeaknessBySkill[];
  weaknessByDifficulty: IWeaknessByDifficulty[];
}

// Định nghĩa cho đối tượng 'analysis'
export interface IAnalysis {
  messages: string[];       // Mảng các chuỗi nhận xét
  key_highlights: string[]; // Mảng các điểm nhấn chính
  persona: string;
  status: string;
}

// Định nghĩa cho đối tượng 'summary' (chứa cả statistics và analysis)
export interface ISummary {
  statistics: IStatistics;
  analysis: IAnalysis;
}

/**
 * Đây là interface gốc (root) cho toàn bộ phản hồi JSON của bạn.
 * Bạn nên sử dụng type này khi nhận dữ liệu từ API.
 */
export interface ITestResultSummaryResponse {
  success: boolean;
  summary: ISummary;
}