// src/utils/questionUtils.ts
// (Giả định types nằm ở 'src/types/question')
import type { Difficulty, KnowledgeType } from '../types/question';

export const getDifficultyColor = (difficulty: Difficulty) => {
  switch (difficulty) {
    case 'De': return 'green';
    case 'TrungBinh': return 'orange';
    case 'Kho': return 'red';
    default: return 'default';
  }
};

export const getDifficultyText = (difficulty: Difficulty) => {
  switch (difficulty) {
    case 'De': return 'Dễ';
    case 'TrungBinh': return 'Trung bình';
    case 'Kho': return 'Khó';
    default: return difficulty;
  }
};

export const getKnowledgeTypeText = (knowledgeType: KnowledgeType) => {
  switch (knowledgeType) {
    case 'KhaiNiem': return 'Khái niệm';
    case 'DinhLy': return 'Định lý';
    case 'TinhChat': return 'Tính chất';
    case 'DangBaiTap': return 'Dạng bài tập';
    default: return knowledgeType;
  }
};