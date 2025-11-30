from django.db import transaction
from django.db.models import Q, Prefetch, Count
from ..models import (
    Exam, ExamDetail, Question, AnswerChoice,
    Result, ResultDetail, Subject, Skill
)
from typing import List, Dict, Any, Optional
import random
from datetime import datetime


class ExamService:
    """Service class for handling exam-related operations"""

    @staticmethod
    def generate_exam(
        subject_id: str,
        exam_name: str,
        time_limit: int,
        exam_structure: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate a new exam based on structure specification"""
        try:
            subject = Subject.objects.get(subjectId=subject_id)
            
            # STEP 1: Select questions FIRST
            questions_result = ExamService._select_questions(subject_id, exam_structure)
            
            # STEP 2: Check if we have enough questions
            if not questions_result or 'error' in questions_result:
                return {
                    'success': False,
                    'errors': [questions_result.get('error', 'Not enough questions to create exam with the required structure')]
                }
            
            selected_questions = questions_result['list']
            
            # STEP 3: If we have enough questions, START transaction and create exam
            with transaction.atomic():
                exam = Exam.objects.create(
                    examName=exam_name,
                    timeLimit=time_limit,
                    examStructure=exam_structure,
                    subject=subject
                )
                
                # Use bulk_create for better performance
                details_to_create = [
                    ExamDetail(
                        exam=exam,
                        question=question,
                        questionOrder=index
                    )
                    for index, question in enumerate(selected_questions, start=1)
                ]
                ExamDetail.objects.bulk_create(details_to_create)
                
            return {
                'success': True,
                'exam': exam,
                'total_questions': len(selected_questions)
            }
                
        except Subject.DoesNotExist:
            return {'success': False, 'errors': ['Subject not found']}
        except Exception as e:
            return {'success': False, 'errors': [f'Error creating exam: {str(e)}']}

    @staticmethod
    def _select_questions(subject_id: str, exam_structure: Dict[str, Any]) -> Dict[str, Any]:
        """
        Select questions based on NEW "rules" structure.
        Returns: {'list': [question_objects]} on success.
        Returns: {'error': 'Error message'} on failure.
        """
        try:
            # 1. Get list of rules
            rules = exam_structure.get('rules', [])
            if not rules:
                return {'error': 'Exam structure (rules) cannot be empty.'}

            # Use set to ensure no duplicate questions
            all_selected_question_ids = set()
            final_question_list = []

            # 2. Loop through each rule
            for i, rule in enumerate(rules):
                rule_type = rule.get('type')
                rule_id = rule.get('id')
                rule_count = rule.get('count')
                rule_filters = rule.get('filters', {})

                # 2a. Build filter query (Q objects)
                base_query = Q()

                # Always filter by Subject (most important)
                # Path: Question -> Skill -> Lesson -> Chapter -> Subject
                base_query &= Q(skill__lesson__chapter__subject_id=subject_id)

                # Filter by 'type' (chapter, lesson, skill)
                if rule_type == 'chapter':
                    base_query &= Q(skill__lesson__chapter_id=rule_id)
                elif rule_type == 'lesson':
                    base_query &= Q(skill__lesson_id=rule_id)
                elif rule_type == 'skill':
                    # Skill ID is integer, not string
                    base_query &= Q(skill_id=rule_id)
                else:
                    return {'error': f'Rule #{i+1} has invalid "type": {rule_type}'}

                # 2b. Add additional filters (difficulty, knowledge type)
                if 'difficulty' in rule_filters:
                    base_query &= Q(difficulty=rule_filters['difficulty'])
                
                if 'knowledgeType' in rule_filters:
                    base_query &= Q(knowledgeType=rule_filters['knowledgeType'])

                # 2c. Exclude questions already selected in PREVIOUS rules
                exclude_query = ~Q(questionId__in=all_selected_question_ids)

                # 3. Query database
                # Get list of available questions
                available_questions = Question.objects.filter(
                    base_query & exclude_query
                )
                
                # Check if we have enough questions
                available_count = available_questions.count()
                if available_count < rule_count:
                    return {
                        'error': f"Not enough questions for rule #{i+1} (type='{rule_type}', id='{rule_id}'). Required {rule_count}, found only {available_count}."
                    }

                # Randomly select 'rule_count' questions
                # '.order_by("?")' for random selection
                selected_questions = available_questions.order_by('?')[:rule_count]

                # 4. Add to total list
                for q in selected_questions:
                    all_selected_question_ids.add(q.questionId)
                    final_question_list.append(q)
            
            # 5. Shuffle entire exam
            random.shuffle(final_question_list)
            
            # 6. Return success result
            return {'list': final_question_list}

        except Exception as e:
            # Catch other errors (e.g., wrong 'id' data type)
            return {'error': f'Internal error when selecting questions: {str(e)}'}

    @staticmethod
    def get_exam_by_id(exam_id: int) -> Optional[Exam]:
        """Get exam by ID"""
        try:
            return Exam.objects.select_related('subject').get(examId=exam_id)
        except Exam.DoesNotExist:
            return None

    @staticmethod
    def get_exam_questions(exam_id: int) -> List[Dict[str, Any]]:
        """Get all questions for an exam with their choices"""
        try:
            exam_details = ExamDetail.objects.filter(
                exam_id=exam_id
            ).order_by('questionOrder').select_related('question')
            
            questions = []
            for detail in exam_details:
                question = detail.question
                choices = AnswerChoice.objects.filter(question=question)
                
                questions.append({
                    'id': question.questionId,
                    'content': question.content,
                    'difficulty': question.difficulty,
                    'knowledgeType': question.knowledgeType,
                    'order': detail.questionOrder,
                    'choices': [
                        {
                            'id': choice.choiceId,
                            'content': choice.content
                        }
                        for choice in choices
                    ]
                })
            
            return questions
            
        except Exception:
            return []

    @staticmethod
    def submit_exam(
        user_id: int,
        exam_id: int,
        answers: Dict[int, int],
        time_taken: int
    ) -> Dict[str, Any]:
        """Submit exam and calculate score"""
        try:
            from ..models import User
            
            user = User.objects.get(userId=user_id)
            exam = Exam.objects.get(examId=exam_id)
            
            with transaction.atomic():
                # Create result record
                result = Result.objects.create(
                    user=user,
                    exam=exam,
                    timeTaken=time_taken
                )
                
                # Get all questions in exam
                exam_details = ExamDetail.objects.filter(exam=exam)
                total_questions = exam_details.count()
                correct_count = 0
                
                # Process each answer
                for detail in exam_details:
                    question_id = detail.question.questionId
                    choice_id = answers.get(question_id)
                    
                    is_correct = False
                    choice_obj = None
                    
                    if choice_id:
                        try:
                            choice_obj = AnswerChoice.objects.get(choiceId=choice_id)
                            is_correct = choice_obj.isCorrectAnswer
                            if is_correct:
                                correct_count += 1
                        except AnswerChoice.DoesNotExist:
                            pass
                    
                    # Create detail record
                    ResultDetail.objects.create(
                        result=result,
                        question=detail.question,
                        selectedChoice=choice_obj,
                        isCorrect=is_correct if choice_id else None
                    )
                
                # Calculate score (0-10 scale)
                score = (correct_count / total_questions * 10) if total_questions > 0 else 0
                result.score = round(score, 2)
                result.save()
                
                return {
                    'success': True,
                    'result': {
                        'id': result.resultId,
                        'score': result.score,
                        'correctCount': correct_count,
                        'totalQuestions': total_questions,
                        'timeSpent': time_taken
                    }
                }
                
        except User.DoesNotExist:
            return {'success': False, 'errors': ['User not found']}
        except Exam.DoesNotExist:
            return {'success': False, 'errors': ['Exam not found']}
        except Exception as e:
            return {'success': False, 'errors': [f'Error submitting exam: {str(e)}']}

    @staticmethod
    def get_all_exams(subject_id: str = None):
        """Get all exams, optionally filtered by subject"""
        exams = Exam.objects.select_related('subject').all().order_by('-dateCreated')

        if subject_id:
            exams = exams.filter(subject_id=subject_id)

        # Count questions for each exam
        exam_counts = (
            ExamDetail.objects
            .values('exam_id')
            .annotate(total=Count('question'))
        )
        exam_counts_dict = {item['exam_id']: item['total'] for item in exam_counts}

        # Add total_questions attribute to each exam
        for exam in exams:
            exam.total_questions = exam_counts_dict.get(exam.examId, 0)

        return exams

    @staticmethod
    def get_exam_for_taking(exam_id):
        """
        Lấy thông tin chi tiết của một đề thi để bắt đầu làm bài.
        Bao gồm tất cả câu hỏi và các lựa chọn trả lời.
        
        QUAN TRỌNG: Sẽ không trả về 'isCorrectAnswer' để đảm bảo bảo mật.
        """
        try:
            # 1. Tối ưu truy vấn bằng prefetch_related
            # - Lấy 'examdetail_set' (các chi tiết đề thi)
            # - Từ 'examdetail_set', lấy 'question' (câu hỏi)
            # - Từ 'question', lấy 'answerchoice_set' (các lựa chọn)
            exam = Exam.objects.prefetch_related(
                Prefetch(
                    'examdetail_set',
                    queryset=ExamDetail.objects.all().order_by('questionOrder'),
                    to_attr='ordered_details'
                ),
                'ordered_details__question__answerchoice_set'
            ).get(pk=exam_id)

            # 2. Xử lý dữ liệu câu hỏi và lựa chọn
            questions_list = []
            
            # Chúng ta đã sắp xếp thứ tự câu hỏi trong prefetch
            for detail in exam.ordered_details:
                question = detail.question
                
                # Xây dựng danh sách các lựa chọn
                choices_list = [
                    {
                        'id': choice.choiceId,
                        'content': choice.content,
                        # Tuyệt đối không gửi 'isCorrectAnswer' về client khi bắt đầu thi
                    }
                    for choice in question.answerchoice_set.all()
                ]
                
                # Thêm câu hỏi vào danh sách
                questions_list.append({
                    'id': question.questionId,
                    'order': detail.questionOrder,
                    'content': question.content,
                    'choices': choices_list,
                })

            # 3. Xây dựng đối tượng exam hoàn chỉnh để trả về
            exam_data = {
                'id': exam.examId,
                'name': exam.examName,
                'timeLimit': exam.timeLimit,
                'subject': exam.subject.subjectName,
                'questions': questions_list
            }
            
            return exam_data

        except Exam.DoesNotExist:
            # View sẽ bắt lỗi này
            raise
        except Exception as e:
            # View sẽ bắt lỗi chung này
            raise

    @staticmethod
    def update_exam(exam_id: int, exam_name: str = None, time_limit: int = None) -> Dict[str, Any]:
        """Update exam information (admin only)"""
        try:
            exam = Exam.objects.get(examId=exam_id)
            
            if exam_name is not None:
                exam.examName = exam_name
            
            if time_limit is not None:
                exam.timeLimit = time_limit
            
            exam.save()
            
            return {
                'success': True,
                'message': 'Exam updated successfully',
                'exam': exam
            }
            
        except Exam.DoesNotExist:
            return {'success': False, 'errors': ['Exam not found']}
        except Exception as e:
            return {'success': False, 'errors': [f'Error updating exam: {str(e)}']}

    @staticmethod
    def delete_exam(exam_id: int) -> Dict[str, Any]:
        """Delete an exam"""
        try:
            exam = Exam.objects.get(examId=exam_id)
            exam.delete()
            return {'success': True, 'message': 'Exam deleted successfully'}
        except Exam.DoesNotExist:
            return {'success': False, 'errors': ['Exam not found']}

    @staticmethod
    def get_exam_statistics(exam_id: int) -> Dict[str, Any]:
        """Get statistics for an exam"""
        try:
            exam = Exam.objects.get(examId=exam_id)
            results = Result.objects.filter(exam=exam)
            
            total_attempts = results.count()
            if total_attempts == 0:
                return {
                    'examId': exam_id,
                    'examName': exam.examName,
                    'totalAttempts': 0,
                    'averageScore': 0,
                    'highestScore': 0,
                    'lowestScore': 0
                }
            
            scores = [r.score for r in results if r.score is not None]
            
            return {
                'examId': exam_id,
                'examName': exam.examName,
                'totalAttempts': total_attempts,
                'averageScore': round(sum(scores) / len(scores), 2) if scores else 0,
                'highestScore': max(scores) if scores else 0,
                'lowestScore': min(scores) if scores else 0,
                'totalQuestions': ExamDetail.objects.filter(exam=exam).count()
            }
            
        except Exam.DoesNotExist:
            return {
                'examId': exam_id,
                'totalAttempts': 0,
                'averageScore': 0,
                'highestScore': 0,
                'lowestScore': 0
            }
