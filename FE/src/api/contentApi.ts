// src/api/contentApi.ts

// 💡 CẬP NHẬT: Import apiClient thay vì axios
import apiClient from './apiClient';

// Import các kiểu dữ liệu (types)
import type { Subject } from '../types/subject';
import type { Chapter } from '../types/chapter';
import type { Lesson } from '../types/lesson';
import type { Skill, SkillCreateRequest, SkillListResponse} from '../types/skill';
import type { 
  SubjectListResponse,
  ChapterListResponse,
  LessonListResponse,
  SubjectCreateRequest,
  ChapterCreateRequest,
  LessonCreateRequest,
} from '../types/content'; 

// ============================================
// CONTENT API CLASS
// ============================================

class ContentAPI {

  // ============================================
  // SUBJECTS (MonHoc)
  // ============================================

  async listSubjects(): Promise<SubjectListResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<SubjectListResponse>('subjects/');
      console.log('API response for listSubjects:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching subjects:', error);
      throw error;
    }
  }

  async createSubject(data: SubjectCreateRequest): Promise<Subject> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.post<Subject>('monhoc/create/', data);
      console.log('✅ Subject created');
      return response.data;
    } catch (error) {
      console.error('❌ Error creating subject:', error);
      throw error;
    }
  }

  async getSubject(subjectId: string): Promise<Subject> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<Subject>(`monhoc/${subjectId}/`);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching subject:', error);
      throw error;
    }
  }

  async updateSubject(subjectId: string, data: Partial<SubjectCreateRequest>): Promise<Subject> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.put<Subject>(`monhoc/${subjectId}/update/`, data);
      console.log('✅ Subject updated');
      return response.data;
    } catch (error) {
      console.error('❌ Error updating subject:', error);
      throw error;
    }
  }

  async deleteSubject(subjectId: string): Promise<void> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      await apiClient.delete(`monhoc/${subjectId}/delete/`);
      console.log('✅ Subject deleted');
    } catch (error) {
      console.error('❌ Error deleting subject:', error);
      throw error;
    }
  }

  // ============================================
  // CHAPTERS (Chuong)
  // ============================================

  async listChapters(subjectId: string): Promise<ChapterListResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<ChapterListResponse>('chapters', {
        params: { subjectId }
      });
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching chapters:', error);
      throw error;
    }
  }
  
  async createChapter(data: ChapterCreateRequest): Promise<Chapter> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.post<Chapter>('chuong/create/', data);
      console.log('✅ Chapter created');
      return response.data;
    } catch (error) {
      console.error('❌ Error creating chapter:', error);
      throw error;
    }
  }

  async getChapter(chapterId: string): Promise<Chapter> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<Chapter>(`chuong/${chapterId}/`);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching chapter:', error);
      throw error;
    }
  }

  async updateChapter(chapterId: string, data: Partial<ChapterCreateRequest>): Promise<Chapter> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.put<Chapter>(`chuong/${chapterId}/update/`, data);
      console.log('✅ Chapter updated');
      return response.data;
    } catch (error) {
      console.error('❌ Error updating chapter:', error);
      throw error;
    }
  }

  async deleteChapter(chapterId: string): Promise<void> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      await apiClient.delete(`chuong/${chapterId}/delete/`);
      console.log('✅ Chapter deleted');
    } catch (error) {
      console.error('❌ Error deleting chapter:', error);
      throw error;
    }
  }

  // ============================================
  // LESSONS (BaiHoc)
  // ============================================

  async listLessons(chapterIds: string[]): Promise<LessonListResponse> { 
    if (!chapterIds || chapterIds.length === 0) {
      return { success: true, lessons: [], total: 0 }; 
    }
    const params = new URLSearchParams();
    
    chapterIds.forEach(id => {
      params.append('chapterId', id);
    });

    // 💡 CẬP NHẬT: Bỏ baseURL
    const url = 'lessons/';
    try {
      // 💡 CẬP NHẬT: Dùng apiClient
      const response = await apiClient.get<LessonListResponse>(url, {
        params: params 
      });
      
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching lessons:', error);
      throw error;
    }
  }

  async createLesson(data: LessonCreateRequest): Promise<Lesson> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.post<Lesson>('baihoc/create/', data);
      console.log('✅ Lesson created');
      return response.data;
    } catch (error) {
      console.error('❌ Error creating lesson:', error);
      throw error;
    }
  }

  async getLesson(lessonId: string): Promise<Lesson> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<Lesson>(`baihoc/${lessonId}/`);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching lesson:', error);
      throw error;
    }
  }

  async updateLesson(lessonId: string, data: Partial<LessonCreateRequest>): Promise<Lesson> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.put<Lesson>(`baihoc/${lessonId}/update/`, data);
      console.log('✅ Lesson updated');
      return response.data;
    } catch (error) {
      console.error('❌ Error updating lesson:', error);
      throw error;
    }
  }

  async deleteLesson(lessonId: string): Promise<void> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      await apiClient.delete(`baihoc/${lessonId}/delete/`);
      console.log('✅ Lesson deleted');
    } catch (error) {
      console.error('❌ Error deleting lesson:', error);
      throw error;
    }
  }

  // ============================================
  // SKILLS (KyNang)
  // ============================================

  async listSkills(): Promise<SkillListResponse> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<SkillListResponse>('skills/');
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching skills:', error);
      throw error;
    }
  }

  async createSkill(data: SkillCreateRequest): Promise<Skill> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.post<Skill>('skills/create/', data);
      console.log('✅ Skill created');
      return response.data;
    } catch (error) {
      console.error('❌ Error creating skill:', error);
      throw error;
    }
  }

  async getSkill(skillId: string): Promise<Skill> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.get<Skill>(`skills/${skillId}/`);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching skill:', error);
      throw error;
    }
  }

  async updateSkill(skillId: string, data: Partial<SkillCreateRequest>): Promise<Skill> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      const response = await apiClient.put<Skill>(`skills/${skillId}/update/`, data);
      console.log('✅ Skill updated');
      return response.data;
    } catch (error) {
      console.error('❌ Error updating skill:', error);
      throw error;
    }
  }

  async deleteSkill(skillId: string): Promise<void> {
    try {
      // 💡 CẬP NHẬT: Dùng apiClient và bỏ baseURL
      await apiClient.delete(`skills/${skillId}/delete/`);
      console.log('✅ Skill deleted');
    } catch (error) {
      console.error('❌ Error deleting skill:', error);
      throw error;
    }
  }
}

export const contentAPI = new ContentAPI();