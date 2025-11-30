import re
from typing import Dict, Any, List
from django.core.validators import validate_email as django_validate_email
from django.core.exceptions import ValidationError
# Bỏ import models vì Validators chỉ nên kiểm tra định dạng,
# Service sẽ kiểm tra sự tồn tại của ID
# from .models import Chapter, Lesson, Skill 


class Validators:
    """
    Custom validators for quiz application
    """

    @staticmethod
    def validate_email(email: str) -> Dict[str, Any]:
        """
        Validate email format
        """
        try:
            django_validate_email(email)
            return {
                'valid': True,
                'errors': []
            }
        except ValidationError:
            return {
                'valid': False,
                'errors': ['Email không hợp lệ']
            }

    @staticmethod
    def validate_password(password: str, min_length: int = 8) -> Dict[str, Any]:
        """
        Validate password strength
        """
        errors = []
        
        if len(password) < min_length:
            errors.append(f'Mật khẩu phải có ít nhất {min_length} ký tự')
        
        if not re.search(r'[A-Z]', password):
            errors.append('Mật khẩu phải có ít nhất 1 chữ hoa')
        
        if not re.search(r'[a-z]', password):
            errors.append('Mật khẩu phải có ít nhất 1 chữ thường')
        
        if not re.search(r'[0-9]', password):
            errors.append('Mật khẩu phải có ít nhất 1 chữ số')
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def validate_phone(phone: str) -> Dict[str, Any]:
        """
        Validate Vietnamese phone number
        """
        pattern = r'^0[0-9]{9}$'
        
        if re.match(pattern, phone):
            return {
                'valid': True,
                'errors': []
            }
        else:
            return {
                'valid': False,
                'errors': ['Số điện thoại không hợp lệ (phải có 10 chữ số và bắt đầu bằng 0)']
            }

    @staticmethod
    def validate_required_fields(data: Dict[str, Any], required_fields: List[str]) -> Dict[str, Any]:
        """
        Validate that required fields are present and not empty
        """
        errors = []
        
        for field in required_fields:
            if field not in data:
                errors.append(f'Trường "{field}" là bắt buộc')
            elif data[field] is None or (isinstance(data[field], str) and data[field].strip() == ''):
                errors.append(f'Trường "{field}" không được để trống')
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def validate_choice(value: str, choices: List[str], field_name: str = 'Giá trị') -> Dict[str, Any]:
        """
        Validate that value is in allowed choices
        """
        if value in choices:
            return {
                'valid': True,
                'errors': []
            }
        else:
            return {
                'valid': False,
                'errors': [f'{field_name} phải là một trong: {", ".join(choices)}']
            }

    @staticmethod
    def validate_number_range(value: float, min_value: float = None, max_value: float = None, field_name: str = 'Giá trị') -> Dict[str, Any]:
        """
        Validate that number is within range
        """
        errors = []
        
        if min_value is not None and value < min_value:
            errors.append(f'{field_name} phải lớn hơn hoặc bằng {min_value}')
        
        if max_value is not None and value > max_value:
            errors.append(f'{field_name} phải nhỏ hơn hoặc bằng {max_value}')
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def validate_score(score: float) -> Dict[str, Any]:
        return Validators.validate_number_range(score, 0, 10, 'Điểm')

    @staticmethod
    def validate_time(time_minutes: int) -> Dict[str, Any]:
        if time_minutes > 0:
            return {
                'valid': True,
                'errors': []
            }
        else:
            return {
                'valid': False,
                'errors': ['Thời gian phải lớn hơn 0']
            }

    # =================================================================
    # ======== HÀM ĐÃ ĐƯỢC CẬP NHẬT ========
    # =================================================================
    @staticmethod
    def validate_exam_structure(cau_truc: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate exam structure format (NEW "rules" based structure)
        """
        errors = []
        
        # 1. Cấu trúc tổng thể phải là một object
        if not isinstance(cau_truc, dict):
            return {
                'valid': False,
                'errors': ['Cấu trúc đề thi (cau_truc) phải là một object (dictionary)']
            }
        
        # 2. Phải chứa key "rules"
        if 'rules' not in cau_truc:
            return {
                'valid': False,
                'errors': ['Cấu trúc đề thi phải chứa một key "rules"']
            }
            
        rules = cau_truc['rules']
        
        # 3. "rules" phải là một danh sách (list)
        if not isinstance(rules, list):
            return {
                'valid': False,
                'errors': ['Giá trị của "rules" phải là một danh sách (array)']
            }
            
        # 4. Danh sách "rules" không được rỗng
        if not rules:
            return {
                'valid': False,
                'errors': ['Danh sách "rules" không được để trống, phải có ít nhất 1 quy tắc']
            }
            
        # Định nghĩa các giá trị hợp lệ
        VALID_TYPES = ['chapter', 'lesson', 'skill']
        VALID_DIFFICULTIES = ['De', 'TrungBinh', 'Kho']
        VALID_KNOWLEDGE_TYPES = ['KhaiNiem', 'DinhLy', 'TinhChat', 'DangBaiTap']

        # 5. Lặp qua và kiểm tra từng quy tắc (rule)
        for i, rule in enumerate(rules):
            rule_name = f"Quy tắc #{i+1}"
            
            if not isinstance(rule, dict):
                errors.append(f'{rule_name} phải là một object')
                continue # Bỏ qua quy tắc này và kiểm tra quy tắc tiếp theo

            # 5a. Kiểm tra các trường bắt buộc trong 1 quy tắc
            required_fields_in_rule = ['type', 'id', 'count']
            for field in required_fields_in_rule:
                if field not in rule:
                    errors.append(f'{rule_name} thiếu trường bắt buộc "{field}"')
            
            # Nếu thiếu trường, không cần kiểm tra sâu hơn, chuyển sang quy tắc tiếp theo
            if any(field not in rule for field in required_fields_in_rule):
                continue
                
            # 5b. Kiểm tra giá trị 'type'
            rule_type = rule.get('type')
            if rule_type not in VALID_TYPES:
                errors.append(f'{rule_name} có "type" không hợp lệ: "{rule_type}". Phải là một trong: {", ".join(VALID_TYPES)}')
                
            # 5c. Kiểm tra 'id' (chỉ kiểm tra có giá trị, không kiểm tra DB)
            rule_id = rule.get('id')
            if not rule_id: # Kiểm tra None, 0, chuỗi rỗng
                errors.append(f'{rule_name} có "id" không được để trống')
                
            # 5d. Kiểm tra 'count'
            rule_count = rule.get('count')
            if not isinstance(rule_count, int) or rule_count <= 0:
                errors.append(f'{rule_name} có "count" không hợp lệ. Phải là một số nguyên lớn hơn 0.')

            # 5e. Kiểm tra 'filters' (tùy chọn)
            if 'filters' in rule:
                filters = rule['filters']
                if not isinstance(filters, dict):
                    errors.append(f'{rule_name} có "filters" phải là một object')
                else:
                    # Kiểm tra các key bên trong filter
                    if 'difficulty' in filters:
                        difficulty = filters['difficulty']
                        if difficulty not in VALID_DIFFICULTIES:
                            errors.append(f'{rule_name} có "difficulty" trong filter không hợp lệ: "{difficulty}"')
                    
                    if 'knowledgeType' in filters:
                        k_type = filters['knowledgeType']
                        if k_type not in VALID_KNOWLEDGE_TYPES:
                             errors.append(f'{rule_name} có "knowledgeType" trong filter không hợp lệ: "{k_type}"')

        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def validate_answers(answers: Dict[int, int]) -> Dict[str, Any]:
        """
        Validate exam answers format
        """
        if not isinstance(answers, dict):
            return {
                'valid': False,
                'errors': ['Câu trả lời phải là một object']
            }
        
        errors = []
        for cauhoi_id_str, luachon_id in answers.items():
            # ID của câu hỏi trong JSON key phải là string, 
            # nhưng chúng ta cần đảm bảo nó là số
            try:
                int(cauhoi_id_str)
            except (ValueError, TypeError):
                errors.append(f'ID câu hỏi "{cauhoi_id_str}" phải là một số nguyên')
            
            # ID lựa chọn có thể là NULL (nếu bỏ qua) hoặc số
            if luachon_id is not None and not isinstance(luachon_id, int):
                errors.append(f'ID lựa chọn "{luachon_id}" cho câu hỏi {cauhoi_id_str} phải là số nguyên hoặc null')
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def validate_choices(choices: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Validate question choices based on business rules.
        """
        errors = []
        
        # --- THAY ĐỔI: Chuyển lỗi sang tiếng Anh ---
        # Kiểm tra xem 'choices' có phải là một list không
        if not isinstance(choices, list):
            return {
                'valid': False,
                'errors': ['Choices must be a list']
            }
        
        # --- THAY ĐỔI: Chuyển lỗi sang tiếng Anh ---
        # Kiểm tra số lượng lựa chọn
        if len(choices) < 2:
            errors.append('There must be at least 2 choices')
        
        if len(choices) > 6:
            errors.append('There cannot be more than 6 choices')
        
        correct_count = 0
        
        for idx, choice in enumerate(choices):
            # Kiểm tra xem mỗi 'choice' có phải là một dictionary không
            if not isinstance(choice, dict):
                # --- THAY ĐỔI: Chuyển lỗi sang tiếng Anh ---
                errors.append(f'Choice #{idx + 1} must be an object (dictionary)')
                continue # Bỏ qua item này nếu nó không phải là dict
                
            # --- CẢI TIẾN LOGIC ---
            # 1. Dùng .get('content') để lấy giá trị, trả về None nếu key không tồn tại.
            # 2. Kiểm tra 'if not content' (cho None hoặc chuỗi rỗng "")
            # 3. Kiểm tra 'if not content.strip()' (cho chuỗi chỉ chứa khoảng trắng " ")
            content = choice.get('content')
            if not content or not content.strip():
                # --- THAY ĐỔI: Tên trường 'content' và tiếng Anh ---
                errors.append(f'Choice #{idx + 1} "content" field is missing or empty')
            
            # --- THAY ĐỔI: Tên trường 'is_correct' ---
            # Dùng .get() với giá trị mặc định False
            if choice.get('is_correct', False):
                correct_count += 1
                
        # --- THAY ĐỔI: Chuyển lỗi sang tiếng Anh ---
        if correct_count != 1:
            errors.append('There must be exactly one correct answer')
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def sanitize_string(value: str) -> str:
        """
        Sanitize string input (remove extra spaces, trim)
        """
        if not isinstance(value, str):
            return value
        
        value = value.strip()
        value = re.sub(r'\s+', ' ', value)
        
        return value

    @staticmethod
    def validate_id_format(id_value: str, pattern: str = None) -> Dict[str, Any]:
        """
        Validate ID format (for monhoc_id, chuong_id, etc.)
        """
        if not id_value or id_value.strip() == '':
            return {
                'valid': False,
                'errors': ['ID không được để trống']
            }
        
        if pattern:
            if not re.match(pattern, id_value):
                return {
                    'valid': False,
                    'errors': [f'ID không đúng định dạng yêu cầu']
                }
        
        return {
            'valid': True,
            'errors': []
        }