import React from 'react';
import { Card, Empty } from 'antd';
import styles from './ChartCard.module.css';

interface ChartCardProps {
  title: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
  loading?: boolean;
  height?: number;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  extra,
  children,
  loading = false,
  height = 300
}) => {
  return (
    <Card
      title={title}
      extra={extra}
      className={styles.chartCard}
      loading={loading}
    >
      <div className={styles.chartContainer} style={{ height }}>
        {children || <Empty description="Không có dữ liệu" />}
      </div>
    </Card>
  );
};

export default ChartCard;
