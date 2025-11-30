from django.db import transaction
from django.db.models import Count, Q
from ..models import Question, AnswerChoice, Skill, Lesson
from typing import List, Dict, Any, Optional


class QuestionService:
    """
    Service class for handling question-related operations
    """


    @staticmethod
    def list_all_questions() -> List[Dict[str, Any]]:
        """
        Lâyt tất cả câu hỏi với thông tin kỹ năng và đáp án đi kèm
        """
        questions = Question.objects.select_related('skill').prefetch_related('answerchoice_set').all()
        
        result = []
        # Dùng biến 'question' thay cho 'cauhoi'
        for question in questions:
            result.append({
                # Các khóa (key) đã được đổi sang tiếng Anh để khớp model
                'questionId': question.questionId,
                'content': question.content,
                'difficulty': question.difficulty,
                'knowledgeType': question.knowledgeType,
                'skill': {
                    'skillId': question.skill.skillId,
                    'skillName': question.skill.skillName
                },
                'answerChoices': [ # Đổi 'dapAn' thành 'answerChoices'
                    {
                        'choiceId': choice.choiceId,
                        'content': choice.content,
                        'isCorrectAnswer': choice.isCorrectAnswer
                    }
                    # Sử dụng 'answerchoice_set' để truy cập
                    for choice in question.answerchoice_set.all() 
                ]
            })
        
        return result   
    
    @staticmethod
    def create_question(
        # --- THAY ĐỔI: Cập nhật tên tham số ---
        content: str,
        skill_id: int,
        difficulty: str,
        knowledge_type: str,
        choices: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Create a new question with choices
        
        choices format (updated keys): [
            {"content": "Answer 1", "is_correct": True},
            {"content": "Answer 2", "is_correct": False},
            ...
        ]
        """
        try:
            # --- THAY ĐỔI: Cập nhật key 'ladapandung' thành 'is_correct' ---
            correct_count = sum(1 for choice in choices if choice.get('is_correct', False))
            
            if correct_count != 1:
                return {
                    'success': False,
                    # --- THAY ĐỔI: Cập nhật thông báo lỗi ---
                    'errors': ['There must be exactly one correct answer']
                }
            
            # Validate minimum number of choices
            if len(choices) < 2:
                return {
                    'success': False,
                    # --- THAY ĐỔI: Cập nhật thông báo lỗi ---
                    'errors': ['There must be at least 2 choices']
                }
            
            with transaction.atomic():
                # --- THAY ĐỔI: Cập nhật tên biến và tham số ---
                # Giả sử trường trong model Skill của bạn là 'skillId'
                skill = Skill.objects.get(skillId=skill_id)
                
                # Create question
                # --- THAY ĐỔI: Cập nhật tên biến ---
                question = Question.objects.create(
                    content=content,
                    skill=skill,
                    difficulty=difficulty,
                    knowledgeType=knowledge_type # Giả sử trường model là 'knowledgeType'
                )
                
                # Create choices
                for choice_data in choices:
                    # --- THAY ĐỔI: Cập nhật tên key và biến ---
                    AnswerChoice.objects.create(
                        question=question,
                        content=choice_data['content'],
                        isCorrectAnswer=choice_data.get('is_correct', False)
                    )
                
                return {
                    'success': True,
                    # --- THAY ĐỔI: Cập nhật tên biến ---
                    'question': question
                }
                
        except Skill.DoesNotExist:
            return {
                'success': False,
                # --- THAY ĐỔI: Cập nhật thông báo lỗi ---
                'errors': ['Skill does not exist']
            }
        except Exception as e:
            return {
                'success': False,
                # --- THAY ĐỔI: Cập nhật thông báo lỗi ---
                'errors': [f'Error creating question: {str(e)}']
            }

    @staticmethod
    def update_question(
        question_id: int,
        noidung: str = None,
        dokho: str = None,
        loaikienthuc: str = None,
        choices: List[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Update an existing question
        """
        try:
            with transaction.atomic():
                cauhoi = Question.objects.get(questionId=question_id)
                
                # Update question fields
                if noidung is not None:
                    cauhoi.content = noidung
                if dokho is not None:
                    cauhoi.difficulty = dokho
                if loaikienthuc is not None:
                    cauhoi.knowledgeType = loaikienthuc
                
                cauhoi.save()
                
                # Update choices if provided
                if choices is not None:
                    # Validate correct answer count
                    correct_count = sum(1 for choice in choices if choice.get('ladapandung', False))
                    if correct_count != 1:
                        return {
                            'success': False,
                            'errors': ['Phải có đúng 1 đáp án đúng']
                        }
                    
                    # Delete old choices
                    AnswerChoice.objects.filter(question=cauhoi).delete()
                    
                    # Create new choices
                    for choice_data in choices:
                        AnswerChoice.objects.create(
                            question=cauhoi,
                            content=choice_data['noidung'],
                            isCorrectAnswer=choice_data.get('ladapandung', False)
                        )
                
                return {
                    'success': True,
                    'question': cauhoi
                }
                
        except Question.DoesNotExist:
            return {
                'success': False,
                'errors': ['Câu hỏi không tồn tại']
            }
        except Exception as e:
            return {
                'success': False,
                'errors': [f'Lỗi cập nhật câu hỏi: {str(e)}']
            }

    @staticmethod
    def delete_question(question_id: int) -> Dict[str, Any]:
        """
        Delete a question
        """
        try:
            cauhoi = Question.objects.get(questionId=question_id)
            cauhoi.delete()
            return {
                'success': True,
                'message': 'Xóa câu hỏi thành công'
            }
        except Question.DoesNotExist:
            return {
                'success': False,
                'errors': ['Câu hỏi không tồn tại']
            }

    @staticmethod
    def get_question_by_id(question_id: int) -> Optional[Dict[str, Any]]:
        """
        Get question details with choices
        """
        try:
            cauhoi = Question.objects.select_related('skill').get(questionId=question_id)
            choices = AnswerChoice.objects.filter(question=cauhoi)
            
            return {
                'id': cauhoi.questionId,
                'noidung': cauhoi.content,
                'dokho': cauhoi.difficulty,
                'loaikienthuc': cauhoi.knowledgeType,
                'kynang': {
                    'id': cauhoi.skill.skillId,
                    'ten': cauhoi.skill.skillName
                },
                'choices': [
                    {
                        'id': choice.choiceId,
                        'noidung': choice.content,
                        'ladapandung': choice.isCorrectAnswer
                    }
                    for choice in choices
                ]
            }
        except Question.DoesNotExist:
            return None

    @staticmethod
    def get_questions_by_skill(kynang_id: int, dokho: str = None) -> List[Dict[str, Any]]:
        """
        Get all questions for a skill, optionally filtered by difficulty
        """
        filter_kwargs = {'skill_id': kynang_id}
        if dokho:
            filter_kwargs['difficulty'] = dokho
        
        questions = Question.objects.filter(**filter_kwargs)
        
        result = []
        for cauhoi in questions:
            choices = AnswerChoice.objects.filter(question=cauhoi)
            result.append({
                'id': cauhoi.questionId,
                'noidung': cauhoi.content,
                'dokho': cauhoi.difficulty,
                'loaikienthuc': cauhoi.knowledgeType,
                'choices_count': choices.count()
            })
        
        return result

    @staticmethod
    def get_questions_statistics(kynang_id: int = None) -> Dict[str, Any]:
        """
        Get question statistics by difficulty and knowledge type
        """
        filter_kwargs = {}
        if kynang_id:
            filter_kwargs['skill_id'] = kynang_id
        
        questions = Question.objects.filter(**filter_kwargs)
        
        # Count by difficulty
        difficulty_stats = {
            'De': questions.filter(difficulty='De').count(),
            'TrungBinh': questions.filter(difficulty='TrungBinh').count(),
            'Kho': questions.filter(difficulty='Kho').count()
        }
        
        # Count by knowledge type
        knowledge_stats = {
            'KhaiNiem': questions.filter(knowledgeType='KhaiNiem').count(),
            'DinhLy': questions.filter(knowledgeType='DinhLy').count(),
            'TinhChat': questions.filter(knowledgeType='TinhChat').count(),
            'DangBaiTap': questions.filter(knowledgeType='DangBaiTap').count()
        }
        
        return {
            'total_questions': questions.count(),
            'by_difficulty': difficulty_stats,
            'by_knowledge_type': knowledge_stats
        }

    @staticmethod
    def search_questions(keyword: str, kynang_id: int = None) -> List[Dict[str, Any]]:
        """
        Search questions by keyword
        """
        query = Q(content__icontains=keyword)
        
        if kynang_id:
            query &= Q(skill_id=kynang_id)
        
        questions = Question.objects.filter(query).select_related('skill')
        
        return [
            {
                'id': cauhoi.questionId,
                'noidung': cauhoi.content,
                'dokho': cauhoi.difficulty,
                'loaikienthuc': cauhoi.knowledgeType,
                'kynang': {
                    'id': cauhoi.skill.skillId,
                    'ten': cauhoi.skill.skillName
                }
            }
            for cauhoi in questions
        ]
