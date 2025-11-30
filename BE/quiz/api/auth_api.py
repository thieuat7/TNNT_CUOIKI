from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from ..services import UserService
from ..utils import JWTHelper, Validators, PasswordHelper
from functools import wraps


def json_response(data, status=200):
    """Helper function for JSON responses"""
    return JsonResponse(data, status=status, safe=False)


def require_auth(func):
    """Decorator to require authentication"""
    @wraps(func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        
        if not auth_header.startswith('Bearer '):
            return json_response({
                'success': False,
                'errors': ['Token không hợp lệ']
            }, status=401)
        
        token = auth_header.split(' ')[1]
        user_data = JWTHelper.get_user_from_token(token)
        
        if not user_data:
            return json_response({
                'success': False,
                'errors': ['Token hết hạn hoặc không hợp lệ']
            }, status=401)
        
        request.user_data = user_data
        return func(request, *args, **kwargs)
    
    return wrapper


@csrf_exempt
@require_http_methods(["POST"])
def register(request):
    """Register a new user"""
    try:
        data = json.loads(request.body)
        
        validation = Validators.validate_required_fields(data, ['email', 'password'])
        if not validation['valid']:
            return json_response({'success': False, 'errors': validation['errors']}, status=400)
        
        email = data.get('email')
        password = data.get('password')
        fullName = data.get('fullName')
        role = data.get('role', 'Student')
        
        result = UserService.register_user(email, password, fullName, role)
        
        if result['success']:
            user = result['user']
            tokens = JWTHelper.generate_tokens(user.userId, user.email, user.role)
            
            return json_response({
                'success': True,
                'message': 'Đăng ký thành công',
                'user': {
                    'id': user.userId,
                    'email': user.email,
                    'fullName': user.fullName,
                    'role': user.role
                },
                'tokens': tokens
            }, status=201)
        else:
            return json_response(result, status=400)
    except json.JSONDecodeError:
        return json_response({'success': False, 'errors': ['Dữ liệu JSON không hợp lệ']}, status=400)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def login(request):
    """Login user"""
    try:
        data = json.loads(request.body)
        
        validation = Validators.validate_required_fields(data, ['email', 'password'])
        if not validation['valid']:
            return json_response({'success': False, 'errors': validation['errors']}, status=400)
        
        user = UserService.authenticate_user(data.get('email'), data.get('password'))
        
        if user:
            tokens = JWTHelper.generate_tokens(user.userId, user.email, user.role)
            
            return json_response({
                'success': True,
                'message': 'Đăng nhập thành công',
                'user': {
                    'id': user.userId,
                    'email': user.email,
                    'fullName': user.fullName,
                    'role': user.role
                },
                'tokens': tokens
            })
        else:
            return json_response({'success': False, 'errors': ['Email hoặc mật khẩu không đúng']}, status=401)
    except json.JSONDecodeError:
        return json_response({'success': False, 'errors': ['Dữ liệu JSON không hợp lệ']}, status=400)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def refresh_token(request):
    """
    Refresh access token
    POST /api/auth/refresh
    Body: {
        "refresh_token": "..."
    }
    """
    try:
        data = json.loads(request.body)
        refresh_token = data.get('refresh_token')
        
        if not refresh_token:
            return json_response({
                'success': False,
                'errors': ['Refresh token là bắt buộc']
            }, status=400)
        
        payload = JWTHelper.verify_refresh_token(refresh_token)
        
        if payload:
            user = UserService.get_user_by_id(payload['user_id'])
            
            if user:
                access_token = JWTHelper.generate_access_token(
                    user.userId,
                    user.email,
                    user.role,
                )
                
                return json_response({
                    'success': True,
                    'access_token': access_token,
                    'token_type': 'Bearer'
                })
        
        return json_response({
            'success': False,
            'errors': ['Refresh token không hợp lệ hoặc đã hết hạn']
        }, status=401)
        
    except json.JSONDecodeError:
        return json_response({
            'success': False,
            'errors': ['Dữ liệu JSON không hợp lệ']
        }, status=400)
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def change_password(request):
    """
    Change user password
    POST /api/auth/change-password
    Body: {
        "old_password": "OldPassword123",
        "new_password": "NewPassword123"
    }
    """
    try:
        data = json.loads(request.body)
        user_id = request.user_data['user_id']
        
        validation = Validators.validate_required_fields(data, ['old_password', 'new_password'])
        if not validation['valid']:
            return json_response({
                'success': False,
                'errors': validation['errors']
            }, status=400)
        
        result = UserService.change_password(
            user_id,
            data['old_password'],
            data['new_password']
        )
        
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except json.JSONDecodeError:
        return json_response({
            'success': False,
            'errors': ['Dữ liệu JSON không hợp lệ']
        }, status=400)
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_current_user(request):
    """Get current user info"""
    try:
        user_id = request.user_data['user_id']
        user = UserService.get_user_by_id(user_id)
        
        if user:
            return json_response({
                'success': True,
                'user': {
                    'id': user.userId,
                    'email': user.email,
                    'fullName': user.fullName,
                    'role': user.role,
                    'createdAt': user.dateCreated.isoformat()
                }
            })
        else:
            return json_response({'success': False, 'errors': ['Người dùng không tồn tại']}, status=404)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)
