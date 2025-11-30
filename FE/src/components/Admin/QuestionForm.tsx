import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Space,
  message,
  Divider,
  Radio,
  Tooltip,
} from 'antd';
import { PlusOutlined, MinusCircleOutlined, SaveOutlined, BoldOutlined, ItalicOutlined, UnderlineOutlined } from '@ant-design/icons';
import type { QuestionFormData, QuestionFormProps, QuestionSubmitData } from '../../types/question'; 
import styles from './QuestionForm.module.css';
import { useSkill } from '@hooks/useSkill';
import { DIFFICULTY_OPTIONS, KNOWLEDGE_TYPE_OPTIONS } from '@constants/examOptions';


const { TextArea } = Input;
const { Option } = Select;


const QuestionForm: React.FC<QuestionFormProps> = ({
  initialValues,
  onSubmit,
  loading = false,
  isEdit = false,
}) => {
  const [form] = Form.useForm();
  const [questionContent, setQuestionContent] = useState('');
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number>(0);
  const { skills, loading: skillsLoading, error: skillsError } = useSkill();

  useEffect(() => {
    if (initialValues) {
      // 1. SỬA LỖI: Cập nhật tên trường trong setFieldsValue
      form.setFieldsValue({
        skillId: initialValues.skillId,
        difficulty: initialValues.difficulty,
        knowledgeType: initialValues.knowledgeType,
      });

      if (initialValues.content) {
        setQuestionContent(initialValues.content);
      }

      if (initialValues.choices) {
        // Cập nhật tên Form List là 'choices'
        form.setFieldsValue({
          choices: initialValues.choices.map(choice => ({
            content: choice.content, // Cập nhật tên field là 'content'
          })),
        });

        const correctIndex = initialValues.choices.findIndex(choice => choice.is_correct);
        if (correctIndex !== -1) {
          setCorrectAnswerIndex(correctIndex);
        } else {
          setCorrectAnswerIndex(0);
        }
      }
    }
  }, [initialValues, form]);

  const handleSubmit = async (values: Omit<QuestionFormData, 'content' | 'choices'> & { choices: Array<{ content: string }> }) => {
    try {
      const trimmedContent = questionContent.trim();
      if (!trimmedContent) {
        message.error('Vui lòng nhập nội dung câu hỏi!');
        return;
      }

      // Lấy giá trị từ Form.List với tên mới là 'choices'
      const formChoices = form.getFieldValue('choices') as Array<{ content: string }>;
      
      if (!formChoices || formChoices.length < 2) {
        message.error('Vui lòng nhập ít nhất 2 lựa chọn!');
        return;
      }

      const hasEmptyChoice = formChoices.some(choice => !choice.content.trim());
      if (hasEmptyChoice) {
        message.error('Vui lòng nhập đầy đủ nội dung cho tất cả các lựa chọn!');
        return;
      }
      
      // Tạo đối tượng submitData
      const submitData: QuestionSubmitData = {
        content: trimmedContent, 
        skillId: values.skillId, 
        difficulty: values.difficulty, 
        knowledgeType: values.knowledgeType, 
        choices: formChoices.map((choice, index) => ({
          content: choice.content.trim(), 
          is_correct: index === correctAnswerIndex 
        }))
      };
      
      console.log('Submitting question data (BE format):', submitData);

      await onSubmit(submitData);
      message.success(isEdit ? 'Cập nhật câu hỏi thành công!' : 'Tạo câu hỏi thành công!');
      
      if (!isEdit) {
        form.resetFields();
        setQuestionContent('');
        setCorrectAnswerIndex(0);
        // 2. SỬA LỖI: Cập nhật tên trường khi reset về mặc định
        form.setFieldsValue({
            choices: [ // Đổi từ luaChon -> choices
                { content: '' }, // Đổi từ noiDung -> content
                { content: '' },
                { content: '' },
                { content: '' }
            ]
        });
      }
    } catch (error) {
      message.error('Có lỗi xảy ra, vui lòng thử lại!');
      console.error('Error submitting question:', error);
    }
  };

  return (
    <Card className={styles.formCard}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit} 
        initialValues={{
          difficulty: 'TrungBinh', 
          knowledgeType: 'KhaiNiem',
          choices: [
            { content: '' },
            { content: '' },
            { content: '' },
            { content: '' }
          ]
        }}
      >
        <Form.Item
          label="Nội dung câu hỏi"
          required
          className={styles.editorContainer}
        >
          {/* ...Toolbar giữ nguyên... */}
          <div className={styles.textEditorToolbar}>
            <Tooltip title="Hỗ trợ định dạng Markdown">
              <Space size="small">
                <Button size="small" icon={<BoldOutlined />} type="text" disabled>
                  Bold
                </Button>
                <Button size="small" icon={<ItalicOutlined />} type="text" disabled>
                  Italic
                </Button>
                <Button size="small" icon={<UnderlineOutlined />} type="text" disabled>
                  Underline
                </Button>
              </Space>
            </Tooltip>
          </div>
          <TextArea
            value={questionContent}
            onChange={(e) => setQuestionContent(e.target.value)}
            placeholder="Nhập nội dung câu hỏi... (Hỗ trợ Markdown: **bold**, *italic*, `code`)"
            className={styles.questionTextArea}
            rows={6}
            showCount
            maxLength={2000}
          />
          <div className={styles.markdownHint}>
            💡 Gợi ý: Sử dụng **text** cho chữ đậm, *text* cho chữ nghiêng, `code` cho mã
          </div>
        </Form.Item>

        <Divider>Thông tin câu hỏi</Divider>

        <Space size="large" style={{ width: '100%', marginBottom: 24 }} wrap>
          <Form.Item
            name="skillId" 
            label="Kỹ năng"
            rules={[{ required: true, message: 'Vui lòng chọn kỹ năng!' }]}
            validateStatus={skillsError ? 'error' : undefined}
            help={skillsError ? 'Lỗi: Không tải được danh sách kỹ năng' : undefined}
          >
            <Select
              placeholder={skillsLoading ? 'Đang tải kỹ năng...' : 'Chọn kỹ năng'}
              style={{ width: 200 }}
              loading={skillsLoading}
              disabled={skillsLoading || !!skillsError}
            >
              {skills.map(skill => (
                <Option key={skill.id} value={skill.id}>
                  {skill.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="knowledgeType"
            label="Loại kiến thức"
            rules={[{ required: true, message: 'Vui lòng chọn loại kiến thức!' }]}
          >
            <Select placeholder="Chọn loại kiến thức" style={{ width: 200 }}>
              {KNOWLEDGE_TYPE_OPTIONS.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="difficulty" 
            label="Độ khó"
            rules={[{ required: true, message: 'Vui lòng chọn độ khó!' }]}
          >
            <Select placeholder="Chọn độ khó" style={{ width: 150 }}>
              {DIFFICULTY_OPTIONS.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Space>

        <Divider>Các lựa chọn trả lời</Divider>

        <Form.List name="choices"> 
          {(fields, { add, remove }) => (
            <>
              {fields.map((field, index) => (
                <div key={field.key} className={styles.choiceItem}>
                  <Space align="start" style={{ width: '100%' }}>
                    <Radio
                      checked={correctAnswerIndex === index}
                      onChange={() => setCorrectAnswerIndex(index)}
                      className={styles.correctRadio}
                    >
                      <span className={styles.choiceLabel}>
                        {String.fromCharCode(65 + index)}
                      </span>
                    </Radio>
                    
                    <Form.Item
                      {...field}
                      name={[field.name, 'content']} 
                      rules={[{ required: true, message: 'Vui lòng nhập nội dung lựa chọn!' }]}
                      style={{ flex: 1, margin: 0 }}
                    >
                      <Input
                        placeholder={`Lựa chọn ${String.fromCharCode(65 + index)}`}
                        size="large"
                      />
                    </Form.Item>

                    {fields.length > 2 && (
                      <Button
                        type="text"
                        danger
                        icon={<MinusCircleOutlined />}
                        onClick={() => {
                          remove(field.name);
                          if (correctAnswerIndex === index) {
                            setCorrectAnswerIndex(0);
                          } else if (correctAnswerIndex > index) {
                            setCorrectAnswerIndex(correctAnswerIndex - 1);
                          }
                        }}
                      />
                    )}
                  </Space>
                </div>
              ))}

              {fields.length < 6 && (
                <Form.Item>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<PlusOutlined />}
                  >
                    Thêm lựa chọn
                  </Button>
                </Form.Item>
              )}
            </>
          )}
        </Form.List>

        <div className={styles.correctAnswerNote}>
          <span>✓</span> Chọn ô tròn để đánh dấu **đáp án đúng**
        </div>

        <Divider />

        <Form.Item>
          <Space>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              size="large"
              icon={<SaveOutlined />}
            >
              {isEdit ? 'Cập nhật câu hỏi' : 'Tạo câu hỏi'}
            </Button>
            <Button
              size="large"
              onClick={() => {
                form.resetFields();
                setQuestionContent('');
                setCorrectAnswerIndex(0);
                // Đảm bảo resetFields cũng thiết lập lại list choices trống
                form.setFieldsValue({
                    choices: [
                        { content: '' },
                        { content: '' },
                        { content: '' },
                        { content: '' }
                    ]
                });
              }}
            >
              Đặc lại
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default QuestionForm;