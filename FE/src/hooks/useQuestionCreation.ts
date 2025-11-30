// src/hooks/useQuestionCreation.ts
import { useState, useCallback } from 'react';
import { message } from 'antd';
import axios, { AxiosError } from 'axios'; 
import { 
 QuestionFormResponse, 
 QuestionSubmitData
} from '../types/question';
import { questionApi } from '../api/questionApi';

/**
* Hook quản lý hành động (mutation) tạo câu hỏi.
* Trả về một hàm 'createQuestion' để gọi,
* cùng với các trạng thái 'isCreating', 'createError', 'createdData'.
*/
export const useQuestionCreation = () => {
 // Trạng thái cho chính hành động "tạo"
 const [isCreating, setIsCreating] = useState<boolean>(false);
 const [createdData, setCreatedData] = useState<QuestionFormResponse | null>(null);
 const [createError, setCreateError] = useState<string | null>(null);

 /**
 * Hàm gọi API để tạo câu hỏi.
 * @param payload Dữ liệu câu hỏi theo cấu trúc QuestionSubmitData (JSON BE).
 * @returns Dữ liệu câu hỏi đã được tạo từ API.
 */
 const createQuestion = useCallback(async (payload: QuestionSubmitData) => {
  setIsCreating(true);
  setCreateError(null);
  setCreatedData(null);

  try {
   // 1. Gọi API
   const responseData = await questionApi.createQuestion(payload);
   setCreatedData(responseData);
   
   return responseData; // Trả về dữ liệu cho component
   
  } catch (err) {
   // 3. Xử lý lỗi
   console.error('Create question failed:', err);
   let errorMessage = 'Tạo câu hỏi thất bại. Vui lòng kiểm tra lại dữ liệu.'; 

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
     
    console.error('Response status:', axiosError.response?.status);
   } else if (err instanceof Error) {
    errorMessage = err.message;
   }

   setCreateError(errorMessage);
   message.error(errorMessage); 

   throw new Error(errorMessage);

  } finally {
   setIsCreating(false);
  }
 }, []); 

 return {
  isCreating,
  createError,
  createdData,
  createQuestion,
 };
};