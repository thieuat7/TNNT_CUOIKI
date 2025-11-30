from django.contrib.auth.hashers import make_password, check_password
from django.core.exceptions import ValidationError
from django.db import IntegrityError
from django.core.validators import validate_email
from ..models import User
from typing import Optional, Dict, Any
import re
from django.db.models import Count, Avg, Max
from ..models import Result
from django.db.models import Count, Avg, Max, Q


class UserService:
    """
    Service class for handling user-related operations
    """

    @staticmethod
    def validate_email_format(email: str) -> bool:
        """
        Validate email format
        """
        try:
            validate_email(email)
            return True
        except ValidationError:
            return False

    @staticmethod
    def validate_password_strength(password: str) -> Dict[str, Any]:
        """
        Validate password strength
        Returns dict with 'valid' boolean and 'errors' list
        """
        errors = []
        
        if len(password) < 8:
            errors.append("Mật khẩu phải có ít nhất 8 ký tự")
        
        if not re.search(r'[A-Z]', password):
            errors.append("Mật khẩu phải có ít nhất 1 chữ hoa")
        
        if not re.search(r'[a-z]', password):
            errors.append("Mật khẩu phải có ít nhất 1 chữ thường")
        
        if not re.search(r'[0-9]', password):
            errors.append("Mật khẩu phải có ít nhất 1 chữ số")
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def register_user(email: str, password: str, fullName: str = None, 
                     role: str = 'Student') -> Dict[str, Any]:
        """
        Register a new user
        Returns dict with 'success' boolean, 'user' object or 'errors' list
        """
        # Validate email
        if not UserService.validate_email_format(email):
            return {'success': False, 'errors': ['Email không hợp lệ']}
        
        # Validate password
        password_validation = UserService.validate_password_strength(password)
        if not password_validation['valid']:
            return {'success': False, 'errors': password_validation['errors']}
        
        # Check if email already exists
        if User.objects.filter(email=email).exists():
            return {'success': False, 'errors': ['Email đã được sử dụng']}
        
        try:
            # Hash password and create user
            hashed_password = make_password(password)
            user = User.objects.create(
                email=email,
                password=hashed_password,
                fullName=fullName,
                role=role
            )
            
            return {'success': True, 'user': user}
        except IntegrityError as e:
            return {'success': False, 'errors': [f'Lỗi tạo tài khoản: {str(e)}']}

    @staticmethod
    def authenticate_user(email: str, password: str) -> Optional[User]:
        """
        Authenticate user with email and password
        Returns user object if successful, None otherwise
        """
        try:
            user = User.objects.get(email=email)

            if check_password(password, user.password):
                return user
            return None
        except User.DoesNotExist:
            return None

    @staticmethod
    def get_user_by_id(user_id: int) -> Optional[User]:
        """
        Get user by ID
        """
        try:
            return User.objects.get(userId=user_id)
        except User.DoesNotExist:
            return None

    @staticmethod
    def get_user_by_email(email: str) -> Optional[User]:
        """
        Get user by email
        """
        try:
            return User.objects.get(email=email)
        except User.DoesNotExist:
            return None

    @staticmethod
    def update_user_info(user_id: int, **kwargs) -> Dict[str, Any]:
        """
        Update user information
        Allowed fields: hoten, email (if not duplicate)
        """
        try:
            user = User.objects.get(userId=user_id)
            
            # Update allowed fields
            if 'fullName' in kwargs:
                user.fullName = kwargs['fullName']
            
            if 'email' in kwargs:
                new_email = kwargs['email']
                if new_email != user.email:
                    # Check if new email is valid
                    if not UserService.validate_email_format(new_email):
                        return {'success': False, 'errors': ['Email không hợp lệ']}
                    # Check if email already exists
                    if User.objects.filter(email=new_email).exists():
                        return {'success': False, 'errors': ['Email đã được sử dụng']}
                    user.email = new_email
            
            user.save()
            return {'success': True, 'user': user}
            
        except User.DoesNotExist:
            return {'success': False, 'errors': ['Người dùng không tồn tại']}
        except IntegrityError as e:
            return {'success': False, 'errors': [f'Lỗi cập nhật: {str(e)}']}

    @staticmethod
    def change_password(user_id: int, old_password: str, new_password: str) -> Dict[str, Any]:
        """
        Change user password
        """
        try:
            user = User.objects.get(userId=user_id)
            
            # Verify old password
            if not check_password(old_password, user.password):
                return {'success': False, 'errors': ['Mật khẩu cũ không đúng']}
            
            # Validate new password
            password_validation = UserService.validate_password_strength(new_password)
            if not password_validation['valid']:
                return {'success': False, 'errors': password_validation['errors']}
            
            # Update password
            user.password = make_password(new_password)
            user.save()
            
            return {'success': True, 'message': 'Đổi mật khẩu thành công'}
            
        except User.DoesNotExist:
            return {'success': False, 'errors': ['Người dùng không tồn tại']}

    @staticmethod
    def reset_password(email: str, new_password: str) -> Dict[str, Any]:
        """
        Reset password (for admin or forgot password flow)
        """
        try:
            user = User.objects.get(email=email)
            
            # Validate new password
            password_validation = UserService.validate_password_strength(new_password)
            if not password_validation['valid']:
                return {'success': False, 'errors': password_validation['errors']}
            
            # Update password
            user.password = make_password(new_password)
            user.save()
            
            return {'success': True, 'message': 'Đặt lại mật khẩu thành công'}
            
        except User.DoesNotExist:
            return {'success': False, 'errors': ['Email không tồn tại']}

    @staticmethod
    def get_all_users(role: str = None) -> list:
        """
        Get all users, optionally filtered by role
        """
        if role:
            return User.objects.filter(role=role).order_by('-dateCreated')
        return User.objects.all().order_by('-dateCreated')

    @staticmethod
    def delete_user(user_id: int) -> Dict[str, Any]:
        """
        Delete a user (soft delete by deactivating could be implemented)
        """
        try:
            user = User.objects.get(userId=user_id)
            user.delete()
            return {'success': True, 'message': 'Xóa người dùng thành công'}
        except User.DoesNotExist:
            return {'success': False, 'errors': ['Người dùng không tồn tại']}

    @staticmethod
    def is_admin(user_id: int) -> bool:
        """
        Check if user is admin
        """
        try:
            user = User.objects.get(userId=user_id)
            return user.role == 'Admin'
        except User.DoesNotExist:
            return False

    @staticmethod
    def get_user_stats(user_id: int) -> Dict[str, Any]:
        """
        Get user statistics (number of exams taken, average score, etc.)
        """
        try:
            user = User.objects.get(userId=user_id)
            results = user.result_set.all()
            
            total_exams = results.count()
            if total_exams == 0:
                return {
                    'total_exams': 0,
                    'average_score': 0,
                    'highest_score': 0,
                    'lowest_score': 0
                }
            
            scores = [r.score for r in results if r.score is not None]
            
            return {
                'total_exams': total_exams,
                'average_score': sum(scores) / len(scores) if scores else 0,
                'highest_score': max(scores) if scores else 0,
                'lowest_score': min(scores) if scores else 0
            }
            
        except User.DoesNotExist:
            return {
                'total_exams': 0,
                'average_score': 0,
                'highest_score': 0,
                'lowest_score': 0
            }

    @staticmethod
    def get_all_students_with_stats() -> list:
        """
        Get all students with their exam statistics (OPTIMIZED version using aggregation)
        This version is much faster for large datasets
        """
        
        
        # Get all students with aggregated statistics in ONE query
        students = User.objects.filter(
            Q(role='Student') | Q(role='HocSinh')
        ).annotate(
            total_attempts=Count('result'),
            average_score=Avg('result__score'),
            highest_score=Max('result__score')
        ).order_by('-dateCreated')
        
        students_data = []
        
        for student in students:
            students_data.append({
                'id': student.userId,
                'email': student.email,
                'fullName': student.fullName,
                'role': student.role,
                'dateCreated': student.dateCreated.isoformat(),
                'statistics': {
                    'totalAttempts': student.total_attempts or 0,
                    'averageScore': round(student.average_score, 2) if student.average_score else 0,
                    'highestScore': student.highest_score or 0
                }
            })
        
        return students_data
