// Hook quản lý logic làm bài thi (Exam Logic)

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Modal, message } from 'antd';
import { useExamFull } from './useExamFull'; 
import { useSubmitExam } from './useSubmitExam'; 

export const useExamLogic = () => {
    // --- 1. CÁC HOOKS CƠ BẢN & LẤY DỮ LIỆU ---
    const navigate = useNavigate(); // Dùng để chuyển trang sau khi nộp bài
    const { id } = useParams<{ id: string }>(); // Lấy ID đề thi từ URL
    const examId = Number(id) || null;

    // Hook lấy toàn bộ dữ liệu đề thi từ API (Custom Hook)
    const { exam, loading, error } = useExamFull(examId);
    // Hook xử lý việc gửi API nộp bài (Custom Hook)
    const { submitExam, isSubmitting } = useSubmitExam();

    // --- 2. QUẢN LÝ STATE (TRẠNG THÁI) CỦA GIAO DIỆN ---
    
    // Quản lý vị trí câu hỏi đang hiển thị (0 là câu đầu tiên)
    const [currentQuestion, setCurrentQuestion] = useState<number>(0);
    
    // QUAN TRỌNG: Lưu trữ đáp án người dùng chọn
    // Dạng object: { "ID_Câu_Hỏi": "ID_Đáp_Án" } -> Tra cứu cực nhanh O(1)
    const [answers, setAnswers] = useState<Record<number, number>>({});
    
    // Quản lý thời gian còn lại (tính bằng Giây)
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    
    // Quản lý hiển thị Modal xác nhận nộp bài (True = hiện, False = ẩn)
    const [isSubmitModalVisible, setIsSubmitModalVisible] = useState<boolean>(false);
    
    // Quản lý hiển thị Modal thông báo hết giờ
    const [isTimeUpModalVisible, setIsTimeUpModalVisible] = useState<boolean>(false);
    
    // Quản lý việc hiển thị khung gợi ý/mẹo làm bài
    const [showHint, setShowHint] = useState<boolean>(true);

    // Tên khóa (Key) để lưu vào bộ nhớ trình duyệt.
    // Mỗi bài thi có ID khác nhau sẽ có kho lưu trữ riêng để không bị lẫn.
    const STORAGE_KEY = `exam_progress_${examId}`;

    // --- 3. EFFECT: KHỞI TẠO & KHÔI PHỤC DỮ LIỆU (AUTO-LOAD) ---
    // Chạy 1 lần duy nhất khi biến `exam` tải xong
    useEffect(() => {
        if (!exam) return;

        // Kiểm tra xem trong máy người dùng có lưu dở bài thi này không
        const savedData = localStorage.getItem(STORAGE_KEY);
        
        if (savedData) {
            // ==> TRƯỜNG HỢP 1: ĐÃ CÓ DỮ LIỆU CŨ (Người dùng F5 hoặc quay lại)
            try {
                const parsedData = JSON.parse(savedData);
                
                // 1. Khôi phục các đáp án đã tích chọn
                if (parsedData.answers) setAnswers(parsedData.answers);

                // 2. Tính toán lại thời gian thực tế
                // Logic: Lấy (Thời điểm bắt đầu cũ + Tổng thời gian cho phép) - Thời điểm hiện tại
                // Cách này chống gian lận bằng việc F5 lại trang để reset đồng hồ.
                const startTime = parsedData.startTime;
                const totalDurationSeconds = exam.timeLimit * 60;
                const endTime = startTime + (totalDurationSeconds * 1000);
                const now = new Date().getTime();
                const remainingSeconds = Math.floor((endTime - now) / 1000);

                if (remainingSeconds > 0) {
                    setTimeLeft(remainingSeconds); // Vẫn còn giờ -> Set lại đồng hồ
                } else {
                    setTimeLeft(0); // Đã quá giờ -> Set về 0
                    setIsTimeUpModalVisible(true); // Hiện thông báo hết giờ
                }
            } catch (e) {
                console.error("Lỗi khôi phục dữ liệu:", e);
                // Nếu dữ liệu lỗi -> Xóa đi làm lại từ đầu
                initNewExamSession();
            }
        } else {
            // ==> TRƯỜNG HỢP 2: LÀM BÀI MỚI HOÀN TOÀN
            initNewExamSession();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [exam]);

    // Hàm hỗ trợ: Tạo phiên làm bài mới
    const initNewExamSession = () => {
        if (!exam) return;
        const now = new Date().getTime();
        // Tạo cấu trúc dữ liệu ban đầu
        const initialData = { answers: {}, startTime: now };
        // Lưu ngay vào localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
        // Set thời gian đếm ngược full
        setTimeLeft(exam.timeLimit * 60);
        setAnswers({});
    };

    // --- 4. EFFECT: ĐỒNG HỒ ĐẾM NGƯỢC (TIMER) ---
    useEffect(() => {
        if (timeLeft === null || timeLeft === 0) return;
        
        // Nếu Modal hết giờ đã hiện thì dừng đếm và tự động nộp
        if (isTimeUpModalVisible) {
            confirmSubmit(); 
            return;
        }

        // Tạo bộ đếm chạy mỗi 1 giây (1000ms)
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev === null || prev <= 1) {
                    // Hết giờ!
                    clearInterval(timer); // Dừng bộ đếm
                    setIsTimeUpModalVisible(true); // Bật modal
                    return 0;
                }
                return prev - 1; // Giảm 1 giây
            });
        }, 1000);

        // Cleanup function: Xóa bộ đếm khi component bị hủy (để tránh rò rỉ bộ nhớ)
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timeLeft, isTimeUpModalVisible]);

    // --- 5. EFFECT: PHÍM TẮT (KEYBOARD SHORTCUTS) ---
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            // Không cho dùng phím tắt khi đang hiện Modal
            if (isSubmitModalVisible || isTimeUpModalVisible) return;
            
            switch(e.key) {
                case 'ArrowLeft': prevQuestion(); break; // Mũi tên trái: Lùi câu
                case 'ArrowRight': nextQuestion(); break; // Mũi tên phải: Tiến câu
                // Các phím số 1,2,3,4 tương ứng chọn đáp án A,B,C,D
                case '1': case '2': case '3': case '4':
                    if (exam && currentQuestion >= 0) {
                        const choiceIndex = parseInt(e.key) - 1;
                        const currentQ = exam.questions[currentQuestion];
                        // Kiểm tra xem câu hỏi có đáp án đó không (tránh lỗi index)
                        if (currentQ && currentQ.choices[choiceIndex]) {
                            handleAnswerChange(currentQ.id, currentQ.choices[choiceIndex].id);
                        }
                    }
                    break;
            }
        };
        // Lắng nghe sự kiện nhấn phím
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentQuestion, exam, isSubmitModalVisible, isTimeUpModalVisible]);

    // --- 6. CÁC HÀM HÀNH ĐỘNG (ACTIONS) ---

    // Xử lý khi người dùng chọn đáp án
    const handleAnswerChange = (questionId: number, choiceId: number) => {
        // Bước 1: Cập nhật State để giao diện hiển thị ngay lập tức (Tick xanh)
        setAnswers((prev) => {
            const newAnswers = { ...prev, [questionId]: choiceId };
            
            // Bước 2: TỰ ĐỘNG LƯU (AUTO-SAVE) vào localStorage
            // Để lỡ tắt trình duyệt thì vào lại vẫn còn
            const savedDataString = localStorage.getItem(STORAGE_KEY);
            if (savedDataString) {
                const savedData = JSON.parse(savedDataString);
                savedData.answers = newAnswers; // Cập nhật danh sách đáp án mới
                localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
            }
            return newAnswers;
        });
        message.success('Đã lưu câu trả lời', 0.5);
    };

    // Xử lý khi nhấn nút "Nộp bài" -> Kiểm tra xem còn câu chưa làm không
    const handleSubmit = () => {
        const unanswered = exam!.questions.length - Object.keys(answers).length;
        if (unanswered > 0) {
            // Cảnh báo nếu chưa làm hết
            Modal.confirm({
                title: 'Bạn chưa trả lời hết câu hỏi',
                content: `Còn ${unanswered} câu chưa trả lời. Bạn có chắc muốn nộp bài?`,
                okText: 'Nộp bài',
                cancelText: 'Tiếp tục làm',
                onOk: () => setIsSubmitModalVisible(true),
            });
        } else {
            // Nếu làm hết rồi thì hiện modal xác nhận cuối cùng
            setIsSubmitModalVisible(true);
        }
    };

    // Xử lý GỬI DỮ LIỆU LÊN SERVER (Submit thật)
    const confirmSubmit = async () => {
        if (!exam) return;
        setIsSubmitModalVisible(false);
        
        // Tính thời gian làm bài thực tế
        const initialTime = exam.timeLimit * 60;
        const timeSpent = initialTime - (timeLeft || 0);

        try {
            // Gọi API
            const scoreData = await submitExam(exam.id, { answers, timeSpent });
            
            // QUAN TRỌNG: Xóa lịch sử trong localStorage sau khi nộp thành công
            localStorage.removeItem(STORAGE_KEY); 
            
            // Hiển thị kết quả
            Modal.success({
                title: '🎉 Hoàn thành bài thi!',
                content: `Điểm số: ${scoreData.score.toFixed(2)}/10`,
                onOk: () => navigate('/analytics'), // Chuyển đến trang phân tích 
            });
        } catch (err) {
            console.error("Lỗi nộp bài:", err);
            Modal.error({
                title: 'Nộp bài thất bại',
                content: err instanceof Error ? err.message : 'Đã có lỗi xảy ra.',
            });
        }
    };

    // --- 7. CÁC HÀM ĐIỀU HƯỚNG & FORMAT GIAO DIỆN ---
    const nextQuestion = () => {
        if (exam && currentQuestion < exam.questions.length - 1) setCurrentQuestion(curr => curr + 1);
        else message.warning('Đây là câu hỏi cuối cùng');
    };
    const prevQuestion = () => {
        if (currentQuestion > 0) setCurrentQuestion(curr => curr - 1);
        else message.warning('Đây là câu hỏi đầu tiên');
    };
    const goToQuestion = (index: number) => {
        setCurrentQuestion(index);
        message.info(`Chuyển đến câu ${index + 1}`, 0.5);
    };

    // Format giây thành dạng MM:SS (Ví dụ: 05:30)
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Đổi màu đồng hồ: Xanh (bình thường) -> Vàng (sắp hết) -> Đỏ (nguy cấp)
    const getTimeColor = (): string => {
        if (timeLeft === null) return '#52c41a';
        if (timeLeft < 300) return '#ff4d4f'; // Dưới 5 phút: Đỏ
        if (timeLeft < 600) return '#faad14'; // Dưới 10 phút: Vàng
        return '#52c41a';
    };

    // --- 8. TRẢ VỀ DỮ LIỆU CHO GIAO DIỆN (EXAM DETAIL) SỬ DỤNG ---
    return {
        // Dữ liệu thô
        exam, loading, error,
        currentQuestion, answers, timeLeft,
        showHint, setShowHint,
        isSubmitting,
        isSubmitModalVisible, setIsSubmitModalVisible,
        isTimeUpModalVisible,
        
        // Dữ liệu tính toán sẵn (Computed) để giao diện đỡ phải tính
        totalQuestions: exam?.questions.length || 0,
        currentQ: exam?.questions[currentQuestion],
        answeredCount: Object.keys(answers).length,
        
        // Các hàm xử lý
        handleAnswerChange,
        handleSubmit,
        confirmSubmit,
        nextQuestion,
        prevQuestion,
        goToQuestion,
        formatTime,
        getTimeColor
    };
};