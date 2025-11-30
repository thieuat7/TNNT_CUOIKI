from unittest import result
from django.db import transaction
from django.db.models import Count, QuerySet
from ..models import Subject, Chapter, Lesson, Skill
from typing import List, Dict, Any, Optional
from django.db.models import F


class ContentService:
    """
    Service class for handling academic content operations
    """

    # ============ SUBJECT OPERATIONS ============
    
    @staticmethod
    def create_monhoc(id_monhoc: str, tenmonhoc: str, mota: str = None) -> Dict[str, Any]:
        """Create a new subject"""
        try:
            monhoc = Subject.objects.create(
                subjectId=id_monhoc,
                subjectName=tenmonhoc,
                description=mota
            )
            return {'success': True, 'monhoc': monhoc}
        except Exception as e:
            return {'success': False, 'errors': [f'Lỗi tạo môn học: {str(e)}']}

    @staticmethod
    def get_all_monhoc() -> List[Subject]:
        """Get all subjects"""
        return Subject.objects.all().order_by('subjectName')

    @staticmethod
    def count_chapters_by_subject(subjectId: str) -> int:
        """Trả về số chương của 1 môn học"""
        return Chapter.objects.filter(subject_id=subjectId).count()

    @staticmethod
    def count_lessons_by_subject(subjectId: str) -> int:
        """Trả về số bài học của 1 môn học"""
        return Lesson.objects.filter(chapter__subject_id=subjectId).count()

    @staticmethod
    def get_monhoc_by_id(monhoc_id: str) -> Optional[Subject]:
        """Get subject by ID"""
        try:
            return Subject.objects.get(subjectId=monhoc_id)
        except Subject.DoesNotExist:
            return None

    @staticmethod
    def update_monhoc(monhoc_id: str, tenmonhoc: str = None, mota: str = None) -> Dict[str, Any]:
        """Update subject information"""
        try:
            monhoc = Subject.objects.get(subjectId=monhoc_id)
            if tenmonhoc is not None:
                monhoc.subjectName = tenmonhoc
            if mota is not None:
                monhoc.description = mota
            monhoc.save()
            return {'success': True, 'monhoc': monhoc}
        except Subject.DoesNotExist:
            return {'success': False, 'errors': ['Môn học không tồn tại']}

    @staticmethod
    def delete_monhoc(monhoc_id: str) -> Dict[str, Any]:
        """Delete a subject"""
        try:
            monhoc = Subject.objects.get(subjectId=monhoc_id)
            monhoc.delete()
            return {'success': True, 'message': 'Xóa môn học thành công'}
        except Subject.DoesNotExist:
            return {'success': False, 'errors': ['Môn học không tồn tại']}

    # ============ CHAPTER OPERATIONS ============
    
    @staticmethod
    def create_chuong(id_chuong: str, tenchuong: str, monhoc_id: str) -> Dict[str, Any]:
        """Create a new chapter"""
        try:
            monhoc = Subject.objects.get(subjectId=monhoc_id)
            chuong = Chapter.objects.create(
                chapterId=id_chuong,
                chapterName=tenchuong,
                subject=monhoc
            )
            return {'success': True, 'chuong': chuong}
        except Subject.DoesNotExist:
            return {'success': False, 'errors': ['Môn học không tồn tại']}
        except Exception as e:
            return {'success': False, 'errors': [f'Lỗi tạo chương: {str(e)}']}

    @staticmethod
    def get_chuong_by_monhoc(monhoc_id: str) -> 'QuerySet[Chapter]': # Dùng QuerySet
        """Get all chapters for a subject, optimized with subject info."""
        return Chapter.objects.filter(subject_id=monhoc_id) \
                                .select_related('subject') \
                                .order_by('chapterId')
    
    @staticmethod
    def get_all_chuong_with_lesson_count() -> List[Dict[str, Any]]:
        """
        Lấy tất cả các chương với số lượng bài học của chúng.
        Trả về một danh sách dictionary có cấu trúc phẳng, sẵn sàng cho JSON.
        """
        # 1. Sử dụng annotate() để đếm 'lesson'
        # 2. Sử dụng values() để chỉ chọn các trường cần thiết từ DB
        query = Chapter.objects.annotate(
            lesson_count=Count('lesson')
        ).values(
            'chapterId',
            'chapterName',
            'subject__subjectId',    # Truy cập ID của môn học liên quan
            'subject__subjectName',  # Truy cập tên của môn học liên quan
            'lesson_count'           # Lấy giá trị đã đếm
        ).order_by('chapterId')
        
        # 3. Chuyển đổi key để khớp với định dạng API mong muốn
        # Đây là bước đồng nhất quan trọng
        result = [
            {
                'id': item['chapterId'],
                'name': item['chapterName'],
                'subjectID': item['subject__subjectId'],
                'subjectName': item['subject__subjectName'],
                'lessonCount': item['lesson_count']
            }
            for item in query
        ]
    
        return result

    @staticmethod
    def get_chuong_by_id(chuong_id: str) -> Optional[Chapter]:
        """Get chapter by ID"""
        try:
            return Chapter.objects.select_related('subject').get(chapterId=chuong_id)
        except Chapter.DoesNotExist:
            return None

    @staticmethod
    def update_chuong(chuong_id: str, tenchuong: str = None) -> Dict[str, Any]:
        """Update chapter information"""
        try:
            chuong = Chapter.objects.get(chapterId=chuong_id)
            if tenchuong is not None:
                chuong.chapterName = tenchuong
            chuong.save()
            return {'success': True, 'chuong': chuong}
        except Chapter.DoesNotExist:
            return {'success': False, 'errors': ['Chương không tồn tại']}

    @staticmethod
    def delete_chuong(chuong_id: str) -> Dict[str, Any]:
        """Delete a chapter"""
        try:
            chuong = Chapter.objects.get(chapterId=chuong_id)
            chuong.delete()
            return {'success': True, 'message': 'Xóa chương thành công'}
        except Chapter.DoesNotExist:
            return {'success': False, 'errors': ['Chương không tồn tại']}

    # ============ LESSON OPERATIONS ============
    @staticmethod
    def get_all_baihoc() -> List[Dict[str, Any]]:
        """
        Lấy tất cả lesson dưới dạng list của dict,
        đã đổi key sẵn sàng cho API.
        """
        query = Lesson.objects.values('lessonId', 'lessonName').order_by('lessonName')
        # Map lại key để FE dùng lessonId/lessonName
        result = [
            {
                "id": item['lessonId'],
                "name": item['lessonName']
            }
            for item in query
        ]
        return result
    
   # Giả định nằm trong class ContentService
    @staticmethod
    def get_all_lesson_count_skill() -> List[Dict[str, Any]]:
        """
        Lấy tất cả lesson với số kỹ năng của chúng.
        Trả về một danh sách dictionary có cấu trúc phẳng, sẵn sàng cho JSON.
        """
        # 1. Sử dụng annotate() để đếm 'skill' liên quan
        query = Lesson.objects.annotate(
            kynang_count_db=Count('skill')  # Đếm các 'skill' liên quan
        ).values(
            'lessonId',
            'lessonName',
            'chapter__chapterId',    # Truy cập ID của chương liên quan
            'chapter__chapterName',  # Truy cập tên của chương liên quan
            'kynang_count_db'        # Lấy giá trị đã đếm
        ).order_by('lessonId')

        result = [
            {
                'id': item['lessonId'],
                'name': item['lessonName'],
                'chapterId': item['chapter__chapterId'],
                'chapterName': item['chapter__chapterName'],
                'skillCount': item['kynang_count_db'] 
            }
            for item in query
        ]
        
        return result


    @staticmethod
    def create_baihoc(id_baihoc: str, tenbaihoc: str, chuong_id: str) -> Dict[str, Any]:
        """Create a new lesson"""
        try:
            chuong = Chapter.objects.get(chapterId=chuong_id)
            baihoc = Lesson.objects.create(
                lessonId=id_baihoc,
                lessonName=tenbaihoc,
                chapter=chuong
            )
            return {'success': True, 'baihoc': baihoc}
        except Chapter.DoesNotExist:
            return {'success': False, 'errors': ['Chương không tồn tại']}
        except Exception as e:
            return {'success': False, 'errors': [f'Lỗi tạo bài học: {str(e)}']}

    @staticmethod
    def get_baihoc_by_chuong(chuong_id: str) -> List[Lesson]:
        """Get all lessons for a chapter"""
        return Lesson.objects.filter(chapter_id=chuong_id).order_by('lessonId')

    @staticmethod
    def get_baihoc_by_id(baihoc_id: str) -> Optional[Lesson]:
        """Get lesson by ID"""
        try:
            return Lesson.objects.select_related('chapter').get(lessonId=baihoc_id)
        except Lesson.DoesNotExist:
            return None

    @staticmethod
    def update_baihoc(baihoc_id: str, tenbaihoc: str = None) -> Dict[str, Any]:
        """Update lesson information"""
        try:
            baihoc = Lesson.objects.get(lessonId=baihoc_id)
            if tenbaihoc is not None:
                baihoc.lessonName = tenbaihoc
            baihoc.save()
            return {'success': True, 'baihoc': baihoc}
        except Lesson.DoesNotExist:
            return {'success': False, 'errors': ['Bài học không tồn tại']}

    @staticmethod
    def delete_baihoc(baihoc_id: str) -> Dict[str, Any]:
        """Delete a lesson"""
        try:
            baihoc = Lesson.objects.get(lessonId=baihoc_id)
            baihoc.delete()
            return {'success': True, 'message': 'Xóa bài học thành công'}
        except Lesson.DoesNotExist:
            return {'success': False, 'errors': ['Bài học không tồn tại']}

    # ============ SKILL OPERATIONS ============

    @staticmethod
    def get_all_kynang() -> List[Dict[str, Any]]:
        """
        Lấy tất cả skill dưới dạng list của dict,
        đã đổi key sẵn sàng cho API.
        """
        query = Skill.objects.values('skillId', 'skillName').order_by('skillName')
        # Map lại key để FE dùng skillId/skillName
        result = [
            {
                "id": item['skillId'],
                "name": item['skillName']
            }
            for item in query
        ]
        return result
    
    @staticmethod
    def create_kynang(tenkynang: str, baihoc_id: str) -> Dict[str, Any]:
        """Create a new skill"""
        try:
            baihoc = Lesson.objects.get(lessonId=baihoc_id)
            kynang = Skill.objects.create(
                skillName=tenkynang,
                lesson=baihoc
            )
            return {'success': True, 'kynang': kynang}
        except Lesson.DoesNotExist:
            return {'success': False, 'errors': ['Bài học không tồn tại']}
        except Exception as e:
            return {'success': False, 'errors': [f'Lỗi tạo kỹ năng: {str(e)}']}

    @staticmethod
    def get_kynang_by_baihoc(baihoc_id: str) -> List[Skill]:
        """Get all skills for a lesson"""
        return Skill.objects.filter(lesson_id=baihoc_id).order_by('skillId')

    @staticmethod
    def get_kynang_by_id(kynang_id: int) -> Optional[Skill]:
        """Get skill by ID"""
        try:
            return Skill.objects.select_related('lesson').get(skillId=kynang_id)
        except Skill.DoesNotExist:
            return None

    @staticmethod
    def update_kynang(kynang_id: int, tenkynang: str = None) -> Dict[str, Any]:
        """Update skill information"""
        try:
            kynang = Skill.objects.get(skillId=kynang_id)
            if tenkynang is not None:
                kynang.skillName = tenkynang
            kynang.save()
            return {'success': True, 'kynang': kynang}
        except Skill.DoesNotExist:
            return {'success': False, 'errors': ['Kỹ năng không tồn tại']}

    @staticmethod
    def delete_kynang(kynang_id: int) -> Dict[str, Any]:
        """Delete a skill"""
        try:
            kynang = Skill.objects.get(skillId=kynang_id)
            kynang.delete()
            return {'success': True, 'message': 'Xóa kỹ năng thành công'}
        except Skill.DoesNotExist:
            return {'success': False, 'errors': ['Kỹ năng không tồn tại']}

    # ============ HIERARCHY OPERATIONS ============
    
    @staticmethod
    def get_content_hierarchy(monhoc_id: str) -> Dict[str, Any]:
        """Get complete hierarchy: Subject -> Chapters -> Lessons -> Skills"""
        try:
            monhoc = Subject.objects.get(subjectId=monhoc_id)
            chuongs = Chapter.objects.filter(subject=monhoc).prefetch_related(
                'lesson_set__skill_set'
            )
            
            hierarchy = {
                'monhoc': {
                    'id': monhoc.subjectId,
                    'ten': monhoc.subjectName,
                    'mota': monhoc.description
                },
                'chuongs': []
            }
            
            for chuong in chuongs:
                chuong_data = {
                    'id': chuong.chapterId,
                    'ten': chuong.chapterName,
                    'baihocs': []
                }
                
                for baihoc in chuong.lesson_set.all():
                    baihoc_data = {
                        'id': baihoc.lessonId,
                        'ten': baihoc.lessonName,
                        'kynangs': []
                    }
                    
                    for kynang in baihoc.skill_set.all():
                        baihoc_data['kynangs'].append({
                            'id': kynang.skillId,
                            'ten': kynang.skillName
                        })
                    
                    chuong_data['baihocs'].append(baihoc_data)
                
                hierarchy['chuongs'].append(chuong_data)
            
            return hierarchy
            
        except Subject.DoesNotExist:
            return {}
