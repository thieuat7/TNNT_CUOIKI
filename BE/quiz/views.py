from django.http import JsonResponse


def custom_404(request, exception=None):
    """
    Custom 404 error handler
    """
    return JsonResponse({
        'success': False,
        'errors': ['Endpoint không tồn tại'],
        'status': 404
    }, status=404)


def custom_500(request):
    """
    Custom 500 error handler
    """
    return JsonResponse({
        'success': False,
        'errors': ['Lỗi server nội bộ'],
        'status': 500
    }, status=500)
