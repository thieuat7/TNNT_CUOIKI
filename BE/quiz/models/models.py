# quiz/models.py
from django.db import models
from django.utils.html import format_html

# =================================================================
# 1. CẤU TRÚC HỌC THUẬT
# =================================================================

class Subject(models.Model):
    subjectId = models.CharField(db_column='SubjectID', primary_key=True, max_length=50)
    subjectName = models.CharField(db_column='SubjectName', unique=True, max_length=100)
    description = models.TextField(db_column='Description', blank=True, null=True)

    def __str__(self):
        return f"[{self.subjectId}] {self.subjectName}"

    class Meta:
        managed = False
        db_table = 'subject' # <-- Sửa thành chữ thường
        verbose_name = "Môn Học"
        verbose_name_plural = "1. Quản lý Môn Học"


class Chapter(models.Model):
    chapterId = models.CharField(db_column='ChapterID', primary_key=True, max_length=50)
    chapterName = models.CharField(db_column='ChapterName', max_length=100)
    subject = models.ForeignKey(Subject, models.DO_NOTHING, db_column='SubjectID')

    def __str__(self):
        return f"{self.chapterName} ({self.subject.subjectName})"

    class Meta:
        managed = False
        db_table = 'chapter' # <-- Sửa thành chữ thường
        verbose_name = "Chương"
        verbose_name_plural = "2. Quản lý Chương"


class Lesson(models.Model):
    lessonId = models.CharField(db_column='LessonID', primary_key=True, max_length=50)
    lessonName = models.CharField(db_column='LessonName', max_length=255)
    chapter = models.ForeignKey(Chapter, models.DO_NOTHING, db_column='ChapterID')

    def __str__(self):
        return f"{self.lessonName} ({self.chapter.chapterName})"

    class Meta:
        managed = False
        db_table = 'lesson' # <-- Sửa thành chữ thường
        verbose_name = "Bài Học"
        verbose_name_plural = "3. Quản lý Bài Học"


# =================================================================
# 2. KỸ NĂNG & CÂU HỎI
# =================================================================

class Skill(models.Model):
    skillId = models.AutoField(db_column='SkillID', primary_key=True)
    skillName = models.CharField(db_column='SkillName', max_length=255)
    lesson = models.ForeignKey(Lesson, models.DO_NOTHING, db_column='LessonID')

    def __str__(self):
        return f"{self.skillName}"

    class Meta:
        managed = False
        db_table = 'skill' # <-- Sửa thành chữ thường
        verbose_name = "Kỹ Năng"
        verbose_name_plural = "4. Quản lý Kỹ Năng (Chủ đề)"


class Question(models.Model):
    class DoKhoChoices(models.TextChoices):
        DE = 'De', 'Dễ'
        TRUNGBINH = 'TrungBinh', 'Trung Bình'
        KHO = 'Kho', 'Khó'

    class LoaiKienThucChoices(models.TextChoices):
        KHAI_NIEM = 'KhaiNiem', 'Khái Niệm'
        DINH_LY = 'DinhLy', 'Định Lý'
        TINH_CHAT = 'TinhChat', 'Tính Chất'
        DANG_BAI_TAP = 'DangBaiTap', 'Dạng Bài Tập'

    questionId = models.AutoField(db_column='QuestionID', primary_key=True)
    content = models.TextField(db_column='Content')
    
    difficulty = models.CharField(
        db_column='Difficulty', 
        max_length=10, 
        choices=DoKhoChoices.choices,
        blank=True, null=True
    ) 
    skill = models.ForeignKey(Skill, models.DO_NOTHING, db_column='SkillID')
    
    knowledgeType = models.CharField(
        db_column='KnowledgeType', 
        max_length=11, 
        choices=LoaiKienThucChoices.choices
    )

    def __str__(self):
        return format_html(f"{self.content[:60]}...")

    class Meta:
        managed = False
        db_table = 'question' # <-- Sửa thành chữ thường
        verbose_name = "Câu Hỏi"
        verbose_name_plural = "5. Quản lý Câu Hỏi"


class AnswerChoice(models.Model):
    choiceId = models.AutoField(db_column='ChoiceID', primary_key=True)
    question = models.ForeignKey(Question, models.CASCADE, db_column='QuestionID')
    content = models.TextField(db_column='Content')
    isCorrectAnswer = models.BooleanField(db_column='IsCorrectAnswer', default=False)

    def __str__(self):
        status = "✅" if self.isCorrectAnswer else "❌"
        return f"{status} {self.content[:50]}"

    class Meta:
        managed = False
        db_table = 'answerchoice' # <-- Sửa thành chữ thường (hoặc answer_choice tùy db thật)
        verbose_name = "Lựa Chọn"
        verbose_name_plural = "6. Lựa Chọn Trả Lời"


# =================================================================
# 3. QUẢN LÝ ĐỀ THI
# =================================================================

class Exam(models.Model):
    examId = models.AutoField(db_column='ExamID', primary_key=True)
    examName = models.CharField(db_column='ExamName', max_length=100, blank=True, null=True)
    dateCreated = models.DateTimeField(db_column='DateCreated', auto_now_add=True) 
    timeLimit = models.IntegerField(db_column='TimeLimit')
    # JSONField an toàn cho MySQL 5.7+
    examStructure = models.JSONField(db_column='ExamStructure') 
    subject = models.ForeignKey(Subject, models.DO_NOTHING, db_column='SubjectID')

    def __str__(self):
        return f"{self.examName} ({self.timeLimit} phút)"

    class Meta:
        managed = False
        db_table = 'exam' # <-- Sửa thành chữ thường
        verbose_name = "Đề Thi"
        verbose_name_plural = "7. Quản lý Đề Thi"


class ExamDetail(models.Model):
    id = models.AutoField(primary_key=True)
    exam = models.ForeignKey(Exam, models.CASCADE, db_column='ExamID')
    question = models.ForeignKey(Question, models.DO_NOTHING, db_column='QuestionID')
    questionOrder = models.IntegerField(db_column='QuestionOrder', blank=True, null=True)
    
    class Meta:
        managed = False
        db_table = 'examdetail' # <-- Sửa thành chữ thường
        unique_together = (('exam', 'question'),) 
        verbose_name = "Chi Tiết Đề Thi"
        verbose_name_plural = "Chi Tiết Đề Thi"


# =================================================================
# 4. QUẢN LÝ NGƯỜI DÙNG & KẾT QUẢ
# =================================================================

class User(models.Model):
    class VaiTroChoices(models.TextChoices):
        HOC_SINH = 'HocSinh', 'Học Sinh'
        ADMIN = 'Admin', 'Admin'

    userId = models.AutoField(db_column='UserID', primary_key=True)
    fullName = models.CharField(db_column='FullName', max_length=100, blank=True, null=True)
    email = models.CharField(db_column='Email', unique=True, max_length=100)
    password = models.CharField(db_column='Password', max_length=255)
    
    role = models.CharField(
        db_column='Role', 
        max_length=10, 
        choices=VaiTroChoices.choices, 
        default=VaiTroChoices.HOC_SINH
    )
    dateCreated = models.DateTimeField(db_column='DateCreated', auto_now_add=True)

    def __str__(self):
        return f"{self.fullName} ({self.email})"

    @property
    def is_authenticated(self):
        return True

    class Meta:
        managed = False
        db_table = 'user' # <-- Sửa thành chữ thường
        verbose_name = "Người Dùng (App)"
        verbose_name_plural = "8. Quản lý Người Dùng (App)"


class Result(models.Model):
    resultId = models.AutoField(db_column='ResultID', primary_key=True)
    
    user = models.ForeignKey('quiz.User', models.CASCADE, db_column='UserID') 
    
    exam = models.ForeignKey(Exam, models.CASCADE, db_column='ExamID')
    score = models.FloatField(db_column='Score', blank=True, null=True)
    timeTaken = models.IntegerField(db_column='TimeTaken', blank=True, null=True)
    dateTaken = models.DateTimeField(db_column='DateTaken', auto_now_add=True)

    def __str__(self):
        userName = self.user.fullName if self.user else "[Không rõ]"
        return f"KQ{self.resultId} - {userName} ({self.exam.examName})"

    class Meta:
        managed = False
        db_table = 'result' # <-- Sửa thành chữ thường
        verbose_name = "Kết Quả"
        verbose_name_plural = "9. Quản lý Kết Quả"


class ResultDetail(models.Model):
    id = models.AutoField(primary_key=True)
    result = models.ForeignKey(Result, models.CASCADE, db_column='ResultID')
    question = models.ForeignKey(Question, models.DO_NOTHING, db_column='QuestionID')
    selectedChoice = models.ForeignKey(AnswerChoice, models.SET_NULL, db_column='SelectedChoiceID', blank=True, null=True)
    isCorrect = models.BooleanField(db_column='IsCorrect', blank=True, null=True) 

    class Meta:
        managed = False
        db_table = 'resultdetail' # <-- Sửa thành chữ thường
        unique_together = (('result', 'question'),)
        verbose_name = "Chi Tiết Kết Quả"
        verbose_name_plural = "Chi Tiết Kết Quả"