// src/hooks/useSkill.ts
import { useState, useEffect } from 'react';
import { contentAPI } from '../api/contentApi';
import { Skill } from '../types/skill'; // Giả sử interface Skill từ file types

export const useSkill = () => {
  // 1. Đảm bảo state dùng đúng tên: skills, setSkills
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSkills = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await contentAPI.listSkills();
        console.log('API response for listSkills:', response);

        // response là { success, skills, total }
        if (response.success && Array.isArray(response.skills)) {
          const formattedSkills: Skill[] = response.skills.map(skill => ({
            id: skill.id,
            name: skill.name,
          }));
          setSkills(formattedSkills);
          console.log('✅ Lấy danh sách kỹ năng thành công:', formattedSkills);
        } else {
          setSkills([]);
          console.warn('API trả về không có kỹ năng hoặc không thành công');
        }
      } catch (err: unknown) {
        console.error('❌ Lỗi khi lấy kỹ năng:', err);
        let errorMessage = 'Không thể lấy danh sách kỹ năng';
        if (err instanceof Error) {
          errorMessage = err.message;
        }
        setError(errorMessage);
        setSkills([]); // Xóa danh sách kỹ năng khi có lỗi
      } finally {
        setLoading(false);
      }
    };

    // 3. Gọi đúng hàm fetchSkills
    fetchSkills();
  }, []); // Dependency rỗng để chạy 1 lần khi mount

  // 4. Trả về đúng state: skills, loading, error
  return { skills, loading, error };
};