from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from ..services import QuestionService
from ..utils import Validators
from .auth_api import require_auth, json_response


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_questions(request):
    """List all questions (admin only)"""
    try:
        if request.user_data['role'] != 'Admin':
            return json_response({'success': False, 'errors': ['Chỉ admin mới có quyền xem danh sách câu hỏi']}, status=403)
        
        questions = QuestionService.list_all_questions()
        
        return json_response({
            'success': True,
            'questions': questions,
            'total': len(questions)
        })
        
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_question(request):
    """Create a new question (admin only)"""
    try:
        # --- THAY ĐỔI: Cập nhật thông báo lỗi ---
        if request.user_data['role'] != 'Admin':
            return json_response(
                {'success': False, 'errors': ['Only admins have permission to create questions']}, 
                status=403
            )
        
        data = json.loads(request.body)
        
        # Bước này đã đúng vì nó kiểm tra data đầu vào (JSON payload)
        validation = Validators.validate_required_fields(
            data, ['content', 'skillId', 'difficulty', 'knowledgeType', 'choices']
        )
        if not validation['valid']:
            return json_response({'success': False, 'errors': validation['errors']}, status=400)
        
        # Bước này cũng đúng, giả sử validate_choices đã được cập nhật
        choices_validation = Validators.validate_choices(data['choices'])
        if not choices_validation['valid']:
            return json_response({'success': False, 'errors': choices_validation['errors']}, status=400)
        
        # --- THAY ĐỔI CHÍNH: Cập nhật tên tham số khi gọi service ---
        result = QuestionService.create_question(
            content=data['content'],
            skill_id=data['skillId'],
            difficulty=data['difficulty'],
            knowledge_type=data['knowledgeType'],
            choices=data['choices']
        )
        
        if result['success']:
            # --- THAY ĐỔI: Cập nhật thông báo thành công ---
            return json_response({
                'success': True,
                'message': 'Question created successfully',
                'question': {
                    'id': result['question'].questionId,
                    'content': result['question'].content
                }
            }, status=201)
        else:
            return json_response(result, status=400)
            
    except json.JSONDecodeError:
        # --- THAY ĐỔI: Cập nhật thông báo lỗi ---
        return json_response({'success': False, 'errors': ['Invalid JSON data']}, status=400)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_question(request, question_id):
    """
    Get question details
    GET /api/questions/{question_id}
    """
    try:
        question = QuestionService.get_question_by_id(question_id)
        
        if question:
            return json_response({
                'success': True,
                'question': question
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Câu hỏi không tồn tại']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["PUT"])
@require_auth
def update_question(request, question_id):
    """
    Update question (admin only)
    PUT /api/questions/{question_id}
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền cập nhật câu hỏi']
            }, status=403)
        
        data = json.loads(request.body)
        
        # Validate choices if provided
        if 'choices' in data:
            choices_validation = Validators.validate_choices(data['choices'])
            if not choices_validation['valid']:
                return json_response({
                    'success': False,
                    'errors': choices_validation['errors']
                }, status=400)
        
        result = QuestionService.update_question(question_id, **data)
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
@require_http_methods(["DELETE"])
@require_auth
def delete_question(request, question_id):
    """
    Delete question (admin only)
    DELETE /api/questions/{question_id}
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa câu hỏi']
            }, status=403)
        
        result = QuestionService.delete_question(question_id)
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
def get_questions_by_skill(request, kynang_id):
    """
    Get all questions for a skill
    GET /api/skills/{kynang_id}/questions?dokho=TrungBinh
    """
    try:
        dokho = request.GET.get('dokho')
        questions = QuestionService.get_questions_by_skill(kynang_id, dokho)
        
        return json_response({
            'success': True,
            'questions': questions,
            'total': len(questions)
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def search_questions(request):
    """
    Search questions
    GET /api/questions/search?keyword=...&kynang_id=1
    """
    try:
        keyword = request.GET.get('keyword', '')
        kynang_id = request.GET.get('kynang_id')
        
        if kynang_id:
            kynang_id = int(kynang_id)
        
        questions = QuestionService.search_questions(keyword, kynang_id)
        
        return json_response({
            'success': True,
            'questions': questions,
            'total': len(questions)
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_question_statistics(request):
    """
    Get question statistics
    GET /api/questions/statistics?kynang_id=1
    """
    try:
        kynang_id = request.GET.get('kynang_id')
        
        if kynang_id:
            kynang_id = int(kynang_id)
        
        stats = QuestionService.get_questions_statistics(kynang_id)
        
        return json_response({
            'success': True,
            'statistics': stats
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)
