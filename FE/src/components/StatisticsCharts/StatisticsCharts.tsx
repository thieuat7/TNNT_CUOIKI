// src/components/StatisticsCharts/StatisticsCharts.tsx

import React from 'react';
// Import thêm Card và các biểu đồ
import { Typography, Row, Col, Statistic, Descriptions, Tag, Card } from 'antd';
import { Pie } from '@ant-design/charts';
import { IStatistics } from '@app-types/analysis'; // Import kiểu dữ liệu

const { Title, Text } = Typography;

interface Props {
  statistics: IStatistics;
}

// Định nghĩa type cho dữ liệu biểu đồ
interface ChartDatum {
  name: string;
  count: number;
  percent: number;
}

// Định nghĩa type cho formatter return
interface TooltipFormatter {
  name: string;
  value: string;
}

/**
 * Component này hiển thị thống kê mô tả (dạng text và số)
 * VÀ các biểu đồ trực quan hóa về các điểm yếu của bài làm.
 */
const StatisticsCharts: React.FC<Props> = ({ statistics }) => {
  // --- Các hàm tính toán (Giữ nguyên) ---

  const getTopWeakSkills = (count = 5) => {
    return statistics.weaknessBySkill
      .filter((skill) => skill.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, count);
  };

  const topSkills = getTopWeakSkills(5);

  const mainWeaknessKnowledge = statistics.weaknessByKnowledge.reduce(
    (prev, current) => (prev.count > current.count ? prev : current),
    { name: 'N/A', count: 0 },
  );

  const mainWeaknessDifficulty = statistics.weaknessByDifficulty.reduce(
    (prev, current) => (prev.count > current.count ? prev : current),
    { name: 'N/A', count: 0 },
  );

  // --- Cấu hình cho Biểu đồ ---

  // Lọc ra các mục có count > 0 để biểu đồ gọn gàng
  const validKnowledgeData = statistics.weaknessByKnowledge.filter(
    (item) => item.count > 0,
  );
  const validDifficultyData = statistics.weaknessByDifficulty.filter(
    (item) => item.count > 0,
  );

  // 1. Cấu hình biểu đồ tròn cho Kiến thức (ĐÃ SỬA type)
  const knowledgeConfig = {
    appendPadding: 10,
    data: validKnowledgeData,
    angleField: 'count', // Giá trị để tính góc
    colorField: 'name', // Phân loại theo tên
    radius: 0.8,
    label: {
      type: 'spider',
      labelHeight: 28,
      // SỬA Ở ĐÂY: Dùng formatter thay vì content
      formatter: (datum: ChartDatum): string => {
        // datum.percent đã có sẵn, chỉ cần nhân 100
        const percent = (datum.percent * 100).toFixed(1);
        return `${datum.name}\n${percent}%`; // Trả về string có newline
      },
    },
    interactions: [{ type: 'element-selected' }, { type: 'element-active' }],
    tooltip: {
      formatter: (datum: ChartDatum): TooltipFormatter => ({
        name: datum.name,
        value: `${datum.count} câu`,
      }),
    },
  };

  // 2. Cấu hình biểu đồ tròn cho Độ khó (ĐÃ SỬA type)
  const difficultyConfig = {
    appendPadding: 10,
    data: validDifficultyData,
    angleField: 'count',
    colorField: 'name',
    radius: 0.8,
    label: {
      type: 'spider',
      labelHeight: 28,
      // SỬA Ở ĐÂY: Dùng formatter thay vì content
      formatter: (datum: ChartDatum): string => {
        const percent = (datum.percent * 100).toFixed(1);
        return `${datum.name}\n${percent}%`;
      },
    },
    interactions: [{ type: 'element-selected' }, { type: 'element-active' }],
    tooltip: {
      formatter: (datum: ChartDatum): TooltipFormatter => ({
        name: datum.name,
        value: `${datum.count} câu`,
      }),
    },
  };
  // --- Render ---

  return (
    <div>
      <Row gutter={[16, 24]}>
        {/* 1. Thống kê tổng quan */}
        <Col span={24}>
          <Card>
            <Statistic
              title="Tổng số câu trả lời sai"
              value={statistics.totalIncorrect}
              suffix="câu"
            />
          </Card>
        </Col>

        {/* 2. Phân tích Độ khó và Kiến thức (Text) */}
        <Col span={24}>
          <Card>
            <Title level={5} style={{ marginBottom: 16 }}>
              Phân tích chung
            </Title>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Hổng kiến thức chủ yếu">
                <Text strong style={{ color: '#cf1322' }}>
                  {mainWeaknessKnowledge.name}
                </Text>
                <Text>
                  {' '}
                  (chiếm {mainWeaknessKnowledge.count} / {statistics.totalIncorrect} câu sai)
                </Text>
              </Descriptions.Item>

              <Descriptions.Item label="Mức độ sai nhiều nhất">
                <Text strong>{mainWeaknessDifficulty.name}</Text>
                <Text> (với {mainWeaknessDifficulty.count} câu)</Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* 3. BIỂU ĐỒ Phân tích Độ khó và Kiến thức */}
        <Col xs={24} md={12}>
          <Card title="Phân bổ lỗi sai theo Kiến thức">
            {validKnowledgeData.length > 0 ? (
              <Pie {...knowledgeConfig} height={250} />
            ) : (
              <Text type="secondary">Không có dữ liệu.</Text>
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Phân bổ lỗi sai theo Độ khó">
            {validDifficultyData.length > 0 ? (
              <Pie {...difficultyConfig} height={250} />
            ) : (
              <Text type="secondary">Không có dữ liệu.</Text>
            )}
          </Card>
        </Col>

        {/* 4. Phân tích Kỹ năng (Text) */}
        <Col span={24}>
          <Card>
            <Title level={5} style={{ marginBottom: 16 }}>
              Top {topSkills.length} kỹ năng cần cải thiện
            </Title>
            <Descriptions bordered column={1} size="small">
              {topSkills.map((skill, index) => (
                <Descriptions.Item
                  key={index}
                  label={
                    <>
                      <Tag color="blue">Top {index + 1}</Tag>
                      {skill.skillName}
                    </>
                  }
                >
                  {skill.count} lỗi sai
                </Descriptions.Item>
              ))}
              {topSkills.length === 0 && (
                <Descriptions.Item>
                  <Text type="secondary">
                    Không có lỗi sai nào về kỹ năng.
                  </Text>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>  
      </Row>
    </div>
  );
};

export default StatisticsCharts;