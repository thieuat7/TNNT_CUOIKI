import apiClient from './apiClient'; 

import { 
    StudentResponse,
} from '../types/user';

class UserAPI {
    private endpoint = 'users'; 

    /**
    * Get list of students
    */
    async listStudents(): Promise<StudentResponse> {
        try {
            // 💡 CẬP NHẬT: Dùng apiClient và endpoint
            const response = await apiClient.get<StudentResponse>(`${this.endpoint}/students/`);
            console.log('✅ Get students successful');
            return response.data;
        } catch (error) {
            console.error('❌ Get students failed:', error);
            throw error;
        }
    }
}

export const userApi = new UserAPI();