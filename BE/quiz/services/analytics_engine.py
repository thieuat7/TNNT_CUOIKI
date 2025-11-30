from typing import Dict, Any, List, Optional, Tuple

# --- 1. Lớp Cấu hình (Không đổi) ---

class AICommentaryConfig:
    """
    Lưu trữ tất cả các ngưỡng "magic numbers" để dễ dàng điều chỉnh và A/B testing.
    """
    # Ngưỡng chung
    MIN_COUNT_FOR_RELIABLE_ANALYSIS = 1 # Số câu sai tối thiểu để kích hoạt luật
    
    # Ngưỡng %
    PERCENT_CRITICAL_SINGLE_SKILL = 70.0    # % để coi là "Lỗ hổng duy nhất"
    PERCENT_MAJOR_SKILL = 40.0              # % để coi là kỹ năng yếu "chính"
    PERCENT_SIGNIFICANT_SKILL = 30.0        # % để coi là kỹ năng yếu "đáng kể"
    PERCENT_DUAL_WEAKNESS = 25.0            # % cho mỗi kỹ năng trong "Yếu điểm kép"
    PERCENT_SUM_DUAL_WEAKNESS = 50.0        # % tổng của "Yếu điểm kép"
    PERCENT_CONCEPT_IN_DIFFICULTY_1 = 50.0  # % cho "Khái niệm trong Dễ" (Luật 1 & 4)
    
    PERCENT_MAJORITY_DIFFICULTY = 50.0      # % để coi là "đa số" lỗi sai (Dễ, Khó)
    PERCENT_SIGNIFICANT_DIFFICULTY = 25.0   # % để coi là "đáng kể" (cho Luật 1)
    PERCENT_HIGH_DIFFICULTY = 60.0          # % cho "Thử thách vận dụng cao"
    PERCENT_MID_DIFFICULTY = 60.0           # % cho "Sai nhiều câu Trung bình"

    # --- New: Time & overall-failure thresholds ---
    TIME_TOO_FAST_SECONDS_PER_Q =3.0       # trung bình < 3s/câu => có khả năng quá vội
    MIN_QUESTIONS_FOR_TIME_ANALYSIS = 3     # chỉ áp dụng phân tích thời gian nếu đủ câu
    TOTAL_INCORRECT_RELEARN_RATIO = 0.6     # nếu sai >= 60% tổng số câu => cần học lại toàn bộ

# --- 2. Lớp Context (Không đổi) ---

class AnalysisContext:
    """
    Trích xuất và tính toán an toàn tất cả dữ liệu thô từ summary_data.
    Giải quyết tất cả các lỗi KeyError và TypeError tiềm ẩn.
    """
    def __init__(self, summary_data: Dict[str, Any]):
        self.total_incorrect = int(summary_data.get('totalIncorrect', 0))

        # Trích xuất danh sách một cách an toàn
        skill_weakness: List[Dict] = summary_data.get('weaknessBySkill', [])
        knowledge_weakness: List[Dict] = summary_data.get('weaknessByKnowledge', [])
        difficulty_weakness: List[Dict] = summary_data.get('weaknessByDifficulty', [])

        # Trích xuất các mục "top" (an toàn, mặc định là dict rỗng)
        self.top_skill_1: Dict = skill_weakness[0] if skill_weakness else {}
        self.top_skill_2: Dict = skill_weakness[1] if len(skill_weakness) > 1 else {}
        self.top_knowledge_1: Dict = knowledge_weakness[0] if knowledge_weakness else {}
        self.top_difficulty_1: Dict = difficulty_weakness[0] if difficulty_weakness else {}

        # Trích xuất an toàn các giá trị từ 'top' items
        # Dùng 'Không rõ' làm giá trị mặc định để dễ debug
        self.skill_1_name = self.top_skill_1.get('skillName', 'Không rõ')
        self.skill_1_count = int(self.top_skill_1.get('count', 0))
        self.skill_2_name = self.top_skill_2.get('skillName', 'Không rõ')
        self.skill_2_count = int(self.top_skill_2.get('count', 0))
        
        self.knowledge_1_name = self.top_knowledge_1.get('name', 'Không rõ')
        self.knowledge_1_type = self.top_knowledge_1.get('type', 'Unknown')
        self.knowledge_1_count = int(self.top_knowledge_1.get('count', 0))
        
        self.difficulty_1_type = self.top_difficulty_1.get('type', 'Unknown')
        self.difficulty_1_count = int(self.top_difficulty_1.get('count', 0))

        # --- New: Time-related safe extraction ---
        # summary_data may provide totalTimeSeconds or averageTimePerQuestion and questionCount
        self.total_questions = int(summary_data.get('totalQuestions', 0))
        self.total_time_seconds = float(summary_data.get('timeTaken', 0.0))
        # fallback if avg provided
        avg_time_provided = summary_data.get('averageTimePerQuestion')
        if avg_time_provided is not None:
            try:
                self.avg_time_per_question = float(avg_time_provided)
            except (ValueError, TypeError):
                self.avg_time_per_question = None
        else:
            if self.total_questions > 0:
                self.avg_time_per_question = self.total_time_seconds / self.total_questions
            else:
                self.avg_time_per_question = None

        # Tính toán an toàn (tránh ZeroDivisionError)
        if self.total_incorrect > 0:
            self.percent_skill_1 = (self.skill_1_count / self.total_incorrect) * 100
            self.percent_skill_2 = (self.skill_2_count / self.total_incorrect) * 100
            self.percent_difficulty_1 = (self.difficulty_1_count / self.total_incorrect) * 100
        else:
            self.percent_skill_1 = 0.0
            self.percent_skill_2 = 0.0
            self.percent_difficulty_1 = 0.0
        # --- (THÊM MỚI) Tính toán chéo cho Luật 1 & 4 ---
        self.count_easy_and_concept = int(summary_data.get('count_easy_and_concept', 0))
        # 2. Tính toán tỷ lệ % và lưu vào 'self'
        if self.difficulty_1_count > 0:
            # Tính (Số lỗi Dễ & Khái niệm) / (Tổng số lỗi Dễ)
            self.percent_concept_in_difficulty_1 = (self.count_easy_and_concept / self.difficulty_1_count) * 100
        else:
            self.percent_concept_in_difficulty_1 = 0.0


# --- 3. Lớp Analytics chính (NÂNG CẤP) ---

class StructuredAnalytics_V4:
    """
    Tạo ra văn bản chi tiết VÀ trả về một dict có cấu trúc
    (messages, key_highlights, persona) để FE trực quan hóa.
    """
    
    def __init__(self, config: AICommentaryConfig):
        self.config = config    

    # --- (NÂNG CẤP) Hàm helper mới ---
    def _get_knowledge_type_text(self, k_type: str) -> str:
        if k_type == 'KhaiNiem':
            return "phần lý thuyết/khái niệm"
        if k_type == 'DangBaiTap':
            return "các dạng bài tập"
        return "phần"

    # --- Các hàm Luật (NÂNG CẤP: Văn bản tự nhiên, chi tiết hơn) ---

    # Luật 1 Hổng kiến thức nền
    def _rule_fundamental_gap(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(Cập nhật) Luật 1: Hổng kiến thức nền (Dễ + Khái niệm chiếm đa số)
        
        Logic dựa trên mô tả:
        1. Lỗi sai hàng đầu là 'Dễ'.
        2. Kiến thức hàng đầu (chung) là 'Khái niệm'.
        3. Trong số các câu 'Dễ' bị sai, tỷ lệ lỗi 'Khái niệm' chiếm đa số (> 50%).
        """
        
        # Giả định ctx có thuộc tính 'percent_concept_in_difficulty_1'
        # Đây là (số lỗi 'Dễ' VÀ 'Khái niệm') / (tổng số lỗi 'Dễ')
        try:
            percent_concept_in_easy = ctx.percent_concept_in_difficulty_1
        except AttributeError:
            # Bỏ qua luật này nếu AnalysisContext không có dữ liệu cần thiết
            # Bạn có thể thêm log cảnh báo ở đây
            return None

        # Logic 1: Lỗi sai hàng đầu là 'Dễ'
        is_top_error_easy = (ctx.difficulty_1_type == 'De')
        
        # Logic 2: Kiến thức hàng đầu là 'Khái niệm'
        is_top_knowledge_concept = (ctx.knowledge_1_type == 'KhaiNiem')
        
        # Logic 3: Lỗi 'Khái niệm' chiếm đa số trong lỗi 'Dễ'
        is_concept_majority_in_easy = (percent_concept_in_easy > self.config.PERCENT_MAJORITY_DIFFICULTY)
        
        # Điều kiện phụ: Phải có đủ dữ liệu (ví dụ: > 3 lỗi)
        is_data_reliable = (ctx.difficulty_1_count > self.config.MIN_COUNT_FOR_RELIABLE_ANALYSIS)
        
        # Điều kiện phụ: Tỷ lệ lỗi 'Dễ' phải đáng kể (ví dụ: > 30%)
        is_easy_error_significant = (ctx.percent_difficulty_1 > self.config.PERCENT_SIGNIFICANT_DIFFICULTY)

        # Kết hợp tất cả điều kiện
        if (is_top_error_easy and
            is_top_knowledge_concept and
            is_concept_majority_in_easy and
            is_data_reliable and
            is_easy_error_significant):
            
            text = (
                f"‼️ **Điểm cần lưu ý nhất là về kiến thức nền.** Dữ liệu cho thấy bạn sai **{ctx.difficulty_1_count} câu 'Dễ'**, "
                # Cập nhật văn bản để phản ánh logic mới chính xác hơn
                f"trong đó có tới **{percent_concept_in_easy * 100:.0f}%** là các lỗi thuộc về **'{ctx.knowledge_1_name}'**. "
                f"Điều này cho thấy bạn đang **bị hổng một phần kiến thức cơ bản**. "
                f"Lời khuyên là hãy **dừng lại và ôn tập kỹ** phần lý thuyết này trước khi luyện các dạng nâng cao, vì 'gốc' chưa vững thì rất khó để xây 'ngọn'."
            )
            highlights = [f"difficulty:{ctx.difficulty_1_type}", f"knowledge:{ctx.knowledge_1_name}"]
            return (text, highlights)
        
        return None

    # Luật 2 Yếu lý thuyết ở kỹ năng trọng tâm
    def _rule_theory_weakness(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(NÂNG CẤP) Luật 2: Yếu lý thuyết ở kỹ năng trọng tâm (Kỹ năng X + Khái niệm)"""
        if (ctx.percent_skill_1 > self.config.PERCENT_SIGNIFICANT_SKILL and
            ctx.knowledge_1_type == 'KhaiNiem' and
            ctx.knowledge_1_count >= ctx.skill_1_count * 0.5): # Ít nhất 50% lỗi kỹ năng là lỗi Khái niệm
            
            text = (
                f"⚠️ **Vấn đề về lý thuyết:** Phân tích cho thấy điểm yếu của bạn nằm ở phần lý thuyết của kỹ năng **'{ctx.skill_1_name}'**. "
                f"Cụ thể, trong số các câu sai về kỹ năng này, có tới **{ctx.knowledge_1_count} câu** liên quan đến **'{ctx.knowledge_1_name}'**. "
                f"Điều này cho thấy bạn có thể **hiểu bài một cách 'lơ mơ'**, nắm được cách làm bài tập nhưng lại quên định nghĩa hoặc tính chất cơ bản. "
                f"Hãy thử **hệ thống lại lý thuyết** của kỹ năng này, có thể bằng cách vẽ sơ đồ tư duy hoặc tự tay ghi lại các công thức/định nghĩa chính."
            )
            highlights = [f"skill:{ctx.skill_1_name}", f"knowledge:{ctx.knowledge_1_name}"]
            return (text, highlights)
        return None

    # Luật 3 Yếu thực hành ở kỹ năng trọng tâm
    def _rule_practice_weakness(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(NÂNG CẤP) Luật 3: Yếu thực hành (Kỹ năng X + Dạng Bài tập)"""
        if (ctx.percent_skill_1 > self.config.PERCENT_MAJOR_SKILL and
            ctx.knowledge_1_type == 'DangBaiTap' and
            ctx.knowledge_1_count >= ctx.skill_1_count * 0.5): # Ít nhất 50% lỗi kỹ năng là lỗi Dạng Bài Tập
              
            text = (
                f"⚠️ **Điểm yếu về thực hành:** Một điểm yếu rõ rệt là kỹ năng **'{ctx.skill_1_name}'**, đặc biệt ở **'{ctx.knowledge_1_name}'** (chiếm {ctx.knowledge_1_count} câu sai). "
                f"Khác với lỗi lý thuyết, ở đây có vẻ bạn đã **nắm được định nghĩa nhưng lại lúng túng khi áp dụng vào bài tập**. "
                f"Bạn có thể nhận ra dạng bài, nhưng lại chưa luyện tập đủ để xử lý thành thạo hoặc chưa nhận diện được 'bẫy' của đề. "
                f"Cách cải thiện tốt nhất là **tìm thêm các bài tập** về dạng này và luyện tập cho thật quen tay."
            )
            highlights = [f"skill:{ctx.skill_1_name}", f"knowledge:{ctx.knowledge_1_name}"]
            return (text, highlights)
        return None

    # Luật 4 Học sinh cẩu thả
    def _rule_careless_student(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(Cập nhật) Luật 4: Học sinh cẩu thả (Dễ + Khái niệm KHÔNG chiếm đa số)
        
        Logic dựa trên mô tả:
        1. Lỗi sai hàng đầu là 'Dễ'.
        2. Tỷ lệ lỗi 'Dễ' đáng kể (> 30%).
        3. Trong số các câu 'Dễ' bị sai, tỷ lệ lỗi 'Khái niệm' không chiếm đa số (<= 50%).
        """
        
        # Giả định ctx có thuộc tính 'percent_concept_in_difficulty_1'
        try:
            percent_concept_in_easy = ctx.percent_concept_in_difficulty_1
        except AttributeError:
            # Bỏ qua luật này nếu AnalysisContext không có dữ liệu cần thiết
            return None

        # Logic 1: Lỗi sai hàng đầu là 'Dễ'
        is_top_error_easy = (ctx.difficulty_1_type == 'De')
        
        # Logic 2: Tỷ lệ lỗi 'Dễ' đáng kể
        is_easy_error_significant = (ctx.percent_difficulty_1 > self.config.PERCENT_SIGNIFICANT_DIFFICULTY) # Ví dụ: 0.3 (30%)
        
        # Logic 3: Lỗi 'Khái niệm' KHÔNG chiếm đa số trong lỗi 'Dễ'
        is_concept_not_majority_in_easy = (percent_concept_in_easy <= self.config.PERCENT_CONCEPT_IN_DIFFICULTY_1)

        # Điều kiện phụ: Phải có đủ dữ liệu
        is_data_reliable = (ctx.difficulty_1_count > self.config.MIN_COUNT_FOR_RELIABLE_ANALYSIS)

        # Kết hợp tất cả điều kiện
        if (is_top_error_easy and
            is_easy_error_significant and
            is_concept_not_majority_in_easy and
            is_data_reliable):
            
            # Xác định tên lỗi thực thi (ví dụ: 'Dạng bài tập' hoặc 'Tính toán')
            # Nếu top knowledge không phải Khái niệm, dùng nó.
            # Nếu là Khái niệm (nhưng không chiếm đa số), dùng một tên chung.
            error_type_name = "lỗi thực thi (như tính toán, đọc đề)"
            if ctx.knowledge_1_type != 'KhaiNiem':
                 error_type_name = f"lỗi áp dụng '{ctx.knowledge_1_name}'"

            text = (
                f"‼️ **Đây là điểm đáng tiếc nhất!** Dữ liệu cho thấy bạn sai tới **{ctx.difficulty_1_count} câu ở mức 'Dễ'**. "
                f"Các lỗi này chủ yếu *không* phải do hổng kiến thức 'Khái niệm' (chỉ chiếm **{percent_concept_in_easy * 100:.0f}%**), "
                f"mà dường như là do **cẩu thả trong quá trình làm bài**. "
                f"Cụ thể là các {error_type_name}, đọc đề không kỹ, hoặc vội vàng khi chọn đáp án. "
                f"Đây là những điểm số 'của mình' mà lại bị mất. Hãy rèn luyện **tính cẩn thận**, đọc lại câu hỏi hai lần và luôn kiểm tra lại kết quả trước khi nộp bài."
            )
            highlights = [f"difficulty:{ctx.difficulty_1_type}", f"knowledge:{ctx.knowledge_1_name}"]
            return (text, highlights)
        
        return None

    # Luật 5 Thử thách vận dụng cao
    def _rule_high_difficulty_challenge(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(NÂNG CẤP) Luật 5: Thử thách vận dụng cao (Khó + Dạng Bài tập)"""
        if (ctx.difficulty_1_type == 'Kho' and
            ctx.percent_difficulty_1 > self.config.PERCENT_HIGH_DIFFICULTY and
            ctx.knowledge_1_type == 'DangBaiTap'):
            
            text = (
                f"🎯 **Thử thách ở mức vận dụng cao:** Kết quả của bạn rất tốt. Hầu hết các lỗi sai ({ctx.difficulty_1_count} câu, chiếm {ctx.percent_difficulty_1:.0f}%) đều tập trung ở mức **'Khó'**, chủ yếu ở **'{ctx.knowledge_1_name}'**. "
                f"Điều này cho thấy bạn đã **nắm rất vững kiến thức nền tảng và cơ bản**. "
                f"Việc sai ở các câu này là bình thường và là dấu hiệu bạn đang ở nhóm học sinh khá/giỏi. Để chinh phục điểm 9-10, hãy tập trung **phân tích các dạng bài khó** này, tìm hiểu các phương pháp giải đặc biệt hoặc các 'bẫy' thường gặp."
            )
            highlights = [f"difficulty:{ctx.difficulty_1_type}", f"knowledge:{ctx.knowledge_1_name}"]
            return (text, highlights)
        return None
    
    # Luật 6 Sai quá nhiều (cần học lại)
    def _rule_total_failure(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(MỚI) Luật 6: Sai quá nhiều (cần học lại)"""
        if (ctx.total_questions > 0 and 
            (ctx.total_incorrect / ctx.total_questions) >= self.config.TOTAL_INCORRECT_RELEARN_RATIO and
            ctx.total_questions >= self.config.MIN_QUESTIONS_FOR_TIME_ANALYSIS): # Chỉ áp dụng nếu có đủ câu
            
            failure_percent = (ctx.total_incorrect / ctx.total_questions) * 100
            text = (
                f"‼️ **Cảnh báo nghiêm trọng:** Bạn đã sai tới **{ctx.total_incorrect}/{ctx.total_questions}** câu (chiếm {failure_percent:.0f}%). "
                f"Đây là dấu hiệu cho thấy bạn đang bị **hổng kiến thức rất nặng** ở chủ đề này. "
                f"Kết quả này chưa phản ánh đúng năng lực của bạn. Lời khuyên là hãy **dừng lại và học lại từ đầu** toàn bộ lý thuyết cơ bản trước khi tiếp tục luyện đề."
            )
            highlights = ["status:needs_relearn"]
            return (text, highlights)
        return None
    
    # Luật 7 Phân tích hành vi theo thời gian
    def _rule_time_behavior(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(MỚI) Luật 7: Phân tích hành vi dựa trên thời gian (Quá nhanh)"""
        if (ctx.avg_time_per_question is None or 
            ctx.total_questions < self.config.MIN_QUESTIONS_FOR_TIME_ANALYSIS):
            print ("Không đủ dữ liệu thời gian để phân tích hành vi.")
            return None # Không có đủ dữ liệu thời gian để phân tích

        # Kịch bản 1 & 2: Quá nhanh (Theo yêu cầu của bạn)
        if ctx.avg_time_per_question < self.config.TIME_TOO_FAST_SECONDS_PER_Q:
            avg_time = ctx.avg_time_per_question
            
            # Kịch bản 1: Quá nhanh + Sai nhiều khái niệm => Làm ẩu
            if ctx.knowledge_1_type == 'KhaiNiem' and ctx.knowledge_1_count > (ctx.total_incorrect * 0.3):
                text = (
                    f"⚠️ **Cảnh báo về tốc độ:** Bạn làm bài quá nhanh (trung bình {avg_time:.1f} giây/câu) và đồng thời **sai nhiều về lý thuyết/khái niệm** ('{ctx.knowledge_1_name}'). "
                    f"Đây là dấu hiệu của việc **làm ẩu, đọc đề không kỹ** và 'lướt' qua các câu hỏi. "
                    f"Hãy chậm lại, đọc kỹ từng chữ, đặc biệt là các câu hỏi lý thuyết."
                )
                highlights = ["behavior:too_fast", f"knowledge:{ctx.knowledge_1_name}"]
                return (text, highlights)
            
            # Kịch bản 2: Cực nhanh (không kèm lỗi khái niệm) => Không nghiêm túc
            else:
                text = (
                    f"⚠️ **Cảnh báo về tốc độ:** Thời gian làm bài của bạn **cực kỳ nhanh** (trung bình chỉ {avg_time:.1f} giây/câu). "
                    f"Rất có thể bạn đã **không thực sự nghiêm túc làm bài** (chọn bừa, click cho qua). "
                    f"Kết quả phân tích này sẽ không chính xác. Hãy làm lại bài với thái độ tập trung hơn để có kết quả thực tế nhất."
                )
                highlights = ["behavior:too_fast", "status:not_serious"]
                return (text, highlights)

    # --- Các hàm Luật Riêng lẻ (NÂNG CẤP: Văn bản tự nhiên hơn) ---

    def _rule_skill_analysis(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(NÂNG CẤP) Phân tích kỹ năng chi tiết (Luật 8, 9, 10)"""
        
        # Luật 8: Yếu điểm kép
        if (self.config.PERCENT_DUAL_WEAKNESS < ctx.percent_skill_1 < self.config.PERCENT_CRITICAL_SINGLE_SKILL and
            ctx.percent_skill_2 > self.config.PERCENT_DUAL_WEAKNESS and
            (ctx.percent_skill_1 + ctx.percent_skill_2) > self.config.PERCENT_SUM_DUAL_WEAKNESS):
            
            text = (
                f"👉 Về chi tiết, lỗi sai của bạn không tập trung ở một điểm mà **phân bổ vào hai mảng chính**: "
                f"**'{ctx.skill_1_name}'** (chiếm {ctx.percent_skill_1:.0f}%) và **'{ctx.skill_2_name}'** (chiếm {ctx.percent_skill_2:.0f}%). "
                f"Điều này có nghĩa là bạn sẽ cần **phân bổ thời gian ôn tập cho cả hai** mảng này, thay vì chỉ tập trung vào một."
            )
            highlights = [f"skill:{ctx.skill_1_name}", f"skill:{ctx.skill_2_name}"]
            return (text, highlights)
        
        # Luật 9: Lỗ hổng duy nhất
        elif ctx.percent_skill_1 > self.config.PERCENT_CRITICAL_SINGLE_SKILL:
            text = (
                f"👉 Vấn đề của bạn **rất rõ ràng và tập trung**: Gần **{ctx.percent_skill_1:.0f}%** số lỗi sai ({ctx.skill_1_count} câu) "
                f"đều thuộc về một kỹ năng duy nhất là **'{ctx.skill_1_name}'**. "
                f"Đây chính là 'lỗ hổng' lớn nhất cần vá. Nếu bạn cải thiện được kỹ năng này, điểm số sẽ tăng lên rất nhanh."
            )
            highlights = [f"skill:{ctx.skill_1_name}"]
            return (text, highlights)
            
        # Luật 10: Sai nghiêm trọng ở một kỹ năng
        elif ctx.percent_skill_1 > self.config.PERCENT_SIGNIFICANT_SKILL:
            base_text = (
                f"👉 Điểm yếu lớn nhất của bạn là kỹ năng **'{ctx.skill_1_name}'** (chiếm {ctx.percent_skill_1:.0f}% tổng số lỗi sai). "
                f"Đây là mảng kiến thức bạn cần xem lại đầu tiên."
            )
            highlights = [f"skill:{ctx.skill_1_name}"]
            if ctx.skill_2_count > self.config.MIN_COUNT_FOR_RELIABLE_ANALYSIS:
                base_text += f" Ngoài ra, hãy xem lại kỹ năng **'{ctx.skill_2_name}'** (sai {ctx.skill_2_count} câu)."
                highlights.append(f"skill:{ctx.skill_2_name}")
            return (base_text, highlights)

        # Luật 11: Sai dàn trải
        elif ctx.skill_1_count > 0:
             text = (
                f"👉 Lỗi sai của bạn khá **dàn trải** trên nhiều kỹ năng, không có điểm yếu nào thực sự nổi bật. "
                f"Kỹ năng cần chú ý nhất là **'{ctx.skill_1_name}'** (sai {ctx.skill_1_count} câu), nhưng nó không chiếm đa số. "
                f"Điều này có nghĩa là bạn cần **ôn tập tổng quan** lại nhiều chủ đề, rà soát lại các lỗi sai nhỏ lẻ."
            )
             return (text, [f"skill:{ctx.skill_1_name}"]) 
        return None

    # Luật 12 Phân tích kiến thức chi tiết
    def _rule_knowledge_analysis(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(NÂNG CẤP) Phân tích kiến thức chi tiết"""
        if ctx.knowledge_1_count > 0:
            k_type_text = self._get_knowledge_type_text(ctx.knowledge_1_type)
            text = (f"🔎 Phân tích sâu hơn, các lỗi sai của bạn chủ yếu nằm ở **{k_type_text}** mang tên **'{ctx.knowledge_1_name}'** ({ctx.knowledge_1_count} câu). "
                    f"Hãy kiểm tra lại các bài tập thuộc dạng này.")
            return (text, [f"knowledge:{ctx.knowledge_1_name}"])
        return None

    # Luật 13 Phân tích độ khó chi tiết
    def _rule_difficulty_analysis(self, ctx: AnalysisContext) -> Optional[Tuple[str, List[str]]]:
        """(NÂNG CẤP) Phân tích độ khó chi tiết"""
        if ctx.difficulty_1_type == 'De' and ctx.percent_difficulty_1 > self.config.PERCENT_MAJORITY_DIFFICULTY:
            text = (f"‼️ **Điều đáng báo động:** Hơn một nửa số lỗi sai của bạn ({ctx.percent_difficulty_1:.0f}%) là ở mức **'Dễ'**. "
                    f"Đây là dấu hiệu của việc mất điểm rất đáng tiếc, có thể do chủ quan hoặc hổng kiến thức căn bản nghiêm trọng.")
            return (text, [f"difficulty:{ctx.difficulty_1_type}"])
        
        elif ctx.difficulty_1_type == 'Kho' and ctx.percent_difficulty_1 > self.config.PERCENT_MAJORITY_DIFFICULTY:
            text = (f"🎯 Đa số câu sai ({ctx.percent_difficulty_1:.0f}%) đều ở mức **'Khó'**. "
                    f"Điều này cho thấy bạn đã làm chủ được các câu dễ và trung bình. Đây là lúc tập trung vào các câu vận dụng cao.")
            return (text, [f"difficulty:{ctx.difficulty_1_type}"])
        
        elif ctx.difficulty_1_type == 'TrungBinh' and ctx.percent_difficulty_1 > self.config.PERCENT_MID_DIFFICULTY:
             text = (f"🔎 Các lỗi sai chủ yếu tập trung ở mức **'Trung bình'** ({ctx.percent_difficulty_1:.0f}%). "
                     f"Đây là 'phần thân' của bài thi, cho thấy bạn cần **luyện tập thêm** để thành thạo các dạng bài phổ biến, tránh bị mất điểm ở phần này.")
             return (text, [f"difficulty:{ctx.difficulty_1_type}"])
        return None
    
    # --- (NÂNG CẤP) Hàm mới tạo Gợi ý cuối cùng ---
    
    def _generate_final_suggestion(self, ctx: AnalysisContext, persona: str, has_combined_analysis: bool) -> str:
        """
        Tạo ra lời khuyên cuối cùng mang tính hành động,
        dựa trên 'persona' chính được tìm thấy.
        """
        suggestion = "\n**Gợi ý cải thiện:**\n"
        
        # ...existing persona branches...
        if persona == "fundamental_gap":
            suggestion += (f"Ưu tiên số 1 của bạn là **vá lại lỗ hổng kiến thức nền**. "
                           f"Hãy tạm dừng luyện đề khó, tập trung ôn lại lý thuyết và bài tập cơ bản của **'{ctx.knowledge_1_name}'** và **'{ctx.skill_1_name}'**.")
        
        elif persona == "careless_student":
            suggestion += (f"Ưu tiên số 1 của bạn là **rèn luyện tính cẩn thận**. "
                           f"Lỗi sai ở câu 'Dễ' là lỗi đáng tiếc nhất. Hãy tập thói quen **đọc kỹ đề 2 lần** và **kiểm tra lại (re-check)** bài làm trước khi nộp.")
        
        elif persona == "theory_weakness":
            suggestion += (f"Ưu tiên số 1 là **hệ thống lại lý thuyết** của kỹ năng **'{ctx.skill_1_name}'**. "
                           f"Bạn cần đảm bảo mình 'hiểu sâu' chứ không chỉ 'nhớ mang máng' các định nghĩa, tính chất.")
        
        elif persona == "practice_weakness":
            suggestion += (f"Ưu tiên số 1 là **luyện tập thêm** về kỹ năng **'{ctx.skill_1_name}'**, "
                           f"đặc biệt là **'{ctx.knowledge_1_name}'**. Bạn hiểu lý thuyết nhưng chưa đủ 'thành thạo'. Hãy làm thêm bài tập để tăng tốc độ và độ chính xác.")
        
        elif persona == "high_difficulty_challenge":
            suggestion += (f"Bạn đã làm rất tốt! Bước tiếp theo là **chinh phục các câu vận dụng cao**. "
                           f"Hãy tìm các dạng bài khó, các 'câu bẫy' của **'{ctx.knowledge_1_name}'** để luyện tập và đạt điểm tối đa.")

        # --- New personas for time/total-failure ---
        elif persona == "needs_relearn" or persona == "total_failure":
            suggestion += ("Mức sai hiện tại cho thấy bạn chưa có nền tảng đủ để làm đề. "
                           "Hãy quay lại chương trình học cơ bản, hệ thống lại kiến thức theo từng chủ đề, làm theo lộ trình từ dễ đến khó, "
                           "và sau đó mới bắt đầu luyện đề theo thời gian quy định.")
        
        elif persona == "behavior:too_fast" or persona == "rule_time_behavior":
            suggestion += ("Bạn làm quá nhanh dẫn đến mất điểm đáng tiếc. Thực hành kỹ năng đọc đề và kiểm tra lại bài, "
                           "tập thói quen 're-check' trước khi nộp. Làm bài mẫu chậm lại để thiết lập nhịp làm phù hợp.")
        
        elif persona == "behavior:too_slow":
            suggestion += ("Bạn dành quá nhiều thời gian cho từng câu. Hãy luyện phân bổ thời gian, nhận diện dạng bài nhanh và áp dụng các mẹo giải nhanh cho các câu quen thuộc.")
        
        # ...existing fallback branches...
        elif not has_combined_analysis:
            # Trường hợp không có persona, chỉ có phân tích riêng lẻ
            if ctx.percent_skill_1 > self.config.PERCENT_MAJOR_SKILL:
                 suggestion += (f"Lỗi sai của bạn khá tập trung vào **'{ctx.skill_1_name}'**. "
                                f"Hãy bắt đầu bằng cách ôn tập lại cả lý thuyết và bài tập của kỹ năng này.")
            else:
                 suggestion += (f"Lỗi sai của bạn khá dàn trải. Hãy xem lại các kỹ năng được chỉ ra ở trên, "
                                f"bắt đầu từ **'{ctx.skill_1_name}'** và **'{ctx.skill_2_name}'** để cải thiện dần dần.")
        else:
             # Fallback (dành cho các persona chưa có gợi ý riêng)
             suggestion += ("Hãy ưu tiên xem lại các nội dung được **in đậm** ở trên và các kỹ năng được chỉ ra để cải thiện điểm số nhanh nhất.")

        return suggestion

    def generate_ai_commentary(self, summary_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        (NÂNG CẤP V5.1)
        Tạo ra một đối tượng Phân tích có cấu trúc, kết hợp
        (1) Luật Persona chính + (2) Luật Kỹ năng hỗ trợ + (3) Gợi ý hành động.
        """
        ctx = AnalysisContext(summary_data)
        
        # Trường hợp hoàn hảo
        if ctx.total_incorrect == 0:
            return {
                "messages": ["Xuất sắc! Bạn đã làm đúng tất cả các câu. Hãy tiếp tục phát huy."],
                "key_highlights": [],
                "persona": "perfect",
                "status": "perfect"
            }

        # --- (NÂNG CẤP) Xử lý trường hợp sai ít (văn bản tốt hơn) ---
        if 1 <= ctx.total_incorrect <= 2:
            messages = [f"Kết quả rất tốt! Bạn chỉ sai tổng cộng {ctx.total_incorrect} câu."]
            highlights = []
            
            if ctx.skill_1_count > 0:
                messages.append(f"👉 Lỗi sai nhỏ này nằm ở kỹ năng **'{ctx.skill_1_name}'** (câu hỏi mức **{ctx.difficulty_1_type.lower()}**). Hãy xem lướt lại một chút là được. Nhìn chung bạn đã nắm bài rất chắc.")
                highlights.append(f"skill:{ctx.skill_1_name}")
                highlights.append(f"difficulty:{ctx.difficulty_1_type}")
            elif ctx.difficulty_1_count > 0:
                 messages.append(f"👉 Lỗi sai của bạn là một câu ở mức **{ctx.difficulty_1_type.lower()}**. Hãy xem lướt lại một chút nhé. Nhìn chung bạn đã nắm bài rất chắc.")
                 highlights.append(f"difficulty:{ctx.difficulty_1_type}")
            
            return {
                "messages": messages,
                "key_highlights": list(set(highlights)),
                "persona": "minor_errors",
                "status": "imperfect"
            }
        
        # --- Phân tích đa chiều (khi sai > 2 câu) ---
        
        messages = [f"Bạn đã sai tổng cộng {ctx.total_incorrect} câu. Hãy cùng xem xét các điểm yếu:"]
        key_highlights = []
        persona = "individual_analysis" # Mặc định
        has_combined_analysis = False
        
        # --- Bước 1: Chạy Luật Kết hợp (Tìm Persona) ---
        combined_rules = [
            self._rule_time_behavior, 
            self._rule_total_failure,
            self._rule_fundamental_gap,
            self._rule_careless_student,
            self._rule_theory_weakness,
            self._rule_practice_weakness,
            self._rule_high_difficulty_challenge

        ]

        for rule in combined_rules:
            result = rule(ctx)
            if result:
                text, highlights = result
                messages.append(text)
                key_highlights.extend(highlights)
                persona = rule.__name__.replace("_rule_", "")
                has_combined_analysis = True
                break # Dừng lại sau khi tìm thấy Persona chính
        
        # --- Bước 2: Luôn chạy Luật Kỹ năng (Tìm chi tiết hỗ trợ) ---
        skill_result = self._rule_skill_analysis(ctx)
        if skill_result:
            text, highlights = skill_result
            messages.append(text)
            key_highlights.extend(highlights)

        # --- Bước 3: Chạy các luật riêng lẻ NẾU KHÔNG CÓ PERSONA ---
        if not has_combined_analysis:
            # Chỉ chạy kiến thức nếu không có persona
            knowledge_result = self._rule_knowledge_analysis(ctx)
            if knowledge_result and not skill_result: 
                text, highlights = knowledge_result
                messages.append(text)
                key_highlights.extend(highlights)
            
            # Chỉ chạy độ khó nếu không có persona
            difficulty_result = self._rule_difficulty_analysis(ctx)
            if difficulty_result:
                text, highlights = difficulty_result
                messages.append(text)
                key_highlights.extend(highlights)

        # --- (NÂNG CẤP) Bước 4: Thêm lời khuyên cuối cùng chi tiết ---
        final_suggestion = self._generate_final_suggestion(ctx, persona, has_combined_analysis)
        messages.append(final_suggestion)
        
        # --- Trả về kết quả ---
        return {
            "messages": messages,
            "key_highlights": list(set(key_highlights)), 
            "persona": persona,
            "status": "imperfect"
        }