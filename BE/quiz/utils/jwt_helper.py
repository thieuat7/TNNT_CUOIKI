import jwt
from datetime import datetime, timedelta
from django.conf import settings
from typing import Dict, Any, Optional


class JWTHelper:
    """
    Helper class for JWT token operations
    """
    
    # Default secret key (should be in settings.py)
    SECRET_KEY = getattr(settings, 'JWT_SECRET_KEY', settings.SECRET_KEY)
    ALGORITHM = getattr(settings, 'JWT_ALGORITHM', 'HS256')
    ACCESS_TOKEN_EXPIRE_MINUTES = getattr(settings, 'JWT_ACCESS_TOKEN_EXPIRE_MINUTES', 120)
    REFRESH_TOKEN_EXPIRE_DAYS = getattr(settings, 'JWT_REFRESH_TOKEN_EXPIRE_DAYS', 7)

    @staticmethod
    def generate_access_token(user_id: int, email: str, role: str) -> str:
        """
        Generate JWT access token
        """
        payload = {
            'user_id': user_id,
            'email': email,
            'role': role,
            'type': 'access',
            'exp': datetime.utcnow() + timedelta(minutes=JWTHelper.ACCESS_TOKEN_EXPIRE_MINUTES),
            'iat': datetime.utcnow()
        }
        
        token = jwt.encode(payload, JWTHelper.SECRET_KEY, algorithm=JWTHelper.ALGORITHM)
        return token

    @staticmethod
    def generate_refresh_token(user_id: int, email: str) -> str:
        """
        Generate JWT refresh token
        """
        payload = {
            'user_id': user_id,
            'email': email,
            'type': 'refresh',
            'exp': datetime.utcnow() + timedelta(days=JWTHelper.REFRESH_TOKEN_EXPIRE_DAYS),
            'iat': datetime.utcnow()
        }
        
        token = jwt.encode(payload, JWTHelper.SECRET_KEY, algorithm=JWTHelper.ALGORITHM)
        return token

    @staticmethod
    def generate_tokens(user_id: int, email: str, role: str) -> Dict[str, str]:
        """
        Generate both access and refresh tokens
        """
        return {
            'access_token': JWTHelper.generate_access_token(user_id, email, role),
            'refresh_token': JWTHelper.generate_refresh_token(user_id, email),
            'token_type': 'Bearer'
        }

    @staticmethod
    def decode_token(token: str) -> Optional[Dict[str, Any]]:
        """
        Decode and validate JWT token
        Returns payload if valid, None otherwise
        """
        try:
            payload = jwt.decode(
                token,
                JWTHelper.SECRET_KEY,
                algorithms=[JWTHelper.ALGORITHM]
            )
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None

    @staticmethod
    def verify_access_token(token: str) -> Optional[Dict[str, Any]]:
        """
        Verify access token and return payload
        """
        payload = JWTHelper.decode_token(token)
        
        if payload and payload.get('type') == 'access':
            return payload
        
        return None

    @staticmethod
    def verify_refresh_token(token: str) -> Optional[Dict[str, Any]]:
        """
        Verify refresh token and return payload
        """
        payload = JWTHelper.decode_token(token)
        
        if payload and payload.get('type') == 'refresh':
            return payload
        
        return None

    @staticmethod
    def refresh_access_token(refresh_token: str, role: str) -> Optional[str]:
        """
        Generate new access token from refresh token
        """
        payload = JWTHelper.verify_refresh_token(refresh_token)
        
        if payload:
            return JWTHelper.generate_access_token(
                user_id=payload['user_id'],
                email=payload['email'],
                role=role
            )
        
        return None

    @staticmethod
    def get_user_from_token(token: str) -> Optional[Dict[str, Any]]:
        """
        Extract user information from token
        """
        payload = JWTHelper.verify_access_token(token)
        
        if payload:
            return {
                'user_id': payload.get('user_id'),
                'email': payload.get('email'),
                'role': payload.get('role')
            }
        
        return None

    @staticmethod
    def is_token_expired(token: str) -> bool:
        """
        Check if token is expired
        """
        try:
            jwt.decode(
                token,
                JWTHelper.SECRET_KEY,
                algorithms=[JWTHelper.ALGORITHM]
            )
            return False
        except jwt.ExpiredSignatureError:
            return True
        except jwt.InvalidTokenError:
            return True

    @staticmethod
    def get_token_expiry(token: str) -> Optional[datetime]:
        """
        Get token expiration datetime
        """
        payload = JWTHelper.decode_token(token)
        
        if payload and 'exp' in payload:
            return datetime.fromtimestamp(payload['exp'])
        
        return None
