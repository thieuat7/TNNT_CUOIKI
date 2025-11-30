from django.db import transaction
from django.db.models import Avg, Count, Max, Min, Q, F, OuterRef, Subquery , Count, Case, When, IntegerField
from ..models import (
    Result, ResultDetail, Exam, Question, AnswerChoice,
    User, Subject, Skill
)   
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from collections import defaultdict
from quiz.services.analyze_knowledge_ai import KnowledgeAnalyzer
from quiz.services.analytics_engine import AICommentaryConfig, StructuredAnalytics_V4
DEFAULT_AI_CONFIG = AICommentaryConfig()
DEFAULT_AI_ANALYZER = StructuredAnalytics_V4(DEFAULT_AI_CONFIG)


class ResultService:
    """Service class for handling result-related operations and analytics"""

    @staticmethod
    def list_results() -> List[Dict[str, Any]]:
        """List all results in the system"""
        results = Result.objects.select_related(
            'user',
            'exam',
            'exam__subject'
        ).order_by('-completedAt')
        
        return [
            {
                'id': result.resultId,
                'score': result.score,
                'timeTaken': result.timeTaken,
                'completedAt': result.completedAt.isoformat() if result.completedAt else None,
                'user': {
                    'id': result.user.userId,
                    'fullName': result.user.fullName,
                    'email': result.user.email
                },
                'exam': {
                    'id': result.exam.examId,
                    'name': result.exam.examName,
                    'subject': result.exam.subject.subjectName
                }
            }
            for result in results
        ]

    @staticmethod
    def list_result_by_user(user_id: int, limit: int = None) -> List[Dict[str, Any]]:
        """List all results for a specific user"""
        results = Result.objects.filter(
            user_id=user_id
        ).select_related(
            'exam',
            'exam__subject'
        ).order_by('-dateTaken')  # dùng đúng tên trường

        return [
            {
                'id': result.resultId,
                'score': result.score,
                'timeTaken': result.timeTaken,
                'dateTaken': result.dateTaken.isoformat() if result.dateTaken else None,
                'exam': {
                    'id': result.exam.examId,
                    'name': result.exam.examName,
                    'subject': result.exam.subject.subjectName
                }
            }
            for result in results
        ]


    @staticmethod
    def get_result_by_id(result_id: int) -> Optional[Dict[str, Any]]:
        """Get detailed result information"""
        try:
            result = Result.objects.select_related(
                'user',
                'exam',
                'exam__subject'
            ).get(resultId=result_id)
            
            return {
                'id': result.resultId,
                'score': result.score,
                'timeTaken': result.timeTaken,
                'completedAt': result.completedAt.isoformat() if result.completedAt else None,
                'user': {
                    'id': result.user.userId,
                    'fullName': result.user.fullName,
                    'email': result.user.email
                },
                'exam': {
                    'id': result.exam.examId,
                    'name': result.exam.examName,
                    'timeLimit': result.exam.timeLimit,
                    'subject': result.exam.subject.subjectName
                }
            }
        except Result.DoesNotExist:
            return None

    @staticmethod
    def analyze_knowledge_weakness(user_id: int, knowledge_type: str, monhoc_id: str = None) -> Dict[str, Any]:
        """
        Phân tích TOÀN DIỆN điểm mạnh/yếu bằng cách:
        1. Truy vấn dữ liệu thô (lần làm bài gần nhất).
        2. Giao cho KnowledgeAnalyzer xử lý logic phân tích.
        3. Trả về kết quả tổng hợp.
        """

        # --- 1. & 2. TÌM LẦN LÀM BÀI MỚI NHẤT (Query) ---
        latest_rd_subquery = ResultDetail.objects.filter(
            question_id=OuterRef('question_id'),
            result__user_id=user_id
        ).order_by('-result__dateTaken').values('id')[:1]

        latest_attempts = ResultDetail.objects.filter(
            result__user_id=user_id,
            id=Subquery(latest_rd_subquery)
        )

        # --- 3. LỌC THEO BỐI CẢNH (Query) ---
        context_attempts = latest_attempts.filter(
            question__knowledgeType=knowledge_type
        )
        if monhoc_id:
            context_attempts = context_attempts.filter(
                result__exam__subject_id=monhoc_id
            )

        # --- 4. THỐNG KÊ TOÀN DIỆN (Query) ---
        # Lấy dữ liệu thô để cung cấp cho class AI
        skill_stats_query = context_attempts.values(
            'question__skill_id', 
            'question__skill__skillName'
        ).annotate(
            total_answered=Count('id'),
            total_wrong=Count(Case(When(isCorrect=False, then=1), output_field=IntegerField())),
            total_correct=Count(Case(When(isCorrect=True, then=1), output_field=IntegerField()))
        ).order_by('-total_answered')

        # --- 5. LỚP LOGIC "AI" - GỌI CLASS PHÂN TÍCH ---
        # Chuyển QuerySet thành list để đưa vào class
        raw_data = list(skill_stats_query) 
        
        # Khởi tạo và chạy bộ phân tích
        analyzer = KnowledgeAnalyzer(skill_stats_data=raw_data)
        
        # Bạn cũng có thể tùy chỉnh ngưỡng ở đây nếu muốn, ví dụ:
        # analyzer = KnowledgeAnalyzer(raw_data, min_attempts_threshold=5)
        
        ai_analysis_results = analyzer.analyze()
        
        # ai_analysis_results giờ là một dict có dạng:
        # {
        #   'recommendation': "...",
        #   'focusSkillId': 123,
        #   'criticalWeaknesses': [...],
        #   'needsImprovement': [...],
        #   'strengths': [...],
        #   'allSkillSummary': [...]
        # }


        # --- 6. LẤY DANH SÁCH CÂU HỎI SAI (Query) ---
        # Logic này vẫn giữ nguyên vì nó hữu ích
        wrong_question_ids = context_attempts.filter(
            isCorrect=False
        ).values_list('question_id', flat=True)
        
        wrong_questions_list = Question.objects.filter(
            questionId__in=wrong_question_ids
        ).values(
            'questionId',
            'content',
            'skill__skillName'
        )

        # --- 7. Trả về kết quả ---
        return {
            'userId': user_id,
            'knowledgeType': knowledge_type,
            'subjectId': monhoc_id if monhoc_id else 'all',
            
            # Nhúng toàn bộ kết quả phân tích AI vào đây
            'aiAnalysis': ai_analysis_results,
            
            # Dữ liệu thống kê đầy đủ (nếu bạn muốn dùng)
            # 'allSkillSummary': ai_analysis_results['allSkillSummary'],
            
            # Danh sách câu hỏi sai
            'wrongQuestions': list(wrong_questions_list) 
        }
    
    @staticmethod
    def get_result_analysis(result_id: int) -> Dict[str, Any]:
        """
        Phân tích một bài làm (Result) VÀ CHỈ TRẢ VỀ PHẦN NHẬN XÉT (SUMMARY).
        API này được tối ưu để chỉ truy vấn các câu trả lời sai.
        """
        
        # --- Bước 1: Lấy Result (Để kiểm tra quyền) ---
        try:
            result = Result.objects.select_related('user').get(pk=result_id)
        except Result.DoesNotExist:
            return {
                'success': False,
                'errors': [f'Không tìm thấy bài làm (Result) với ID={result_id}']
            }
        
        # tính tổng số câu hỏi
        total_questions = ResultDetail.objects.filter(result_id=result_id).count()
        # --- Bước 2: Tối ưu - Lấy CƠ SỞ DỮ LIỆU CÁC CÂU SAI ---
        incorrect_details = ResultDetail.objects.filter(
            result_id=result_id, 
            isCorrect=False
        ).select_related('question', 'question__skill')

        total_incorrect = incorrect_details.count()

        # --- Bước 3: Thống kê lỗi sai theo Loại Kiến Thức (KnowledgeType) ---
        knowledge_weakness_query = incorrect_details.values(
            'question__knowledgeType'
        ).annotate(
            count=Count('question__knowledgeType')
        ).order_by('-count')

        knowledge_labels = dict(Question.LoaiKienThucChoices.choices)
        knowledge_summary = [
            {
                "type": item['question__knowledgeType'],
                "name": knowledge_labels.get(item['question__knowledgeType'], "Không xác định"),
                "count": item['count']
            } 
            for item in knowledge_weakness_query if item['question__knowledgeType']
        ]

        # --- Bước 4: Thống kê lỗi sai theo Kỹ Năng (Skill) ---
        skill_weakness_query = incorrect_details.values(
            'question__skill__skillName'
        ).annotate(
            count=Count('question__skill')
        ).order_by('-count')

        skill_summary = [
            {
                "skillName": item['question__skill__skillName'],
                "count": item['count']
            }
            for item in skill_weakness_query if item['question__skill__skillName']
        ]

        # --- Bước 5: Thống kê lỗi sai theo Độ Khó (Difficulty) ---
        difficulty_weakness_query = incorrect_details.values(
            'question__difficulty'
        ).annotate(
            count=Count('question__difficulty')
        ).order_by('-count')
        
        difficulty_labels = dict(Question.DoKhoChoices.choices)
        difficulty_summary = [
            {
                "type": item['question__difficulty'],
                "name": difficulty_labels.get(item['question__difficulty'], "Không xác định"),
                "count": item['count']
            }
            for item in difficulty_weakness_query if item['question__difficulty']
        ]
        # --- Bước 5.5: (THÊM MỚI) Thống kê chéo Dễ + Khái niệm ---
        # Đếm số lượng câu sai VỪA LÀ 'Dễ' VỪA LÀ 'Khái niệm'
        # Chúng ta giả định giá trị trong DB là 'De' và 'KhaiNiem'
        # Dựa theo logic hàm _rule của bạn.
        count_easy_and_concept = incorrect_details.filter(
            question__difficulty='De', 
            question__knowledgeType='KhaiNiem'
        ).count()
        # --- Kết thúc Bước 5.5 ---
        
        # --- Bước 6: (CẬP NHẬT) Đưa thống kê vào hàm "AI" V4 ---
        
        # Tạo đối tượng dữ liệu thô
        statistics_data = {
            'totalIncorrect': total_incorrect,
            'weaknessByKnowledge': knowledge_summary,
            'weaknessBySkill': skill_summary,
            'weaknessByDifficulty': difficulty_summary,
            'easyConceptMistakes': count_easy_and_concept ,
            'count_easy_and_concept': count_easy_and_concept,
            'timeTaken': result.timeTaken,
            'totalQuestions': total_questions
        }
        
        ai_analysis_result = DEFAULT_AI_ANALYZER.generate_ai_commentary(statistics_data)
        
        # --- Bước 7: (CẬP NHẬT) Trả về cấu trúc dữ liệu hoàn chỉnh ---
        return {
            'success': True,
            'owner_id': result.user.userId,
            'summary': {
                'statistics': statistics_data, 
                'analysis': ai_analysis_result 

            }
        }
    
    @staticmethod
    def get_result_details_with_answers(result_id: int) -> Dict[str, Any]:
        """Get detailed result with all questions and answers"""
        try:
            result = Result.objects.select_related(
                'user',
                'exam',
                'exam__subject'
            ).get(resultId=result_id)
            
            details = ResultDetail.objects.filter(
                result=result
            ).select_related(
                'question',
                'selectedChoice',
                'question__skill'
            ).order_by('question__questionId')
            
            questions_detail = []
            correct_count = 0
            total_questions = details.count()
            
            for detail in details:
                question = detail.question
                
                all_choices = AnswerChoice.objects.filter(question=question)
                correct_answer = all_choices.filter(isCorrectAnswer=True).first()
                
                is_correct = detail.isCorrect if detail.isCorrect is not None else False
                if is_correct:
                    correct_count += 1
                
                questions_detail.append({
                    'question': {
                        'id': question.questionId,
                        'content': question.content,
                        'difficulty': question.difficulty,
                        'knowledgeType': question.knowledgeType,
                        'skillName': question.skill.skillName
                    },
                    'allChoices': [
                        {
                            'id': choice.choiceId,
                            'content': choice.content,
                            'isCorrect': choice.isCorrectAnswer
                        }
                        for choice in all_choices
                    ],
                    'userAnswer': {
                        'id': detail.selectedChoice.choiceId if detail.selectedChoice else None,
                        'content': detail.selectedChoice.content if detail.selectedChoice else None
                    },
                    'correctAnswer': {
                        'id': correct_answer.choiceId if correct_answer else None,
                        'content': correct_answer.content if correct_answer else None
                    },
                    'isCorrect': is_correct
                })
            
            return {
                'success': True,
                'result': {
                    'id': result.resultId,
                    'score': result.score,
                    'timeTaken': result.timeTaken,
                    'dateTaken': result.dateTaken.isoformat() if result.dateTaken else None,
                    'correctCount': correct_count,
                    'totalQuestions': total_questions,
                    'percentage': (correct_count / total_questions * 100) if total_questions > 0 else 0,
                    'exam': {
                        'id': result.exam.examId,
                        'name': result.exam.examName,
                        'timeLimit': result.exam.timeLimit,
                        'subject': result.exam.subject.subjectName
                    },
                    'user': {
                        'id': result.user.userId,
                        'fullName': result.user.fullName,
                        'email': result.user.email
                    },
                    'questions': questions_detail
                }
            }
            
        except Result.DoesNotExist:
            return {'success': False, 'errors': ['Kết quả không tồn tại']}

    @staticmethod
    def get_user_results(user_id: int, monhoc_id: str = None, limit: int = None) -> List[Dict[str, Any]]:
        """Get all results for a user"""
        filter_kwargs = {'user_id': user_id}
        if monhoc_id:
            filter_kwargs['exam__subject_id'] = monhoc_id
        
        query = Result.objects.filter(**filter_kwargs).select_related(
            'exam',
            'exam__subject'
        ).order_by('-completedAt')
        
        if limit:
            query = query[:limit]
        
        return [
            {
                'id': result.resultId,
                'score': result.score,
                'timeTaken': result.timeTaken,
                'completedAt': result.completedAt.isoformat() if result.completedAt else None,
                'exam': {
                    'id': result.exam.examId,
                    'name': result.exam.examName,
                    'subject': result.exam.subject.subjectName
                }
            }
            for result in query
        ]

    @staticmethod
    def get_exam_results(exam_id: int, limit: int = None) -> List[Dict[str, Any]]:
        """Get all results for an exam"""
        query = Result.objects.filter(exam_id=exam_id).select_related(
            'user'
        ).order_by('-score', '-completedAt')
        
        if limit:
            query = query[:limit]
        
        return [
            {
                'id': result.resultId,
                'score': result.score,
                'timeTaken': result.timeTaken,
                'completedAt': result.completedAt.isoformat() if result.completedAt else None,
                'user': {
                    'id': result.user.userId,
                    'fullName': result.user.fullName,
                    'email': result.user.email
                }
            }
            for result in query
        ]

    @staticmethod
    def get_user_statistics(user_id: int) -> Dict[str, Any]:
        """Get comprehensive statistics for a user"""
        results = Result.objects.filter(user_id=user_id)
        
        total_exams = results.count()
        if total_exams == 0:
            return {
                'totalExams': 0,
                'averageScore': 0,
                'highestScore': 0,
                'lowestScore': 0,
                'averageTime': 0,
                'bySubject': []
            }
        
        stats = results.aggregate(
            avg_score=Avg('score'),
            max_score=Max('score'),
            min_score=Min('score'),
            avg_time=Avg('timeTaken')
        )
        
        # Statistics by subject
        by_subject = {}
        for result in results.select_related('exam__subject'):
            subject_id = result.exam.subject.subjectId
            subject_name = result.exam.subject.subjectName
            
            if subject_id not in by_subject:
                by_subject[subject_id] = {
                    'subject': subject_name,
                    'count': 0,
                    'scores': []
                }
            
            by_subject[subject_id]['count'] += 1
            if result.score is not None:
                by_subject[subject_id]['scores'].append(result.score)
        
        subject_stats = []
        for subject_id, data in by_subject.items():
            scores = data['scores']
            subject_stats.append({
                'subject': data['subject'],
                'totalExams': data['count'],
                'averageScore': round(sum(scores) / len(scores), 2) if scores else 0,
                'highestScore': max(scores) if scores else 0,
                'lowestScore': min(scores) if scores else 0
            })
        
        return {
            'totalExams': total_exams,
            'averageScore': round(stats['avg_score'], 2) if stats['avg_score'] else 0,
            'highestScore': stats['max_score'] if stats['max_score'] else 0,
            'lowestScore': stats['min_score'] if stats['min_score'] else 0,
            'averageTime': round(stats['avg_time'], 0) if stats['avg_time'] else 0,
            'bySubject': subject_stats
        }

    @staticmethod
    def get_exam_statistics(exam_id: int) -> Dict[str, Any]:
        """Get comprehensive statistics for an exam"""
        try:
            exam = Exam.objects.get(examId=exam_id)
            results = Result.objects.filter(exam=exam)
            
            total_attempts = results.count()
            if total_attempts == 0:
                return {
                    'examId': exam_id,
                    'examName': exam.examName,
                    'totalAttempts': 0,
                    'statistics': {}
                }
            
            stats = results.aggregate(
                avg_score=Avg('score'),
                max_score=Max('score'),
                min_score=Min('score'),
                avg_time=Avg('timeTaken')
            )
            
            # Score distribution
            score_ranges = {'0-2': 0, '2-4': 0, '4-6': 0, '6-8': 0, '8-10': 0}
            
            for result in results:
                if result.score is not None:
                    score = result.score
                    if score < 2:
                        score_ranges['0-2'] += 1
                    elif score < 4:
                        score_ranges['2-4'] += 1
                    elif score < 6:
                        score_ranges['4-6'] += 1
                    elif score < 8:
                        score_ranges['6-8'] += 1
                    else:
                        score_ranges['8-10'] += 1
            
            question_stats = ResultService._get_question_statistics(exam_id)
            
            return {
                'examId': exam_id,
                'examName': exam.examName,
                'totalAttempts': total_attempts,
                'statistics': {
                    'averageScore': round(stats['avg_score'], 2) if stats['avg_score'] else 0,
                    'highestScore': stats['max_score'] if stats['max_score'] else 0,
                    'lowestScore': stats['min_score'] if stats['min_score'] else 0,
                    'averageTime': round(stats['avg_time'], 0) if stats['avg_time'] else 0,
                    'scoreDistribution': score_ranges,
                    'questionStatistics': question_stats
                }
            }
            
        except Exam.DoesNotExist:
            return {'examId': exam_id, 'totalAttempts': 0, 'statistics': {}}

    @staticmethod
    def _get_question_statistics(exam_id: int) -> List[Dict[str, Any]]:
        """Get statistics for each question in an exam"""
        from ..models import ExamDetail
        
        exam_details = ExamDetail.objects.filter(
            exam_id=exam_id
        ).select_related('question')
        
        question_stats = []
        
        for detail in exam_details:
            question = detail.question
            
            answers = ResultDetail.objects.filter(
                question=question,
                result__exam_id=exam_id
            )
            
            total_answers = answers.count()
            if total_answers == 0:
                continue
            
            correct_answers = answers.filter(isCorrect=True).count()
            incorrect_answers = answers.filter(isCorrect=False).count()
            no_answer = answers.filter(isCorrect__isnull=True).count()
            
            question_stats.append({
                'questionId': question.questionId,
                'content': question.content[:100] + '...' if len(question.content) > 100 else question.content,
                'difficulty': question.difficulty,
                'totalAnswers': total_answers,
                'correctCount': correct_answers,
                'incorrectCount': incorrect_answers,
                'noAnswerCount': no_answer,
                'correctPercentage': round((correct_answers / total_answers * 100), 2) if total_answers > 0 else 0
            })
        
        question_stats.sort(key=lambda x: x['correctPercentage'])
        return question_stats

    @staticmethod
    def get_skill_performance(user_id: int) -> List[Dict[str, Any]]:
        """Analyze user performance by skill"""
        details = ResultDetail.objects.filter(
            result__user_id=user_id
        ).select_related('question__skill')
        
        skill_stats = defaultdict(lambda: {'total': 0, 'correct': 0})
        
        for detail in details:
            skill = detail.question.skill
            skill_stats[skill.skillId]['skillName'] = skill.skillName
            skill_stats[skill.skillId]['total'] += 1
            
            if detail.isCorrect:
                skill_stats[skill.skillId]['correct'] += 1
        
        result = []
        for skill_id, stats in skill_stats.items():
            total = stats['total']
            correct = stats['correct']
            result.append({
                'skillName': stats['skillName'],
                'totalQuestions': total,
                'correctAnswers': correct,
                'accuracy': round((correct / total * 100), 2) if total > 0 else 0
            })
        
        result.sort(key=lambda x: x['accuracy'])
        return result

    @staticmethod
    def get_performance_trend(user_id: int, days: int = 30) -> List[Dict[str, Any]]:
        """Get user's performance trend over time"""
        from_date = datetime.now() - timedelta(days=days)
        
        results = Result.objects.filter(
            user_id=user_id,
            completedAt__gte=from_date
        ).order_by('completedAt')
        
        trend = []
        for result in results:
            trend.append({
                'date': result.completedAt.strftime('%Y-%m-%d') if result.completedAt else None,
                'score': result.score,
                'examName': result.exam.examName
            })
        
        return trend

    @staticmethod
    def compare_users(user_ids: List[int]) -> Dict[str, Any]:
        """Compare performance of multiple users"""
        comparison = []
        
        for user_id in user_ids:
            try:
                user = User.objects.get(userId=user_id)
                stats = ResultService.get_user_statistics(user_id)
                
                comparison.append({
                    'user': {
                        'id': user.userId,
                        'fullName': user.fullName,
                        'email': user.email
                    },
                    'statistics': stats
                })
            except User.DoesNotExist:
                continue
        
        return {'comparison': comparison}

    @staticmethod
    def get_leaderboard(exam_id: int = None, monhoc_id: str = None, limit: int = 10) -> List[Dict[str, Any]]:
        """Get top performers (leaderboard)"""
        filter_kwargs = {}
        if exam_id:
            filter_kwargs['exam_id'] = exam_id
        if monhoc_id:
            filter_kwargs['exam__subject_id'] = monhoc_id
        
        results = Result.objects.filter(**filter_kwargs).values(
            'user',
            'user__fullName',
            'user__email'
        ).annotate(
            best_score=Max('score'),
            total_attempts=Count('resultId')
        ).order_by('-best_score')[:limit]
        
        leaderboard = []
        for idx, result in enumerate(results, start=1):
            leaderboard.append({
                'rank': idx,
                'user': {
                    'id': result['user'],
                    'fullName': result['user__fullName'],
                    'email': result['user__email']
                },
                'bestScore': result['best_score'],
                'totalAttempts': result['total_attempts']
            })
        
        return leaderboard

    @staticmethod
    def delete_result(result_id: int) -> Dict[str, Any]:
        """Delete a result"""
        try:
            result = Result.objects.get(resultId=result_id)
            result.delete()
            return {'success': True, 'message': 'Xóa kết quả thành công'}
        except Result.DoesNotExist:
            return {'success': False, 'errors': ['Kết quả không tồn tại']}

    @staticmethod
    def get_difficulty_analysis(user_id: int) -> Dict[str, Any]:
        """Analyze user performance by question difficulty"""
        details = ResultDetail.objects.filter(
            result__user_id=user_id
        ).select_related('question')
        
        difficulty_stats = {
            'Easy': {'total': 0, 'correct': 0},
            'Medium': {'total': 0, 'correct': 0},
            'Hard': {'total': 0, 'correct': 0}
        }
        
        # Map Vietnamese difficulty names to English
        difficulty_map = {
            'De': 'Easy',
            'TrungBinh': 'Medium',
            'Kho': 'Hard'
        }
        
        for detail in details:
            dokho = detail.question.difficulty
            english_difficulty = difficulty_map.get(dokho, dokho)
            
            if english_difficulty in difficulty_stats:
                difficulty_stats[english_difficulty]['total'] += 1
                
                if detail.isCorrect:
                    difficulty_stats[english_difficulty]['correct'] += 1
        
        result = {}
        for difficulty, stats in difficulty_stats.items():
            total = stats['total']
            correct = stats['correct']
            result[difficulty] = {
                'totalQuestions': total,
                'correctAnswers': correct,
                'accuracy': round((correct / total * 100), 2) if total > 0 else 0
            }
        
        return result
