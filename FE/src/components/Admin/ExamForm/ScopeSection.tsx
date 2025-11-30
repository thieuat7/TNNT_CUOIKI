import React from 'react';
import { Form, Select, Radio, Spin } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import type { Lesson } from '../../../types/lesson';
import type { Chapter } from '../../../types/chapter';
import type { RadioChangeEvent } from 'antd';
import styles from './ExamForm.module.css';

const { Option } = Select;

interface ScopeSectionProps {
  scopeType: 'chapter' | 'lesson';
  selectedSubject?: string;
  selectedChapters: string[];
  chapters: Chapter[];
  lessons: Lesson[];
  loadingChapters: boolean;
  loadingLessons: boolean;
  onScopeTypeChange: (e: RadioChangeEvent) => void;
  onChapterChange: (chapterIds: string[]) => void;
}

export const ScopeSection: React.FC<ScopeSectionProps> = ({
  scopeType,
  selectedSubject,
  selectedChapters,
  chapters,
  lessons,
  loadingChapters,
  loadingLessons,
  onScopeTypeChange,
  onChapterChange
}) => {
  return (
    <div>
      <h3 className={styles.sectionTitle}>Phạm vi kiến thức</h3>
      
      <Form.Item
        name="scopeType"
        label="Chọn theo"
        rules={[{ required: true }]}
      >
        <Radio.Group onChange={onScopeTypeChange} size="large">
          <Radio.Button value="chapter">Theo chương</Radio.Button>
          <Radio.Button value="lesson">Theo bài học</Radio.Button>
        </Radio.Group>
      </Form.Item>

      {scopeType === 'chapter' ? (
        <Form.Item
          name="scopeIds"
          label="Chọn chương"
          rules={[{ required: true, message: 'Vui lòng chọn ít nhất một chương!' }]}
          tooltip={{
            title: 'Câu hỏi sẽ được lấy ngẫu nhiên từ các chương đã chọn',
            icon: <InfoCircleOutlined />
          }}
        >
          <Select
            mode="multiple"
            placeholder="Chọn một hoặc nhiều chương"
            size="large"
            loading={loadingChapters}
            disabled={!selectedSubject}
            notFoundContent={
              loadingChapters ? <Spin size="small" /> :
              !selectedSubject ? 'Vui lòng chọn môn học trước' :
              'Không có dữ liệu'
            }
            showSearch
            optionFilterProp="children"
            maxTagCount="responsive"
          >
            {Array.isArray(chapters) && chapters.map(chapter => (
              <Option key={chapter.id} value={chapter.id}>
                {chapter.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      ) : (
        <>
          <Form.Item
            name="scopeIds"
            label="Chọn chương"
            rules={[{ required: true, message: 'Vui lòng chọn chương để lọc bài học!' }]}
            tooltip={{
              title: 'Chọn chương trước, sau đó chọn bài học cụ thể',
              icon: <InfoCircleOutlined />
            }}
          >
            <Select
              mode="multiple"
              placeholder="Chọn chương"
              size="large"
              loading={loadingChapters}
              disabled={!selectedSubject}
              onChange={onChapterChange}
              notFoundContent={
                loadingChapters ? <Spin size="small" /> :
                !selectedSubject ? 'Vui lòng chọn môn học trước' :
                'Không có dữ liệu'
              }
              showSearch
              optionFilterProp="children"
              maxTagCount="responsive"
            >
              {Array.isArray(chapters) && chapters.map(chapter => (
                <Option key={chapter.id} value={chapter.id}>
                  {chapter.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="lessonIds"
            label="Chọn bài học"
            rules={[{ required: true, message: 'Vui lòng chọn ít nhất một bài học!' }]}
            tooltip={{
              title: 'Câu hỏi sẽ được lấy từ các bài học đã chọn',
              icon: <InfoCircleOutlined />
            }}
          >
            <Select
              mode="multiple"
              placeholder="Chọn bài học"
              size="large"
              loading={loadingLessons}
              disabled={selectedChapters.length === 0}
              notFoundContent={
                loadingLessons ? <Spin size="small" /> :
                selectedChapters.length === 0 ? 'Vui lòng chọn chương trước' :
                'Không có bài học'
              }
              showSearch
              optionFilterProp="children"
              maxTagCount="responsive"
            >
              {Array.isArray(lessons) && lessons.map(lesson => (
                <Option key={lesson.id} value={lesson.id}>
                  {lesson.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </>
      )}
    </div>
  );
};
