// src/utils/examUtils.tsx
import React from 'react';
import { Select } from 'antd';

const { Option } = Select;

/**
 * Hàm helper để render các <Option> từ một mảng
 */
export const renderOptions = (options: Array<{ value: string; label: React.ReactNode }>) => {
  return options.map(opt => (
    <Option key={opt.value} value={opt.value}>
      {opt.label}
    </Option>
  ));
};