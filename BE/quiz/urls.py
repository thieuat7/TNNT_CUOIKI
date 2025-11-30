# Tệp: quiz/urls.py

from django.urls import path
from .api import auth_api, user_api, question_api, exam_api, result_api, content_api

app_name = 'quiz'

urlpatterns = [
    # ============================================
    # AUTHENTICATION APIs
    # ============================================
    path('auth/register/', auth_api.register, name='auth-register'),
    path('auth/login/', auth_api.login, name='auth-login'),
    path('auth/refresh/', auth_api.refresh_token, name='auth-refresh'),
    path('auth/change-password/', auth_api.change_password, name='auth-change-password'),
    path('auth/me/', auth_api.get_current_user, name='auth-current-user'),
    
    # ============================================
    # USER APIs
    # ============================================
    path('users/', user_api.list_users, name='users-list'),
    path('users/students/', user_api.list_students, name='users-students-list'),  
    path('users/<int:user_id>/', user_api.get_user_profile, name='users-detail'),
    path('users/<int:user_id>/update/', user_api.update_user_profile, name='users-update'),
    path('users/<int:user_id>/delete/', user_api.delete_user, name='users-delete'),
    path('users/<int:user_id>/statistics/', user_api.get_user_statistics, name='users-statistics'),
    path('users/<int:user_id>/results/', result_api.get_user_results, name='users-results'),
    path('users/<int:user_id>/skill-performance/', result_api.get_skill_performance, name='users-skill-performance'),
    path('users/<int:user_id>/performance-trend/', result_api.get_performance_trend, name='users-performance-trend'),
    path('users/<int:user_id>/difficulty-analysis/', result_api.get_difficulty_analysis, name='users-difficulty-analysis'),
    
    # ============================================
    # SUBJECT APIs (Môn học)
    # ============================================
    path('subjects/', content_api.list_monhoc, name='subjects-list'),
    path('subjects/summary/', content_api.list_monhoc_summary, name='subjects-list-summary'),
    path('subjects/create/', content_api.create_monhoc, name='subjects-create'),
    path('subjects/<str:monhoc_id>/', content_api.get_monhoc, name='subjects-detail'),
    path('subjects/<str:monhoc_id>/update/', content_api.update_monhoc, name='subjects-update'),
    path('subjects/<str:monhoc_id>/delete/', content_api.delete_monhoc, name='subjects-delete'),
    path('subjects/<str:monhoc_id>/hierarchy/', content_api.get_content_hierarchy, name='subjects-hierarchy'),
    
    # ============================================
    # CHAPTER APIs (Chương)
    # ============================================
    path('chapters/', content_api.list_chuong, name='chapters-list'),
    path('chapters/summary/', content_api.list_chuong_summary, name='chapters-list-summary'),  
    path('chapters/detailed/', content_api.list_chuong_detailed, name='chapters-list-detailed'),
    path('chapters/create/', content_api.create_chuong, name='chapters-create'),
    path('chapters/<str:chuong_id>/', content_api.get_chuong, name='chapters-detail'),
    path('chapters/<str:chuong_id>/update/', content_api.update_chuong, name='chapters-update'),
    path('chapters/<str:chuong_id>/delete/', content_api.delete_chuong, name='chapters-delete'),
    
    # ============================================
    # LESSON APIs (Bài học)
    # ============================================
    path('lessons/', content_api.list_baihoc, name='lessons-list'),
    path('lessons/summary/', content_api.list_baihoc_summary, name='lessons-list-summary'),
    path('lessons/create/', content_api.create_baihoc, name='lessons-create'),
    path('lessons/<str:baihoc_id>/', content_api.get_baihoc, name='lessons-detail'),
    path('lessons/<str:baihoc_id>/update/', content_api.update_baihoc, name='lessons-update'),
    path('lessons/<str:baihoc_id>/delete/', content_api.delete_baihoc, name='lessons-delete'),
        
    # ============================================
    # SKILL APIs (Kỹ năng)
    # ============================================
    path('skills/', content_api.list_kynang, name='skills-list'),
    path('skills/create/', content_api.create_kynang, name='skills-create'),
    path('skills/<int:kynang_id>/', content_api.get_kynang, name='skills-detail'),
    path('skills/<int:kynang_id>/update/', content_api.update_kynang, name='skills-update'),
    path('skills/<int:kynang_id>/delete/', content_api.delete_kynang, name='skills-delete'),
    path('skills/<int:kynang_id>/questions/', question_api.get_questions_by_skill, name='skills-questions'),
    
    # ============================================
    # QUESTION APIs
    # ============================================
    path('questions/', question_api.list_questions, name='questions-list'),
    path('questions/create/', question_api.create_question, name='questions-create'),
    path('questions/search/', question_api.search_questions, name='questions-search'),
    path('questions/statistics/', question_api.get_question_statistics, name='questions-statistics'),
    path('questions/<int:question_id>/', question_api.get_question, name='questions-detail'),
    path('questions/<int:question_id>/update/', question_api.update_question, name='questions-update'),
    path('questions/<int:question_id>/delete/', question_api.delete_question, name='questions-delete'),
    
    # ============================================
    # EXAM APIs
    # ============================================
    path('exams/', exam_api.list_exams, name='exams-list'),
    path('exams/create/', exam_api.create_exam, name='exams-create'),
    path('exams/<int:exam_id>/', exam_api.get_exam_detail, name='exams-detail'),
    path('exams/<int:exam_id>/questions/', exam_api.get_exam_questions, name='exams-questions'),
    path('exams/<int:exam_id>/submit/', exam_api.submit_exam, name='exams-submit'),
    path('exams/<int:exam_id>/statistics/', exam_api.get_exam_statistics, name='exams-statistics'),
    path('exams/<int:exam_id>/results/', result_api.get_exam_results, name='exams-results'),
    path('exams/<int:exam_id>/update/', exam_api.update_exam, name='exams-update'),
    path('exams/<int:exam_id>/delete/', exam_api.delete_exam, name='exams-delete'),
    
    # ============================================
    # RESULT APIs
    # ============================================
    path('results/', result_api.list_results, name='results-list'),
    path('results/<int:result_id>/', result_api.get_result, name='results-detail'),
    path('results/<int:result_id>/details/', result_api.get_result_details, name='results-details'),
    path('results/<int:result_id>/analysis/', result_api.get_result_analysis, name='results-analysis'),
    path('results/knowledge/', result_api.analyze_knowledge_weakness, name='results-knowledge'),
    path('results/<int:result_id>/delete/', result_api.delete_result, name='results-delete'),
    path('results/compare/', result_api.compare_users, name='results-compare'),
    path('results/leaderboard/', result_api.get_leaderboard, name='results-leaderboard'),
]