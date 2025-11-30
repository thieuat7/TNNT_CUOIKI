from asyncio.log import logger
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.db.models import Count
import json
from ..services import ContentService
from ..utils import Validators
from .auth_api import require_auth, json_response


# ============================================
# MONHOC (SUBJECT) APIs
# ============================================

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_monhoc(request):
    """Get all subjects"""
    try:
        monhocs = ContentService.get_all_monhoc()
        
        monhocs_data = [
            {
                'id': mh.subjectId,
                'name': mh.subjectName,
                'description': mh.description
            }
            for mh in monhocs
        ]
        
        return json_response({
            'success': True,
            'subjects': monhocs_data,
            'total': len(monhocs_data)
        })
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_monhoc_summary(request):
    """Get all subjects with summary info"""
    try:
        monhocs = ContentService.get_all_monhoc()
        
        monhocs_data = []
        for mh in monhocs:
            chapter_count = ContentService.count_chapters_by_subject(mh.subjectId)
            lesson_count = ContentService.count_lessons_by_subject(mh.subjectId)
            monhocs_data.append({
                'id': mh.subjectId,
                'name': mh.subjectName,
                'description': mh.description,
                'chapterCount': chapter_count,
                'lessonCount': lesson_count
            })
        
        return json_response({
            'success': True,
            'subjects': monhocs_data,
            'total': len(monhocs_data)
        })
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_monhoc(request, monhoc_id):
    """Get subject by ID"""
    try:
        monhoc = ContentService.get_monhoc_by_id(monhoc_id)
        
        if monhoc:
            return json_response({
                'success': True,
                'monhoc': {
                    'id': monhoc.subjectId,
                    'ten': monhoc.subjectName,
                    'mota': monhoc.description
                }
            })
        else:
            return json_response({'success': False, 'errors': ['Môn học không tồn tại']}, status=404)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_monhoc(request):
    """Create new subject (admin only)"""
    try:
        if request.user_data['role'] != 'Admin':
            return json_response({'success': False, 'errors': ['Chỉ admin mới có quyền tạo môn học']}, status=403)
        
        data = json.loads(request.body)
        
        validation = Validators.validate_required_fields(data, ['subjectId', 'subjectName'])
        if not validation['valid']:
            return json_response({'success': False, 'errors': validation['errors']}, status=400)
        
        result = ContentService.create_monhoc(
            id_monhoc=data['subjectId'],
            tenmonhoc=data['subjectName'],
            mota=data.get('description')
        )
        
        if result['success']:
            return json_response({
                'success': True,
                'message': 'Tạo môn học thành công',
                'subject': {
                    'id': result['monhoc'].subjectId,
                    'name': result['monhoc'].subjectName
                }
            }, status=201)
        else:
            return json_response(result, status=400)
    except json.JSONDecodeError:
        return json_response({'success': False, 'errors': ['Dữ liệu JSON không hợp lệ']}, status=400)
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["PUT"])
@require_auth
def update_monhoc(request, monhoc_id):
    """
    Update subject (admin only)
    PUT /api/monhoc/{monhoc_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền cập nhật môn học']
            }, status=403)
        
        data = json.loads(request.body)
        result = ContentService.update_monhoc(monhoc_id, **data)
        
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
def delete_monhoc(request, monhoc_id):
    """
    Delete subject (admin only)
    DELETE /api/monhoc/{monhoc_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa môn học']
            }, status=403)
        
        result = ContentService.delete_monhoc(monhoc_id)
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


# ============================================
# CHUONG (CHAPTER) APIs
# ============================================

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_chuong(request):
    """Get chapters by subject"""
    try:
        subject_id = request.GET.get('subjectId')

        if not subject_id:
            return json_response({'success': False, 'errors': ['Tham số subjectId là bắt buộc']}, status=400)

        chuongs = ContentService.get_chuong_by_monhoc(subject_id)
        
        chuongs_data = [
            {
                'id': ch.chapterId,
                'name': ch.chapterName,
                'subjectID': ch.subject.subjectId,
            }
            for ch in chuongs
        ]
        
        return json_response({'success': True, 'chapters': chuongs_data, 'total': len(chuongs_data)})
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_chuong_summary(request):
    """Lấy tất cả các chương của tất cả các môn học với số lượng bài học"""
    try:
        chuongs_data = ContentService.get_all_chuong_with_lesson_count()
        return json_response({
            'success': True, 
            'chapters': chuongs_data,  
            'total': len(chuongs_data)
        })
    
    except Exception as e:
        return json_response({'success': False, 'errors': [str(e)]}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_chuong_detailed(request):
    """
    Get detailed chapters by subject, including lesson count.
    (Đã cập nhật theo gợi ý lỗi)
    """
    try:
        subject_id = request.GET.get('subjectId')

        if not subject_id:
            return json_response({'success': False, 'errors': ['Tham số subjectId là bắt buộc']}, status=400)

        # 1. Gọi hàm get_chuong_by_monhoc
        # (Giả sử hàm này trả về QuerySet đã select_related('subject'))
        chuongs_query = ContentService.get_chuong_by_monhoc(subject_id) 

        # 2. Sửa Count theo gợi ý lỗi
        # Dùng 'lesson' như Django gợi ý
        chuongs_with_count = chuongs_query.annotate(
            lesson_count=Count('lesson') # <-- ĐÃ SỬA
        )

        chuongs_data = []
        for ch in chuongs_with_count:
            chuongs_data.append({
                'id': ch.chapterId,
                'name': ch.chapterName,
                'nameSubject': ch.subject.subjectName,
                'lessonCount': ch.lesson_count
            })
        
        return json_response({'success': True, 'chapters': chuongs_data, 'total': len(chuongs_data)})
    
    except Exception as e:
        print(f"Error in list_chuong_detailed: {e}") 
        return json_response({'success': False, 'errors': [str(e)]}, status=500)
    
    except Exception as e:
        # In ra lỗi để dễ debug
        print(f"Error in list_chuong_detailed: {e}") 
        return json_response({'success': False, 'errors': [str(e)]}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_chuong(request, chuong_id):
    """
    Get chapter by ID
    GET /api/chuong/{chuong_id}/
    """
    try:
        chuong = ContentService.get_chuong_by_id(chuong_id)
        
        if chuong:
            return json_response({
                'success': True,
                'chuong': {
                    'id': chuong.id_chuong,
                    'ten': chuong.tenchuong,
                    'monhoc': {
                        'id': chuong.id_monhoc.id_monhoc,
                        'ten': chuong.id_monhoc.tenmonhoc
                    }
                }
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Chương không tồn tại']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_chuong(request):
    """
    Create new chapter (admin only)
    POST /api/chuong/
    Body: {
        "id_chuong": "C01",
        "tenchuong": "Chương 1",
        "monhoc_id": "TOAN10"
    }
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền tạo chương']
            }, status=403)
        
        data = json.loads(request.body)
        
        # Validate required fields
        validation = Validators.validate_required_fields(
            data,
            ['id_chuong', 'tenchuong', 'monhoc_id']
        )
        if not validation['valid']:
            return json_response({
                'success': False,
                'errors': validation['errors']
            }, status=400)
        
        result = ContentService.create_chuong(
            id_chuong=data['id_chuong'],
            tenchuong=data['tenchuong'],
            monhoc_id=data['monhoc_id']
        )
        
        if result['success']:
            return json_response({
                'success': True,
                'message': 'Tạo chương thành công',
                'chuong': {
                    'id': result['chuong'].id_chuong,
                    'ten': result['chuong'].tenchuong
                }
            }, status=201)
        else:
            return json_response(result, status=400)
            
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
@require_http_methods(["PUT"])
@require_auth
def update_chuong(request, chuong_id):
    """
    Update chapter (admin only)
    PUT /api/chuong/{chuong_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền cập nhật chương']
            }, status=403)
        
        data = json.loads(request.body)
        result = ContentService.update_chuong(chuong_id, **data)
        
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
def delete_chuong(request, chuong_id):
    """
    Delete chapter (admin only)
    DELETE /api/chuong/{chuong_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa chương']
            }, status=403)
        
        result = ContentService.delete_chuong(chuong_id)
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


# ============================================
# BAIHOC (LESSON) APIs
# ============================================

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_baihoc(request):
    chapterIds = request.GET.getlist('chapterId')  
    if not chapterIds:
        return json_response({'success': False, 'errors': ['Tham số chapterId là bắt buộc']}, status=400)

    baihocs = []
    for cid in chapterIds:
        baihocs.extend(ContentService.get_baihoc_by_chuong(cid))

    baihocs_data = [
        {
            'id': bh.lessonId,
            'name': bh.lessonName,
            'chuongId': bh.chapter.chapterId,         
        }
        for bh in baihocs
    ]

    return json_response({'success': True, 'lessons': baihocs_data, 'total': len(baihocs_data)})

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_baihoc_summary(request):
    """Lấy tất cả các bài học với thông tin tóm tắt"""
    try:
        # 1. Gọi service. Dữ liệu trả về đã là List[Dict] đúng định dạng
        baihocs_data = ContentService.get_all_lesson_count_skill()
        
        # 2. KHÔNG CẦN VÒNG LẶP NỮA.
        #    Toàn bộ logic lặp, đếm, và xây dựng 'baihocs_data' đã được 
        #    Service xử lý hiệu quả.
        
        # 3. Trả về kết quả trực tiếp
        return json_response({
            'success': True,
            'lessons': baihocs_data,  # Dùng trực tiếp kết quả
            'total': len(baihocs_data)
        })
    
    except Exception as e:
        # Ghi lại log lỗi (logging.error(e))
        return json_response({'success': False, 'errors': [str(e)]}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_baihoc(request, baihoc_id):
    """
    Get lesson by ID
    GET /api/baihoc/{baihoc_id}/
    """
    try:
        baihoc = ContentService.get_baihoc_by_id(baihoc_id)
        
        if baihoc:
            return json_response({
                'success': True,
                'baihoc': {
                    'id': baihoc.id_baihoc,
                    'ten': baihoc.tenbaihoc,
                    'chuong': {
                        'id': baihoc.id_chuong.id_chuong,
                        'ten': baihoc.id_chuong.tenchuong
                    }
                }
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Bài học không tồn tại']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_baihoc(request):
    """
    Create new lesson (admin only)
    POST /api/baihoc/
    Body: {
        "id_baihoc": "BH01",
        "tenbaihoc": "Bài 1: Tập hợp",
        "chuong_id": "C01"
    }
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền tạo bài học']
            }, status=403)
        
        data = json.loads(request.body)
        
        # Validate required fields
        validation = Validators.validate_required_fields(
            data,
            ['id_baihoc', 'tenbaihoc', 'chuong_id']
        )
        if not validation['valid']:
            return json_response({
                'success': False,
                'errors': validation['errors']
            }, status=400)
        
        result = ContentService.create_baihoc(
            id_baihoc=data['id_baihoc'],
            tenbaihoc=data['tenbaihoc'],
            chuong_id=data['chuong_id']
        )
        
        if result['success']:
            return json_response({
                'success': True,
                'message': 'Tạo bài học thành công',
                'baihoc': {
                    'id': result['baihoc'].id_baihoc,
                    'ten': result['baihoc'].tenbaihoc
                }
            }, status=201)
        else:
            return json_response(result, status=400)
            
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
@require_http_methods(["PUT"])
@require_auth
def update_baihoc(request, baihoc_id):
    """
    Update lesson (admin only)
    PUT /api/baihoc/{baihoc_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền cập nhật bài học']
            }, status=403)
        
        data = json.loads(request.body)
        result = ContentService.update_baihoc(baihoc_id, **data)
        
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
def delete_baihoc(request, baihoc_id):
    """
    Delete lesson (admin only)
    DELETE /api/baihoc/{baihoc_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa bài học']
            }, status=403)
        
        result = ContentService.delete_baihoc(baihoc_id)
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


# ============================================
# KYNANG (SKILL) APIs
# ============================================

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def list_kynang(request):
    """Get ALL skills (Phiên bản đã tối ưu và sửa lỗi)"""
    try:
        # kynangs_data BÂY GIỜ đã là list dict hoàn chỉnh
        # Ví dụ: [{'id': 1, 'ten': 'Python'}, {'id': 2, 'ten': 'CSS'}]
        kynangs_data = ContentService.get_all_kynang()
        
        return json_response({
            'success': True, 
            'skills': kynangs_data,  
            'total': len(kynangs_data)
        })
    except Exception as e:
        # (Thêm logging như đã khuyến nghị)
        logger.error(f"Lỗi khi thực hiện list_kynang: {e}", exc_info=True)
        return json_response({
            'success': False, 
            'errors': ['Đã có lỗi xảy ra ở phía máy chủ.']
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_kynang(request, kynang_id):
    """
    Get skill by ID
    GET /api/kynang/{kynang_id}/
    """
    try:
        kynang = ContentService.get_kynang_by_id(kynang_id)
        
        if kynang:
            return json_response({
                'success': True,
                'kynang': {
                    'id': kynang.id_kynang,
                    'ten': kynang.tenkynang,
                    'baihoc': {
                        'id': kynang.id_baihoc.id_baihoc,
                        'ten': kynang.id_baihoc.tenbaihoc
                    }
                }
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Kỹ năng không tồn tại']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_auth
def create_kynang(request):
    """
    Create new skill (admin only)
    POST /api/kynang/
    Body: {
        "tenkynang": "Hiểu khái niệm tập hợp",
        "baihoc_id": "BH01"
    }
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền tạo kỹ năng']
            }, status=403)
        
        data = json.loads(request.body)
        
        # Validate required fields
        validation = Validators.validate_required_fields(
            data,
            ['tenkynang', 'baihoc_id']
        )
        if not validation['valid']:
            return json_response({
                'success': False,
                'errors': validation['errors']
            }, status=400)
        
        result = ContentService.create_kynang(
            tenkynang=data['tenkynang'],
            baihoc_id=data['baihoc_id']
        )
        
        if result['success']:
            return json_response({
                'success': True,
                'message': 'Tạo kỹ năng thành công',
                'kynang': {
                    'id': result['kynang'].id_kynang,
                    'ten': result['kynang'].tenkynang
                }
            }, status=201)
        else:
            return json_response(result, status=400)
            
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
@require_http_methods(["PUT"])
@require_auth
def update_kynang(request, kynang_id):
    """
    Update skill (admin only)
    PUT /api/kynang/{kynang_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền cập nhật kỹ năng']
            }, status=403)
        
        data = json.loads(request.body)
        result = ContentService.update_kynang(kynang_id, **data)
        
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
def delete_kynang(request, kynang_id):
    """
    Delete skill (admin only)
    DELETE /api/kynang/{kynang_id}/
    """
    try:
        # Check admin permission
        if request.user_data['role'] != 'Admin':
            return json_response({
                'success': False,
                'errors': ['Chỉ admin mới có quyền xóa kỹ năng']
            }, status=403)
        
        result = ContentService.delete_kynang(kynang_id)
        status_code = 200 if result['success'] else 400
        return json_response(result, status=status_code)
        
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)


# ============================================
# HIERARCHY API
# ============================================

@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_content_hierarchy(request, monhoc_id):
    """
    Get complete content hierarchy for a subject
    GET /api/monhoc/{monhoc_id}/hierarchy/
    """
    try:
        hierarchy = ContentService.get_content_hierarchy(monhoc_id)
        
        if hierarchy:
            return json_response({
                'success': True,
                'hierarchy': hierarchy
            })
        else:
            return json_response({
                'success': False,
                'errors': ['Môn học không tồn tại']
            }, status=404)
            
    except Exception as e:
        return json_response({
            'success': False,
            'errors': [str(e)]
        }, status=500)
