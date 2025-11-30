# Tệp: quiz/services/utils.py

def generate_recommendation(correct_rate):
    """Tạo nhận xét văn bản dựa trên tỷ lệ đúng."""
    if correct_rate is None or correct_rate < 0.5:
        return "Cần cải thiện. Kiến thức hoặc kỹ năng này còn yếu, cần xem lại lý thuyết và luyện tập thêm."
    elif correct_rate >= 0.5 and correct_rate <= 0.8:
        return "Tương đối vững vàng. Cần làm thêm các bài tập nâng cao để đạt điểm tuyệt đối."
    else: 
        return "Đã vững vàng. Nên tập trung ôn luyện các kỹ năng yếu hơn để tối ưu hóa hiệu suất tổng thể."