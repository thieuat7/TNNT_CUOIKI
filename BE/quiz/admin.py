# quiz/admin.py
from django.contrib import admin
from .models import (
    Subject, Chapter, Lesson, Skill, 
    Question, AnswerChoice, Exam, User
)

# Đăng ký các model của bạn tại đây
admin.site.register(Subject)
admin.site.register(Chapter)
admin.site.register(Lesson)
admin.site.register(Skill)
admin.site.register(Exam)
admin.site.register(User)
# Model 'AnswerChoice' (Lựa chọn trả lời) sẽ được đăng ký
# thông qua inline bên dưới QuestionAdmin

# Tùy chỉnh cho AnswerChoice (để hiện bên dưới Câu Hỏi)
class AnswerChoiceInline(admin.TabularInline):
    model = AnswerChoice # Đổi từ Luachontraloi
    extra = 4


@admin.register(Question) # Đổi từ Cauhoi
class QuestionAdmin(admin.ModelAdmin):
    # Cập nhật tên các trường (field names)
    list_display = ('questionId', 'short_content', 'skill', 'difficulty', 'knowledgeType')
    
    # Cập nhật các đường dẫn truy vấn (lookup paths)
    list_filter = ('skill__lesson__chapter__subject', 'difficulty', 'knowledgeType')
    
    # Cập nhật trường tìm kiếm
    search_fields = ('content',)
    
    # Cập nhật tên lớp Inline
    inlines = [AnswerChoiceInline] 

    # Cập nhật tên hàm và tên trường
    def short_content(self, obj):
        # Dùng 'obj.content' thay vì 'obj.noidung'
        return (obj.content[:75] + '...') if len(obj.content) > 75 else obj.content
    
    # Cập nhật short_description
    short_content.short_description = "Nội dung"