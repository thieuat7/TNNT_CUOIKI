import React from 'react';
import { Card, Spin, Empty } from 'antd';
import { RiseOutlined } from '@ant-design/icons';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import styles from './ScoreProgressChart.module.css';

interface ChartData {
  date: string;
  score: number;
  examTitle: string;
}

interface ScoreProgressChartProps {
  data: ChartData[];
  loading: boolean;
}

const ScoreProgressChart: React.FC<ScoreProgressChartProps> = ({ data, loading }) => {
  return (
    <Card title={<><RiseOutlined /> Tiến độ điểm số</>} className={styles.chartCard}>
      {loading ? <Spin /> : data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 10]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#1e763fff"
              strokeWidth={3}
              name="Điểm số"
            />
          </LineChart>
        </ResponsiveContainer>
      ) : <Empty description="Chưa có dữ liệu điểm số" />}
    </Card>
  );
};

export default ScoreProgressChart;