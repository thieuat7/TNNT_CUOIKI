from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from ..services import ResultService
from .auth_api import require_auth, json_response



@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_results(request):
    """
    List exam results
    - Admin: xem tất cả kết quả
    - User thường: chỉ xem kết quả của bản thân
    GET /api/results?limit=20
    """
    try:
        limit = request.GET.get('limit')
        if limit:
            limit = int(limit)
        else:
            limit = None

        user_role = request.user_data.get('role')
        user_id = request.user_data.get('user_id')
        print(user_role, user_id)

        # Nếu là admin → xem tất cả kết quả
        if user_role == 'Admin':
            results = ResultService.list_results(limit)
        else:
            # Người thường → chỉ xem kết quả của bản thân
            results = ResultService.list_result_by_user(user_id)

        return json_response({
            'success': True,
            'results': results,
            'total': len(results)
        })

    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_result(request, result_id):
    """
    Get result details
    GET /api/results/{result_id}
    """
    try:
        result = ResultService.get_result_by_id(result_id)
        
        if result:
            # Check if user owns this result or is admin
            current_user_id = request.user_data['user_id']
            is_admin = request.user_data['role'] == 'Admin'
            
            if result['user']['id'] != current_user_id and not is_admin:
                return json_response({
                    'success': False,
                    'errors': ['Bạn không có quyền xem kết quả này']
                }, status=403)
            
            return json_response({
                'success': True,
                'result': result
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Kết quả không tồn tại']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_result_details(request, result_id):
    """
    Get detailed result with all questions and answers
    GET /api/results/{result_id}/details
    """
    try:
        result = ResultService.get_result_details_with_answers(result_id)
        
        if result['success']:
            # Check permissions
            current_user_id = request.user_data['user_id']
            is_admin = request.user_data['role'] == 'Admin'
            
            if result['result']['user']['id'] != current_user_id and not is_admin:
                return json_response({
                    'success': False,
                    'errors': ['Bạn không có quyền xem chi tiết kết quả này']
                }, status=403)
            
            return json_response(result)
        else:
            return json_response(result, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def analyze_knowledge_weakness(request): 
    """
    Phân tích điểm yếu kỹ năng dựa trên Loại Kiến thức.
    GET /api/results/knowledge?knowledge_type=DinhLy&monhoc_id=TOAN10
    """
    try:
        user_id = request.user_data.get('user_id')
        knowledge_type = request.GET.get('knowledge_type')
        
        # 'monhoc_id' là tùy chọn, có thể dùng để lọc sâu hơn
        monhoc_id = request.GET.get('monhoc_id') 

        if not user_id:
            return json_response({
                'success': False,
                'errors': ['Tham số user_id là bắt buộc']
            }, status=400)
        
        # Yêu cầu bắt buộc phải có loại kiến thức
        if not knowledge_type:
            return json_response({
                'success': False,
                'errors': ['Tham số knowledge_type là bắt buộc']
            }, status=400)

        # Gọi hàm service với đúng tham số
        analysis_data = ResultService.analyze_knowledge_weakness(
            user_id, 
            knowledge_type, 
            monhoc_id
        )

        return json_response({
            'success': True,
            'analysis': analysis_data
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_user_results(request, user_id):
    """
    Get all results for a user
    GET /api/users/{user_id}/results?monhoc_id=TOAN10&limit=10
    """
    try:
        # Check permissions
        current_user_id = request.user_data['user_id']
        is_admin = request.user_data['role'] == 'Admin'
        
        if current_user_id != user_id and not is_admin:
            return json_response({
                'success': False,
                'errors': ['Bạn không có quyền xem kết quả của người dùng này']
            }, status=403)
        
        monhoc_id = request.GET.get('monhoc_id')
        limit = request.GET.get('limit')
        
        if limit:
            limit = int(limit)
        
        results = ResultService.get_user_results(user_id, monhoc_id, limit)
        
        return json_response({
            'success': True,
            'results': results,
            'total': len(results)
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_result_analysis(request, result_id):
    """
    Lấy phân tích (CHỈ NHẬN XÉT) cho một kết quả cụ thể.
    """
    try:
        # Bước 1: Gọi Service
        service_data = ResultService.get_result_analysis(result_id)
        
        if service_data['success']:
            # Bước 2: Kiểm tra quyền (Giữ nguyên)
            try:
                current_user_id = request.user_data['user_id']
                is_admin = request.user_data['role'] == 'Admin'
            except (AttributeError, KeyError):
                return json_response({
                    'success': False,
                    'errors': ['Yêu cầu xác thực. Vui lòng đăng nhập.']
                }, status=401)
            
            owner_id = service_data['owner_id'] 
            
            if owner_id != current_user_id and not is_admin:
                return json_response({
                    'success': False,
                    'errors': ['Bạn không có quyền xem phân tích kết quả này']
                }, status=403)
            
            final_response = {
                'success': True,
                'summary': service_data['summary']
            }
            
            return json_response(final_response)
            
        else:
            return json_response(service_data, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [f'Lỗi máy chủ nội bộ: {str(e)}']
        }, status=500)
    
@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_exam_results(request, exam_id):
    """
    Get all results for an exam (admin only)
    GET /api/exams/{exam_id}/results?limit=20
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xem danh sách kết quả']
            }, status=403)
        
        limit = request.GET.get('limit')
        
        if limit:
            limit = int(limit)
        
        results = ResultService.get_exam_results(exam_id, limit)
        
        return json_response({
            'success': True,
            'results': results,
            'total': len(results)
        })
        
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
    Get comprehensive statistics for a user
    GET /api/users/{user_id}/statistics
    """
    try:
        # Check permissions
        current_user_id = request.user_data['user_id']
        is_admin = request.user_data['role'] == 'Admin'
        
        if current_user_id != user_id and not is_admin:
            return json_response({
                'success': False,
                'errors': ['Bạn không có quyền xem thống kê của người dùng này']
            }, status=403)
        
        stats = ResultService.get_user_statistics(user_id)
        
        return json_response({
            'success': True,
            'statistics': stats
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_exam_statistics(request, exam_id):
    """
    Get comprehensive statistics for an exam
    GET /api/exams/{exam_id}/statistics
    """
    try:
        stats = ResultService.get_exam_statistics(exam_id)
        
        return json_response({
            'success': True,
            'statistics': stats
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_skill_performance(request, user_id):
    """
    Get user's performance by skill
    GET /api/users/{user_id}/skill-performance
    """
    try:
        # Check permissions
        current_user_id = request.user_data['user_id']
        is_admin = request.user_data['role'] == 'Admin'
        
        if current_user_id != user_id and not is_admin:
            return json_response({
                'success': False,
                'errors': ['Bạn không có quyền xem phân tích kỹ năng của người dùng này']
            }, status=403)
        
        performance = ResultService.get_skill_performance(user_id)
        
        return json_response({
            'success': True,
            'skill_performance': performance
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_performance_trend(request, user_id):
    """
    Get user's performance trend over time
    GET /api/users/{user_id}/performance-trend?days=30
    """
    try:
        # Check permissions
        current_user_id = request.user_data['user_id']
        is_admin = request.user_data['role'] == 'Admin'
        
        if current_user_id != user_id and not is_admin:
            return json_response({
                'success': False,
                'errors': ['Bạn không có quyền xem xu hướng của người dùng này']
            }, status=403)
        
        days = request.GET.get('days', 30)
        try:
            days = int(days)
        except ValueError:
            days = 30
        
        trend = ResultService.get_performance_trend(user_id, days)
        
        return json_response({
            'success': True,
            'trend': trend,
            'period_days': days
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_difficulty_analysis(request, user_id):
    """
    Get user's performance analysis by question difficulty
    GET /api/users/{user_id}/difficulty-analysis
    """
    try:
        # Check permissions
        current_user_id = request.user_data['user_id']
        is_admin = request.user_data['role'] == 'Admin'
        
        if current_user_id != user_id and not is_admin:
            return json_response({
                'success': False,
                'errors': ['Bạn không có quyền xem phân tích độ khó của người dùng này']
            }, status=403)
        
        analysis = ResultService.get_difficulty_analysis(user_id)
        
        return json_response({
            'success': True,
            'difficulty_analysis': analysis
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def compare_users(request):
    """
    Compare performance of multiple users (admin only)
    POST /api/results/compare
    Body: {
        "user_ids": [1, 2, 3]
    }
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền so sánh người dùng']
            }, status=403)
        
        data = json.loads(request.body)
        user_ids = data.get('user_ids', [])
        
        if not user_ids or not isinstance(user_ids, list):
            return json_response({
                'success': False,
                'errors': ['Danh sách user_ids là bắt buộc và phải là mảng']
            }, status=400)
        
        comparison = ResultService.compare_users(user_ids)
        
        return json_response({
            'success': True,
            'comparison': comparison
        })
        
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
def get_leaderboard(request):
    """
    Get leaderboard (top performers)
    GET /api/results/leaderboard?exam_id=1&monhoc_id=TOAN10&limit=10
    """
    try:
        exam_id = request.GET.get('exam_id')
        monhoc_id = request.GET.get('monhoc_id')
        limit = request.GET.get('limit', 10)
        
        if exam_id:
            exam_id = int(exam_id)
        
        try:
            limit = int(limit)
        except ValueError:
            limit = 10
        
        leaderboard = ResultService.get_leaderboard(exam_id, monhoc_id, limit)
        
        return json_response({
            'success': True,
            'leaderboard': leaderboard
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
@require_auth
def delete_result(request, result_id):
    """
    Delete a result (admin only)
    DELETE /api/results/{result_id}
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa kết quả']
            }, status=403)
        
        result = ResultService.delete_result(result_id)
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)
