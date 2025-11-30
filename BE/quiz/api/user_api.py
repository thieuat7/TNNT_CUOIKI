from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from ..services import UserService
from .auth_api import require_auth, json_response


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_user_profile(request, user_id):
    """Get user profile"""
    try:
        user = UserService.get_user_by_id(user_id)
        
        if user:
            stats = UserService.get_user_stats(user_id)
            
            return json_response({
                'success': True,
                'user': {
                    'id': user.userId,
                    'email': user.email,
                    'fullName': user.fullName,
                    'role': user.role,
                    'dateCreated': user.dateCreated.isoformat()
                },
                'statistics': stats
            })
        else:
            return json_response({'success': False, 'errors': ['Người dùng không tồn tại']}, status=404)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["PUT"])
@require_auth
def update_user_profile(request, user_id):
    """
    Update user profile
    PUT /api/users/{user_id}
    Body: {
        "hoten": "New Name",
        "email": "newemail@example.com"
    }
    """
    try:
        # Check if user is updating their own profile or is admin
        current_user_id = request.user_data['user_id']
        is_admin = request.user_data['role'] == 'Admin'
        
        if current_user_id != user_id and not is_admin:
            return json_response({
                'success': False,
                'errors': ['Bạn không có quyền cập nhật thông tin người dùng này']
            }, status=403)
        
        data = json.loads(request.body)
        result = UserService.update_user_info(user_id, **data)
        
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
def list_users(request):
    """List all users (admin only)"""
    try:
        if request.user_data['role'] != 'Admin':
            return json_response({'success': False, 'errors': ['Chỉ admin mới có quyền xem danh sách người dùng']}, status=403)
        
        role = request.GET.get('role')
        users = UserService.get_all_users(role)
        
        users_data = [
            {
                'id': user.userId,
                'email': user.email,
                'fullName': user.fullName,
                'role': user.role,
                'dateCreated': user.dateCreated.isoformat()
            }
            for user in users
        ]
        
        return json_response({'success': True, 'users': users_data, 'total': len(users_data)})
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_students(request):
    """
    List all students with statistics (admin only)
    GET /api/users/students/
    
    Response includes:
    - Basic student info (id, email, fullName, dateCreated)
    - Statistics (totalAttempts, averageScore, highestScore)
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False, 
                'errors': ['Only administrators can view student list']
            }, status=403)

        # Use optimized version for better performance
        students_data = UserService.get_all_students_with_stats()
        
        return json_response({
            'success': True, 
            'students': students_data, 
            'total': len(students_data)
        })
        
    except Exception as e:
        return json_response({
            'success': False, 
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
@require_auth
def delete_user(request, user_id):
    """
    Delete user (admin only)
    DELETE /api/users/{user_id}
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa người dùng']
            }, status=403)
        
        result = UserService.delete_user(user_id)
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_user_statistics(request, user_id):
    """
    Get detailed user statistics
    GET /api/users/{user_id}/statistics
    """
    try:
        stats = UserService.get_user_stats(user_id)
        
        return json_response({
            'success': True,
            'statistics': stats
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)
