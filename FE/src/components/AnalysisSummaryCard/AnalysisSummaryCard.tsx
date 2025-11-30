// src/components/AnalysisSummaryCard/AnalysisSummaryCard.tsx

import React from 'react';
import { Card } from 'antd';
import { BulbOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import styles from './AnalysisSummaryCard.module.css';

interface Props {
  analysis: string;
}

const AnalysisSummaryCard: React.FC<Props> = ({ analysis }) => {
  return (
    <Card 
      title={<><BulbOutlined style={{ color: '#1890ff' }} /> Đánh giá Năng lực</>} 
      bordered={false}
    >
      {/* 2. THAY ĐỔI NỘI DUNG: 
        Sử dụng ReactMarkdown để hiển thị chuỗi string.
        Nó sẽ tự động chuyển \n thành <br> và **text** thành <strong>text</strong>.
      */}
      <div className={styles.commentaryContent}>
        <ReactMarkdown>{analysis}</ReactMarkdown>
      </div>
    </Card>
  );
};

export default AnalysisSummaryCard;