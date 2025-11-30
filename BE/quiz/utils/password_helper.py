from django.contrib.auth.hashers import make_password, check_password
import secrets
import string
from typing import Dict, Any


class PasswordHelper:
    """
    Helper class for password operations
    """

    @staticmethod
    def hash_password(password: str) -> str:
        """
        Hash a password using Django's password hashing
        """
        return make_password(password)

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """
        Verify a password against its hash
        """
        return check_password(plain_password, hashed_password)

    @staticmethod
    def generate_random_password(length: int = 12) -> str:
        """
        Generate a random secure password
        """
        # Ensure password has at least one of each required character type
        uppercase = secrets.choice(string.ascii_uppercase)
        lowercase = secrets.choice(string.ascii_lowercase)
        digit = secrets.choice(string.digits)
        special = secrets.choice('!@#$%^&*')
        
        # Fill the rest with random characters
        remaining_length = length - 4
        all_characters = string.ascii_letters + string.digits + '!@#$%^&*'
        remaining = ''.join(secrets.choice(all_characters) for _ in range(remaining_length))
        
        # Combine and shuffle
        password_list = list(uppercase + lowercase + digit + special + remaining)
        secrets.SystemRandom().shuffle(password_list)
        
        return ''.join(password_list)

    @staticmethod
    def generate_temp_password() -> str:
        """
        Generate a temporary password (8 characters)
        """
        return PasswordHelper.generate_random_password(8)

    @staticmethod
    def check_password_strength(password: str) -> Dict[str, Any]:
        """
        Check password strength and return score
        Returns: {
            'score': int (0-5),
            'strength': str ('Rất yếu', 'Yếu', 'Trung bình', 'Mạnh', 'Rất mạnh'),
            'feedback': list
        }
        """
        score = 0
        feedback = []
        
        # Length check
        if len(password) >= 8:
            score += 1
        else:
            feedback.append('Mật khẩu nên có ít nhất 8 ký tự')
        
        if len(password) >= 12:
            score += 1
        
        # Character variety checks
        if any(c.isupper() for c in password):
            score += 1
        else:
            feedback.append('Nên có chữ hoa')
        
        if any(c.islower() for c in password):
            score += 1
        else:
            feedback.append('Nên có chữ thường')
        
        if any(c.isdigit() for c in password):
            score += 1
        else:
            feedback.append('Nên có chữ số')
        
        # Special characters (bonus)
        if any(c in '!@#$%^&*()_+-=[]{}|;:,.<>?' for c in password):
            score += 1
            
        # Determine strength level
        if score <= 1:
            strength = 'Rất yếu'
        elif score == 2:
            strength = 'Yếu'
        elif score == 3:
            strength = 'Trung bình'
        elif score == 4:
            strength = 'Mạnh'
        else:
            strength = 'Rất mạnh'
        
        return {
            'score': score,
            'strength': strength,
            'feedback': feedback
        }

    @staticmethod
    def validate_password_complexity(password: str, username: str = None, email: str = None) -> Dict[str, Any]:
        """
        Validate password doesn't contain common patterns or user info
        """
        errors = []
        
        # Common weak passwords
        common_passwords = [
            'password', '12345678', 'qwerty', 'abc123', 
            'password123', 'admin', 'letmein', 'welcome'
        ]
        
        if password.lower() in common_passwords:
            errors.append('Mật khẩu quá phổ biến, vui lòng chọn mật khẩu khác')
        
        # Check if password contains username
        if username and len(username) >= 3 and username.lower() in password.lower():
            errors.append('Mật khẩu không nên chứa tên người dùng')
        
        # Check if password contains email prefix
        if email and '@' in email:
            email_prefix = email.split('@')[0]
            if len(email_prefix) >= 3 and email_prefix.lower() in password.lower():
                errors.append('Mật khẩu không nên chứa phần email')
        
        # Check for sequential characters
        sequential_patterns = [
            '12345', '23456', '34567', '45678', '56789',
            'abcde', 'bcdef', 'cdefg', 'defgh', 'efghi'
        ]
        
        for pattern in sequential_patterns:
            if pattern in password.lower():
                errors.append('Mật khẩu không nên chứa chuỗi ký tự tuần tự')
                break
        
        # Check for repeated characters
        if len(password) > 0:
            prev_char = password[0]
            repeat_count = 1
            for char in password[1:]:
                if char == prev_char:
                    repeat_count += 1
                    if repeat_count >= 3:
                        errors.append('Mật khẩu không nên có ký tự lặp lại quá 2 lần liên tiếp')
                        break
                else:
                    repeat_count = 1
                    prev_char = char
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }

    @staticmethod
    def hash_multiple_passwords(passwords: list) -> list:
        """
        Hash multiple passwords at once
        """
        return [PasswordHelper.hash_password(pwd) for pwd in passwords]

    @staticmethod
    def compare_passwords(password1: str, password2: str) -> bool:
        """
        Compare two plain passwords
        """
        return password1 == password2

    @staticmethod
    def create_password_reset_token() -> str:
        """
        Generate a secure token for password reset
        """
        return secrets.token_urlsafe(32)

    @staticmethod
    def generate_pin(length: int = 6) -> str:
        """
        Generate a numeric PIN
        """
        return ''.join(secrets.choice(string.digits) for _ in range(length))
