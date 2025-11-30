// src/hooks/useCreateExam.ts
import { useState, useCallback } from 'react';
import axios, { AxiosError } from 'axios'; 
import { 
  CreateExamRequest, 
  CreateExamResponse 
} from '../types/exam';
import { examAPI } from '../api/examApi';

/**
 * Hook quản lý hành động (mutation) tạo đề thi.
 * Trả về một hàm 'createExam' để gọi,
 * cùng với các trạng thái 'isCreating', 'createError', 'createdData'.
 */
export const useExamCreation = () => {
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [createdData, setCreatedData] = useState<CreateExamResponse | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  /**
   * Hàm gọi API để tạo đề thi.
   * Được bọc trong useCallback.
   */
  const createExam = useCallback(async (payload: CreateExamRequest) => {
    setIsCreating(true);
    setCreateError(null);
    setCreatedData(null);

    try {
      // 1. Gọi API
      const responseData = await examAPI.createExam(payload);
      setCreatedData(responseData);
      
      // 2. Thành công
      
      return responseData; // Trả về dữ liệu cho component
      
    } catch (err) {
      // 3. Xử lý lỗi (theo phong cách của useAuth)
      console.error('Create exam failed:', err);
      let errorMessage = 'Tạo đề thi thất bại'; 

      // Xử lý lỗi Axios cụ thể
      if (axios.isAxiosError(err)) {
        const axiosError = err as AxiosError;
        
        // Cố gắng lấy tin nhắn lỗi từ response data của backend
        const responseErrorData = axiosError.response?.data as { 
          message?: string; 
          error?: string; 
          errors?: string[];
        };

        errorMessage = 
          responseErrorData?.message ||
          responseErrorData?.error ||
          (responseErrorData?.errors && responseErrorData.errors[0]) ||
          errorMessage;
          
        console.error('Response data:', axiosError.response?.data);
        console.error('Response status:', axiosError.response?.status);
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setCreateError(errorMessage);
      
      throw new Error(errorMessage);

    } finally {
      setIsCreating(false);
    }
  }, []); 

  return {
    isCreating,
    createError,
    createdData,
    createExam, 
  };
};