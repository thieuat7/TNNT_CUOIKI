"""
Django settings for backend project.
"""

from pathlib import Path
import os

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# ==============================================
# 1. CẤU HÌNH BẢO MẬT & MÔI TRƯỜNG
# ==============================================

# Lấy từ biến môi trường (an toàn cho production)
SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-mac-dinh-cho-dev')

# Chuyển string 'True'/'False' từ env thành boolean
DEBUG = os.environ.get('DEBUG', 'True') == 'True'

# Lấy danh sách host từ env, phân tách bằng dấu phẩy
ALLOWED_HOSTS = os.environ.get('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')


# ==============================================
# 2. ỨNG DỤNG ĐÃ CÀI ĐẶT
# ==============================================

INSTALLED_APPS = [
    'jazzmin',                  # Giao diện Admin đẹp (Phải để trên cùng)
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Thư viện bên thứ 3
    'corsheaders',              # BẮT BUỘC để Frontend gọi được API (Thêm mới)
    'rest_framework',           # API
    'ckeditor',                 # Soạn thảo văn bản
    'ckeditor_uploader',        # Upload ảnh trong CKEditor

    # Apps của bạn
    'quiz.apps.QuizConfig',     
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',            
    'django.middleware.security.SecurityMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'


# ==============================================
# 3. CẤU HÌNH DATABASE (QUAN TRỌNG)
# ==============================================
# Đã sửa lại tên biến môi trường để khớp với docker-compose.yml (DB_...)

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': os.environ.get('DB_NAME', 'quiz_db'),
        'USER': os.environ.get('DB_USER', 'root'),
        'PASSWORD': os.environ.get('DB_PASSWORD', '123456'),
        'HOST': os.environ.get('DB_HOST', 'db'),    # 'db' là tên service trong docker-compose
        'PORT': os.environ.get('DB_PORT', '3306'),
    }
}


# ==============================================
# 4. PASSWORD VALIDATION
# ==============================================

AUTH_PASSWORD_VALIDATORS = [
    { 'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator', },
    { 'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', },
    { 'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator', },
    { 'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator', },
]


# ==============================================
# 5. QUỐC TẾ HÓA (Việt Nam)
# ==============================================

LANGUAGE_CODE = 'vi'        # Tiếng Việt

TIME_ZONE = 'Asia/Ho_Chi_Minh' # Giờ Việt Nam

USE_I18N = True
USE_TZ = True


# ==============================================
# 6. STATIC & MEDIA FILES
# ==============================================

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles' # Nơi collectstatic gom file vào

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'        # Nơi lưu file upload


# ==============================================
# 7. CẤU HÌNH CORS & CSRF (Kết nối Frontend)
# ==============================================

# Lấy cấu hình từ .env, nếu không có thì dùng mặc định
cors_origins_env = os.environ.get('CORS_ALLOWED_ORIGINS')

if cors_origins_env:
    CORS_ALLOWED_ORIGINS = cors_origins_env.split(',')
else:
    CORS_ALLOWED_ORIGINS = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost",
        "http://127.0.0.1:5173",
    ]

# Cho phép gửi cookie/auth header qua CORS
CORS_ALLOW_CREDENTIALS = True

# Quan trọng cho Django 4.0+: Tin tưởng các domain này để tránh lỗi CSRF Failed
CSRF_TRUSTED_ORIGINS = CORS_ALLOWED_ORIGINS


# ==============================================
# 8. JWT CONFIGURATION (Nếu dùng simplejwt)
# ==============================================
# Lưu ý: Cần cài djangorestframework-simplejwt nếu dùng phần này
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=int(os.environ.get('JWT_ACCESS_TOKEN_EXPIRE_MINUTES', 60))),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=int(os.environ.get('JWT_REFRESH_TOKEN_EXPIRE_DAYS', 7))),
    'ROTATE_REFRESH_TOKENS': False,
    'BLACKLIST_AFTER_ROTATION': False,
    'SIGNING_KEY': SECRET_KEY,
    'ALGORITHM': 'HS256',
    'AUTH_HEADER_TYPES': ('Bearer',),
}


# ==============================================
# 9. CẤU HÌNH CKEDITOR
# ==============================================

CKEDITOR_UPLOAD_PATH = "uploads/"
CKEDITOR_IMAGE_BACKEND = "pillow"

CKEDITOR_CONFIGS = {
    'default': {
        'toolbar': 'full',
        'height': 300,
        'width': '100%',
    },
}


# ==============================================
# 10. CẤU HÌNH JAZZMIN (Admin Interface)
# ==============================================

JAZZMIN_SETTINGS = {
    "site_title": "Quản trị Trắc Nghiệm",
    "site_header": "Trắc Nghiệm AI",
    "site_brand": "Quiz Admin",
    "welcome_sign": "Chào mừng quản trị viên",
    "copyright": "Dự án cuối kỳ TTNT",
    
    # Theme giao diện (có thể đổi thành: flatly, dark, slate, cosmo...)
    "theme": "flatly", 
    "dark_mode_theme": "darkly",

    "topmenu_links": [
        {"name": "Trang chủ", "url": "admin:index", "permissions": ["auth.view_user"]},
        {"name": "Xem Website", "url": "/"},
    ],
    
    # Avatar người dùng
    "user_avatar": None,

    # Sắp xếp Menu (Cần đảm bảo tên App đúng với code của bạn)
    "order_with_respect_to": [
        "auth",
        "quiz",
        "quiz.MonHoc",
        "quiz.Chuong",
        "quiz.BaiHoc",
        "quiz.CauHoi",
    ],
}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'