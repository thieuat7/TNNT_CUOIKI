import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { examAPI } from '../api/examApi';
import type { Exam } from '../types/exam';
import type { FilterValues } from '../types/fillter';

export const useExamManagement = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [filteredExams, setFilteredExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterValues>({});

  // Fetch danh sách đề thi
  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const response = await examAPI.listExams();
      if (!response.success) {
        message.error('Không thể tải danh sách đề thi');
        return;
      }

      setExams(response.exams);
      setFilteredExams(response.exams);
    } catch (error) {
      console.error('Error fetching exams:', error);
      message.error('Không thể tải danh sách đề thi');
    } finally {
      setLoading(false);
    }
  }, []);

  // Apply search & filters
  const applyFilters = useCallback(() => {
    let result = [...exams];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        exam =>
          exam.name.toLowerCase().includes(term) ||
          exam.subject.toLowerCase().includes(term)
      );
    }

    if (filters.subject) {
      result = result.filter(exam => exam.subject === filters.subject);
    }

    if (filters.dateRange && filters.dateRange[0] && filters.dateRange[1]) {
      const [start, end] = filters.dateRange;
      result = result.filter(exam => {
        const examDate = new Date(exam.dateCreated);
        return examDate >= start.toDate() && examDate <= end.toDate();
      });
    }

    setFilteredExams(result);
  }, [exams, searchTerm, filters]);

  // Handlers
  const handleSearch = useCallback((value: string) => setSearchTerm(value), []);
  const handleFilter = useCallback((filterValues: FilterValues) => setFilters(filterValues), []);
  const handleClearFilter = useCallback(() => {
    setFilters({});
    setSearchTerm('');
  }, []);

  const deleteExam = useCallback(async (examId: number) => {
    try {
      await examAPI.deleteExam(examId);
      message.success('Xóa đề thi thành công');
      await fetchExams();
    } catch (error) {
      console.error('Error deleting exam:', error);
      message.error('Không thể xóa đề thi');
    }
  }, [fetchExams]);

  // Effects
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  return {
    exams,
    filteredExams,
    loading,
    fetchExams,
    deleteExam,
    handleSearch,
    handleFilter,
    handleClearFilter
  };
};
