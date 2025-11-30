import { useState, useCallback, createElement } from 'react';
import { Modal } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import type { Exam } from '@app-types/exam';

interface UseExamDetailReturn {
  selectedExam: Exam | null;
  detailModalVisible: boolean;
  showDetail: (exam: Exam) => void;
  hideDetail: () => void;
  confirmDelete: (
    idDe: number, 
    tenDe: string, 
    onConfirm: () => Promise<void>
  ) => void;
}

export const useExamDetail = (): UseExamDetailReturn => {
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const showDetail = useCallback((exam: Exam) => {
    setSelectedExam(exam);
    setDetailModalVisible(true);
  }, []);

  const hideDetail = useCallback(() => {
    setDetailModalVisible(false);
    setTimeout(() => setSelectedExam(null), 300);
  }, []);

  const confirmDelete = useCallback((
    idDe: number,
    tenDe: string,
    onConfirm: () => Promise<void>
  ) => {
    Modal.confirm({
      title: 'Xác nhận xóa đề thi',
      icon: createElement(ExclamationCircleOutlined),
      content: `Bạn có chắc chắn muốn xóa đề thi: "${tenDe}"? Hành động này không thể hoàn tác!`,
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: onConfirm,
      centered: true,
      width: 500
    });
  }, []);

  return {
    selectedExam,
    detailModalVisible,
    showDetail,
    hideDetail,
    confirmDelete
  };
};
