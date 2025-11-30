from typing import List, Dict, Any, Optional, Tuple

class KnowledgeAnalyzer:
    """
    [NÂNG CẤP]
    Lớp logic chuyên dụng để phân tích dữ liệu thống kê,
    tính toán các chỉ số nâng cao và tạo ra một danh sách các "insight"
    (sự thật ngầm hiểu) có thể hành động được.

    Nâng cấp chính:
    1. priorityScore: Tính điểm ưu tiên cho các điểm yếu.
    2. confidence: Đánh giá độ tin cậy của phân tích cho từng kỹ năng.
    3. overallStats: Cung cấp một "dashboard" tổng quan.
    4. insights: Tạo ra một danh sách các khuyến nghị/nhận xét.
    """
    
    def __init__(
        self, 
        skill_stats_data: List[Dict[str, Any]],
        # Ngưỡng phân loại
        min_attempts_threshold: int = 3,
        critical_weakness_rate: float = 60.0,
        needs_improvement_rate: float = 30.0,
        strength_rate: float = 85.0,
        # Ngưỡng "Độ tự tin" mới
        confidence_high_threshold: int = 10,
        confidence_medium_threshold: int = 5
    ):
        """
        Khởi tạo bộ phân tích.
        
        Args:
            skill_stats_data: Danh sách dữ liệu thô từ query.
            min_attempts_threshold: Ngưỡng số câu tối thiểu để đánh giá.
            critical_weakness_rate: Ngưỡng % sai để coi là yếu nghiêm trọng.
            needs_improvement_rate: Ngưỡng % sai để coi là cần cải thiện.
            strength_rate: Ngưỡng % đúng để coi là điểm mạnh.
            confidence_high_threshold: Số câu tối thiểu để coi là "Tự tin Cao".
            confidence_medium_threshold: Số câu tối thiểu để coi là "Tự tin Trung bình".
        """
        # Dữ liệu & Cấu hình
        self.raw_stats_data = skill_stats_data
        
        # Ngưỡng phân loại
        self.min_attempts = min_attempts_threshold
        self.critical_rate = critical_weakness_rate
        self.improve_rate = needs_improvement_rate
        self.strength_rate = strength_rate
        
        # Ngưỡng tự tin
        self.conf_high = confidence_high_threshold
        self.conf_medium = confidence_medium_threshold
        
        # Các thuộc tính để lưu kết quả
        self.all_skill_summary: List[Dict[str, Any]] = []
        self.critical_weaknesses: List[Dict[str, Any]] = []
        self.needs_improvement: List[Dict[str, Any]] = []
        self.strengths: List[Dict[str, Any]] = []

    def analyze(self) -> Dict[str, Any]:
        """
        Thực hiện toàn bộ quá trình phân tích và trả về kết quả.
        """
        # 1. Xử lý, tính toán các chỉ số & phân loại
        self._process_and_classify_skills()
        
        # 2. Tạo báo cáo tổng quan
        overall_stats = self._calculate_overall_stats()
        
        # 3. Tạo danh sách các "insight" có thể hành động
        insights = self._generate_insights()
        
        # 4. Trả về kết quả có cấu trúc
        return {
            'overallStats': overall_stats,
            'insights': insights,
            'criticalWeaknesses': self.critical_weaknesses,
            'needsImprovement': self.needs_improvement,
            'strengths': self.strengths,
            'allSkillSummary': self.all_skill_summary
        }

    def _get_confidence_level(self, total_answered: int) -> str:
        """Helper: Trả về mức độ tự tin dựa trên số câu đã làm."""
        if total_answered >= self.conf_high:
            return "Cao"  # Ví dụ: >= 10 câu
        if total_answered >= self.conf_medium:
            return "Trung bình" # Ví dụ: >= 5 câu
        if total_answered >= self.min_attempts:
            return "Thấp" # Ví dụ: >= 3 câu
        return "Rất thấp" # < 3 câu

    def _process_and_classify_skills(self):
        """
        [NÂNG CẤP]
        Duyệt qua dữ liệu thô, tính toán các chỉ số nâng cao
        (priorityScore, confidence) và phân loại.
        """
        for item in self.raw_stats_data:
            total = item.get('total_answered', 0)
            if total == 0:
                continue

            skill_id = item.get('question__skill_id')
            skill_name = item.get('question__skill__skillName', 'N/A')
            total_wrong = item.get('total_wrong', 0)
            total_correct = item.get('total_correct', 0)

            wrong_rate = (total_wrong / total) * 100
            accuracy_rate = (total_correct / total) * 100

            # --- LOGIC MỚI ---
            # 1. Tính điểm ưu tiên (Priority Score)
            # Công thức: (Tỷ lệ sai) * (Tổng số câu đã làm)
            # Vd1: 100% sai * 3 câu = 300
            # Vd2: 70% sai * 10 câu = 700 (-> Ưu tiên cao hơn)
            priority_score = wrong_rate * total
            
            # 2. Tính mức độ tự tin
            confidence = self._get_confidence_level(total)
            # --- KẾT THÚC LOGIC MỚI ---

            skill_data = {
                "skillId": skill_id,
                "skillName": skill_name,
                "totalAnswered": total,
                "totalWrong": total_wrong,
                "totalCorrect": total_correct,
                "wrongRate": round(wrong_rate, 2),
                "accuracyRate": round(accuracy_rate, 2),
                "category": "Chưa đủ dữ liệu",
                "confidence": confidence,       # <-- MỚI
                "priorityScore": round(priority_score, 2) # <-- MỚI
            }
            self.all_skill_summary.append(skill_data)

            # Phân loại (Chỉ khi đủ dữ liệu)
            if total >= self.min_attempts:
                if wrong_rate >= self.critical_rate:
                    skill_data["category"] = "Điểm yếu nghiêm trọng"
                    self.critical_weaknesses.append(skill_data)
                elif wrong_rate >= self.improve_rate:
                    skill_data["category"] = "Cần cải thiện"
                    self.needs_improvement.append(skill_data)
                elif accuracy_rate >= self.strength_rate:
                    skill_data["category"] = "Điểm mạnh"
                    self.strengths.append(skill_data)
                else:
                    skill_data["category"] = "Trung bình"
                    
        # --- SẮP XẾP QUAN TRỌNG ---
        # Sắp xếp các điểm yếu dựa trên "priorityScore" mới
        self.critical_weaknesses.sort(key=lambda x: x['priorityScore'], reverse=True)
        self.needs_improvement.sort(key=lambda x: x['priorityScore'], reverse=True)
        # Sắp xếp điểm mạnh dựa trên tỷ lệ chính xác
        self.strengths.sort(key=lambda x: x['accuracyRate'], reverse=True)


    def _calculate_overall_stats(self) -> Dict[str, Any]:
        """
        [MỚI]
        Tính toán các chỉ số tổng quan (dashboard).
        """
        total_skills = len(self.all_skill_summary)
        total_answered = sum(s['totalAnswered'] for s in self.all_skill_summary)
        total_correct = sum(s['totalCorrect'] for s in self.all_skill_summary)
        
        overall_accuracy = 0.0
        if total_answered > 0:
            overall_accuracy = round((total_correct / total_answered) * 100, 2)

        return {
            "totalSkillsAnalyzed": total_skills,
            "totalQuestionsAnswered": total_answered,
            "overallAccuracy": overall_accuracy,
            "criticalWeaknessCount": len(self.critical_weaknesses),
            "needsImprovementCount": len(self.needs_improvement),
            "strengthCount": len(self.strengths)
        }

    def _generate_insights(self) -> List[Dict[str, Any]]:
        """
        [NÂNG CẤP]
        Tạo ra một *danh sách* các "insight" (khuyến nghị, nhận xét).
        """
        insights = []
        
        # 1. Insight tổng quan
        stats = self._calculate_overall_stats() # Lấy lại stats
        insights.append({
            "type": "overall",
            "message": (
                f"Phân tích tổng quan: Bạn đã trả lời {stats['totalQuestionsAnswered']} câu "
                f"thuộc {stats['totalSkillsAnalyzed']} kỹ năng, "
                f"với tỷ lệ chính xác chung là {stats['overallAccuracy']}%. "
                f"Phát hiện {stats['criticalWeaknessCount']} điểm yếu nghiêm trọng."
            ),
            "data": stats
        })

        # 2. Insight về điểm yếu nghiêm trọng (Ưu tiên 1)
        # Lấy tối đa 2 điểm yếu hàng đầu
        for skill in self.critical_weaknesses[:2]:
            insights.append({
                "type": "critical_weakness",
                "message": (
                    f"Ưu tiên hàng đầu: Tập trung ngay vào kỹ năng '{skill['skillName']}'. "
                    f"Bạn đã sai {skill['totalWrong']}/{skill['totalAnswered']} câu "
                    f"(tỷ lệ sai {skill['wrongRate']}%, độ tự tin: {skill['confidence']})."
                ),
                "data": skill
            })
            
        # 3. Insight về điểm cần cải thiện (Ưu tiên 2)
        # Chỉ hiển thị nếu không có điểm yếu nghiêm trọng
        if not self.critical_weaknesses and self.needs_improvement:
            skill = self.needs_improvement[0] # Lấy 1 điểm
            insights.append({
                "type": "needs_improvement",
                "message": (
                    f"Cần cải thiện: Kỹ năng '{skill['skillName']}' "
                    f"(tỷ lệ sai {skill['wrongRate']}%) đang là điểm yếu cần chú ý. "
                    "Hãy ôn tập thêm."
                ),
                "data": skill
            })
            
        # 4. Insight về điểm mạnh (Động viên)
        if self.strengths:
            skill = self.strengths[0] # Lấy 1 điểm mạnh nhất
            insights.append({
                "type": "strength",
                "message": (
                    f"Chúc mừng! Bạn đang làm rất tốt kỹ năng '{skill['skillName']}' "
                    f"(tỷ lệ đúng {skill['accuracyRate']}%, "
                    f"độ tự tin: {skill['confidence']}). Hãy tiếp tục phát huy!"
                ),
                "data": skill
            })
        
        # 5. Insight mặc định nếu không có gì
        if len(insights) <= 1: # <= 1 vì luôn có 'overall'
            insights.append({
                "type": "default",
                "message": "Chưa đủ dữ liệu để đưa ra gợi ý chi tiết. Hãy làm thêm bài tập nhé.",
                "data": None
            })

        return insights