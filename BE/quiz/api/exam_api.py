from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json

from quiz.models.models import Exam
from ..services import ExamService
from ..utils import Validators
from .auth_api import require_auth, json_response


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_exam(request):
    """
    Create a new exam (admin only)
    POST /api/exams/create/
    
    Body (NEW flexible structure):
    {
        "subjectId": "HOA_10",
        "examName": "15-Minute Test - Lesson 1 (Easy)",
        "timeLimit": 15,
        "examStructure": {
            "rules": [
                {
                    "type": "lesson",
                    "id": "H10_C0_B1",
                    "count": 10,
                    "filters": {
                        "difficulty": "De"
                    }
                }
            ]
        }
    }
    
    Body (Example 2: Comprehensive exam from multiple parts):
    {
        "subjectId": "HOA_10",
        "examName": "Comprehensive Test Chapter 1 & 2",
        "timeLimit": 45,
        "examStructure": {
            "rules": [
                {
                    "type": "chapter",
                    "id": "H10_C1",
                    "count": 5,
                    "filters": {
                        "difficulty": "De",
                        "knowledgeType": "KhaiNiem"
                    }
                },
                {
                    "type": "chapter",
                    "id": "H10_C1",
                    "count": 3,
                    "filters": {
                        "difficulty": "Kho",
                        "knowledgeType": "DangBaiTap"
                    }
                },
                {
                    "type": "lesson",
                    "id": "H10_C2_B5",
                    "count": 2,
                    "filters": {}
                }
            ]
        }
    }
    """
    try:
        # Check admin permission
        if request.user_data.get('role') != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Only administrators can create exams']
            }, status=403)
        
        data = json.loads(request.body)
        
        # Validate required fields
        validation = Validators.validate_required_fields(
            data,
            ['subjectId', 'examName', 'timeLimit', 'examStructure']
        )
        if not validation['valid']:
            return json_response({
                'success': False,
                'errors': validation['errors']
            }, status=400)
        
        # Validate exam structure
        structure_validation = Validators.validate_exam_structure(data['examStructure'])
        if not structure_validation['valid']:
            return json_response({
                'success': False,
                'errors': structure_validation['errors']
            }, status=400)
        
        # Call Service to generate exam
        result = ExamService.generate_exam(
            subject_id=data['subjectId'],
            exam_name=data['examName'],
            time_limit=data['timeLimit'],
            exam_structure=data['examStructure']
        )
        
        if result['success']:
            return json_response({
                'success': True,
                'message': 'Exam created successfully',
                'exam': {
                    'id': result['exam'].examId,
                    'name': result['exam'].examName,
                    'totalQuestions': result['total_questions']
                }
            }, status=201)
        else:
            return json_response(result, status=400)
            
    except json.JSONDecodeError:
        return json_response({
            'success': False,
            'errors': ['Invalid JSON data']
        }, status=400)
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_exam(request, exam_id):
    """
    Get exam details
    GET /api/exams/{exam_id}/
    """
    try:
        exam = ExamService.get_exam_by_id(exam_id)
        
        if exam:
            return json_response({
                'success': True,
                'exam': {
                    'id': exam.examId,
                    'name': exam.examName,
                    'timeLimit': exam.timeLimit,
                    'dateCreated': exam.dateCreated.isoformat(),
                    'subject': {
                        'id': exam.subject.subjectId,
                        'name': exam.subject.subjectName
                    },
                    'examStructure': exam.examStructure
                }
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Exam not found']
            }, status=404)
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_exam_questions(request, exam_id):
    """
    Get exam questions (for taking exam)
    GET /api/exams/{exam_id}/questions/
    """
    try:
        questions = ExamService.get_exam_questions(exam_id)
        
        if questions:
            return json_response({
                'success': True,
                'questions': questions,
                'total': len(questions)
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Exam has no questions']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def submit_exam(request, exam_id):
    """
    Submit exam answers
    POST /api/exams/{exam_id}/submit/
    Body: {
        "answers": {
            "1": 5,
            "2": 8,
            ...
        },
        "timeSpent": 3600
    }
    """
    try:
        data = json.loads(request.body)
        user_id = request.user_data['user_id']
        
        # Validate required fields
        validation = Validators.validate_required_fields(data, ['answers', 'timeSpent'])
        if not validation['valid']:
            return json_response({
                'success': False,
                'errors': validation['errors']
            }, status=400)
        
        # Convert string keys to integers
        answers = {int(k): int(v) for k, v in data['answers'].items()}
        
        result = ExamService.submit_exam(
            user_id=user_id,
            exam_id=exam_id,
            answers=answers,
            time_taken=data['timeSpent']
        )
        
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except json.JSONDecodeError:
        return json_response({
            'success': False,
            'errors': ['Invalid JSON data']
        }, status=400)
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_exams(request):
    """
    List all exams
    GET /api/exams/?subjectId=HOA_10
    """
    try:
        subject_id = request.GET.get('subjectId')
        exams = ExamService.get_all_exams(subject_id)
        
        exams_data = [
            {
                'id': exam.examId,
                'name': exam.examName,
                'timeLimit': exam.timeLimit,
                'dateCreated': exam.dateCreated.isoformat(),
                'subject': exam.subject.subjectName,
                'totalQuestions': exam.total_questions
            }
            for exam in exams
        ]
        
        return json_response({
            'success': True,
            'exams': exams_data,
            'total': len(exams_data)
        })
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_exam_detail(request, exam_id):
    """
    Lấy chi tiết một đề thi (gồm câu hỏi, lựa chọn) để bắt đầu thi.
    GET /api/exams/<int:exam_id>/
    """
    if request.method != 'GET':
        return json_response({'success': False, 'errors': ['Yêu cầu không hợp lệ']}, status=405)
        
    try:
        # 1. Gọi service để lấy dữ liệu
        exam_data = ExamService.get_exam_for_taking(exam_id)
        
        # 2. Trả về dữ liệu cho frontend
        return json_response({
            'success': True,
            'exam': exam_data
        })
        
    except Exam.DoesNotExist:
        return json_response({
            'success': False,
            'errors': [f'Đề thi với ID {exam_id} không tồn tại.']
        }, status=404)
        
    except Exception as e:
        # Ghi log lỗi ở đây (ví dụ: import logging; logging.error(e))
        return json_response({
            'success': False,
            'errors': [f'Lỗi máy chủ nội bộ: {str(e)}']
        }, status=500)

@csrf_exempt
@require_http_methods(["PUT"])
@require_auth
def update_exam(request, exam_id):
    """
    Update exam (admin only)
    PUT /api/exams/{exam_id}/update/
    Body: {
        "examName": "Final Exam (updated)",
        "timeLimit": 90
    }
    """
    try:
        # Check admin permission
        if request.user_data.get('role') != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Only administrators can update exams']
            }, status=403)
        
        data = json.loads(request.body)
        
        # Validate time if provided
        if 'timeLimit' in data:
            time_validation = Validators.validate_time(data['timeLimit'])
            if not time_validation['valid']:
                return json_response({
                    'success': False,
                    'errors': time_validation['errors']
                }, status=400)
        
        result = ExamService.update_exam(
            exam_id=exam_id,
            exam_name=data.get('examName'),
            time_limit=data.get('timeLimit')
        )
        
        if result['success']:
            return json_response({
                'success': True,
                'message': 'Exam updated successfully',
                'exam': {
                    'id': result['exam'].examId,
                    'name': result['exam'].examName,
                    'timeLimit': result['exam'].timeLimit,
                    'dateCreated': result['exam'].dateCreated.isoformat()
                }
            })
        else:
            return json_response(result, status=400)
            
    except json.JSONDecodeError:
        return json_response({
            'success': False,
            'errors': ['Invalid JSON data']
        }, status=400)
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
@require_auth
def delete_exam(request, exam_id):
    """
    Delete exam (admin only)
    DELETE /api/exams/{exam_id}/delete/
    """
    try:
        # Check admin permission
        if request.user_data.get('role') != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Only administrators can delete exams']
            }, status=403)
        
        result = ExamService.delete_exam(exam_id)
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
def get_exam_statistics(request, exam_id):
    """
    Get exam statistics
    GET /api/exams/{exam_id}/statistics/
    """
    try:
        stats = ExamService.get_exam_statistics(exam_id)
        
        return json_response({
            'success': True,
            'statistics': stats
        })
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)
