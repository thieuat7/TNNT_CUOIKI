// useExamForm.ts 

import { useState, useEffect, useCallback } from 'react';
import { Form, message } from 'antd';
import type {
  CreateExamRequest,
  ExamRule,
  ExamStructure,
  ExamFormValues,
  ExamFormProps,
  ExamRuleFilters,
} from 'types/exam'; 
import { useLessons } from '@/hooks/useLessons';
import { useSubject } from '@/hooks/useSubject';
import { useChapters } from '@/hooks/useChapters';
import type { RadioChangeEvent } from 'antd';

export const useExamForm = ({ initialValues, onSubmit }: ExamFormProps) => {
  const [form] = Form.useForm<ExamFormValues>();

  // === QUẢN LÝ STATE ===
  const [scopeType, setScopeType] = useState<'chapter' | 'lesson'>('chapter');
  const [selectedSubject, setSelectedSubject] = useState<string | undefined>();
  const [useAdvancedStructure, setUseAdvancedStructure] = useState(false);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // === LOGIC LẤY DỮ LIỆU ===
  const { subjects, loading: loadingSubjects } = useSubject();
  const {
    chapters,
    loading: loadingChapters,
    error: chapterError,
  } = useChapters(selectedSubject);
  const {
    lessons,
    loading: loadingLessons,
    error: lessonError,
  } = useLessons(selectedChapters);

  // === SIDE EFFECTS (useEffect) ===
  useEffect(() => {
    if (chapterError && chapterError !== 'subjectId is required') {
      message.error(`Lỗi tải chương: ${chapterError}`);
    }
  }, [chapterError]);

  useEffect(() => {
    if (lessonError && lessonError !== 'chapterIds are required') {
      message.error(`Lỗi tải bài học: ${lessonError}`);
    }
  }, [lessonError]);
  useEffect(() => {
    if (initialValues) {
      const formValues = {
        examName: initialValues.name,
        subjectId: initialValues.subject, 
        timeLimit: initialValues.timeLimit,
      };
      form.setFieldsValue(formValues ); 

      if (initialValues.subject) {
        setSelectedSubject(initialValues.subject); 
      }
    }
  }, [initialValues, form]);

  // === CÁC HÀM XỬ LÝ (Event Handlers) ===
  
  const handleSubjectChange = useCallback((subjectId: string) => {
    setSelectedSubject(subjectId);
    setSelectedChapters([]);
    form.setFieldsValue({
      scopeIds: undefined,
      lessonIds: undefined,
    });
  }, [form]);

  const handleChapterChange = useCallback((chapterIds: string[]) => {
    setSelectedChapters(chapterIds);
    if (scopeType === 'lesson') {
      form.setFieldsValue({ lessonIds: undefined });
    }
  }, [form, scopeType]);

  const handleScopeTypeChange = useCallback((e: RadioChangeEvent) => {
    const newScopeType = e.target.value as 'chapter' | 'lesson';
    setScopeType(newScopeType);
    form.setFieldsValue({
      scopeIds: undefined,
      lessonIds: undefined,
    });
    setSelectedChapters([]);
  }, [form]);

  // Xử lý khi chuyển đổi giữa chế độ cơ bản và nâng cao
  const handleModeChange = useCallback((checked: boolean) => {
    setUseAdvancedStructure(checked);
    form.setFieldsValue({ useAdvancedStructure: checked });

    if (checked) {
      // Chuyển sang nâng cao
      form.setFieldsValue({
        quantity: undefined,
        knowledgeTypes: undefined,
        difficulty: undefined,
        structureRules: [], 
      });
    } else {
      // Chuyển về cơ bản
      form.setFieldsValue({
        structureRules: undefined,
        quantity: 60, 
        difficulty: undefined,
        knowledgeTypes: [],
      });
    }
  }, [form]);

  const handleReset = useCallback(() => {
    form.resetFields();
    setSelectedSubject(undefined);
    setSelectedChapters([]);
    setUseAdvancedStructure(false);
    setScopeType('chapter');
  }, [form]);

  // === LOGIC SUBMIT (quan trọng nhất) ===
  const handleFormSubmit = useCallback(async (values: ExamFormValues) => {
    const {
      examName,
      subjectId,
      timeLimit,
      useAdvancedStructure: isAdvanced,
      scopeType,
      scopeIds,
      lessonIds,
      quantity,
      difficulty,
      knowledgeTypes,
      structureRules: rawStructureRules, 
    } = values;

    // 1. Xác định phạm vi (ID chương hoặc ID bài học)
    const idsToUse =
      scopeType === 'chapter' ? scopeIds || [] : lessonIds || [];

    if (idsToUse.length === 0) {
      message.error(
        'Vui lòng chọn ít nhất một chương hoặc bài học trong phạm vi.'
      );
      return;
    }

    const finalRules: ExamRule[] = []; 
    const examStructure: ExamStructure = { rules: finalRules };

    // 2. Xây dựng mảng 'finalRules'
    if (isAdvanced) {
      // --- chế độ nâng cao ---
      
      const validStructureRules = rawStructureRules
        ? rawStructureRules.filter(
            (rule) =>
              rule && typeof rule.count === 'number' && rule.count > 0
          )
        : [];
      
      if (validStructureRules.length === 0) {
        message.error('Chế độ nâng cao yêu cầu ít nhất một quy tắc cấu trúc.');
        return;
      }

      for (const id of idsToUse) {
        for (const rule of validStructureRules) { 
          
          // Xây dựng filters an toàn (chỉ thêm key nếu có giá trị)
          const filters: ExamRuleFilters = {};
          if (rule.useDifficulty && rule.filters?.difficulty) {
            filters.difficulty = rule.filters.difficulty;
          }
          if (rule.useKnowledgeType && rule.filters?.knowledgeType) {
            filters.knowledgeType = rule.filters.knowledgeType;
          }

          finalRules.push({
            type: scopeType,
            id: id,
            count: rule.count!, // Đã filter nên chắc chắn có
            filters: filters,
          });
        }
      }
    } else {
      // --- CHẾ ĐỘ CƠ BẢN ---
      const ktsToUse = (knowledgeTypes && knowledgeTypes.length > 0) ? knowledgeTypes : [undefined];
      const totalQuantity = quantity || 0;
      
      if (totalQuantity <= 0) {
        message.error('Vui lòng nhập tổng số câu hỏi lớn hơn 0.');
        return;
      }

      const totalCombinations = idsToUse.length * ktsToUse.length;
      if (totalCombinations === 0) {
         message.error('Không thể tạo quy tắc (lỗi cấu hình cơ bản).');
         return;
      }

      // Logic chia đều câu hỏi
      const countPerCombination = Math.floor(totalQuantity / totalCombinations);
      let remainder = totalQuantity % totalCombinations;

      for (const id of idsToUse) {
        for (const kt of ktsToUse) {
          const currentCount = countPerCombination + (remainder > 0 ? 1 : 0);
          if (remainder > 0) {
            remainder--;
          }
          
          if (currentCount > 0) {
            // Xây dựng filters an toàn
            const filters: ExamRuleFilters = {};
            if (difficulty) {
              filters.difficulty = difficulty;
            }
            if (kt) {
              filters.knowledgeType = kt;
            }

            finalRules.push({
              type: scopeType,
              id: id,
              count: currentCount,
              filters: filters,
            });
          }
        }
      }
    }
    
    examStructure.rules = finalRules;
    
    // 3. Kiểm tra và Gửi dữ liệu
    const totalQuestions = examStructure.rules.reduce((acc, rule) => acc + (rule.count || 0), 0);
    if (examStructure.rules.length === 0 || totalQuestions === 0) {
      message.error('Cấu hình đề thi không tạo ra câu hỏi nào. Vui lòng kiểm tra lại.');
      return;
    }

    // Payload cuối cùng cho API
    const submitData: CreateExamRequest = {
      examName,
      subjectId,
      timeLimit: timeLimit,
      examStructure: examStructure,
    };

    console.log('Dữ liệu gửi đi (Đã xử lý):', submitData);

    setIsSubmitting(true);
    try {
      await onSubmit(submitData);
      console.log('✅ Gửi form thành công', submitData);
      handleReset(); // Reset form sau khi thành công
    } catch (error) {
      console.error('❌ Lỗi khi gửi form:', error);
      message.error('Có lỗi xảy ra khi tạo đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  }, [onSubmit, handleReset]); 

  // === TRẢ VỀ ===
  return {
    form,
    state: {
      scopeType,
      useAdvancedStructure,
      selectedSubject,
      selectedChapters,
      isSubmitting,
    },
    data: {
      subjects,
      loadingSubjects,
      chapters,
      loadingChapters,
      lessons,
      loadingLessons,
    },
    handlers: {
      handleSubjectChange,
      handleChapterChange,
      handleScopeTypeChange,
      handleModeChange,
      handleFormSubmit,
      handleReset,
    },
  };
};