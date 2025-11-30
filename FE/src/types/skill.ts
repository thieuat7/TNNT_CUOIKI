
/*
    * TypeScript types for Skill entity
*/
export interface Skill {
  id: number;
  name: string;
  lessonId?: string; 
}

export interface SkillCreateRequest {
  name: string;
  description?: string;
}

export interface SkillListResponse {
    success: boolean;
    skills: Skill[];
    total: number;
}

