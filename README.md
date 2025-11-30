# 🎓 Hệ Thống Trắc Nghiệm Thông Minh

Hệ thống trắc nghiệm trực tuyến với AI phân tích điểm yếu kiến thức, được xây dựng với Django REST Framework và React + TypeScript.

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cài đặt](#-cài-đặt)
- [Chạy ứng dụng](#-chạy-ứng-dụng)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [API Documentation](#-api-documentation)
- [Troubleshooting](#-troubleshooting)

## ✨ Tính năng

### Cho Học sinh
- 📝 Làm bài thi trắc nghiệm trực tuyến
- 📊 Xem kết quả và phân tích chi tiết
- 🎯 Phân tích điểm yếu kiến thức bằng AI
- 📈 Theo dõi tiến độ học tập
- 💡 Gợi ý câu hỏi phù hợp với năng lực

### Cho Giáo viên
- ➕ Tạo và quản lý ngân hàng câu hỏi
- 📋 Tạo đề thi tự động hoặc thủ công
- 👥 Quản lý học sinh và kết quả thi
- 📊 Thống kê và báo cáo chi tiết
- 🔍 Phân tích hiệu quả giảng dạy

### Tính năng AI
- 🤖 Phân tích điểm yếu kiến thức
- 🎯 Gợi ý câu hỏi dựa trên năng lực
- 📝 Tạo câu hỏi tự động từ nội dung

## 🛠 Công nghệ sử dụng

### Backend
- Python 3.11
- Django 4.2+
- Django REST Framework
- MySQL 8.0
- JWT Authentication
- Gunicorn

### Frontend
- React 18
- TypeScript
- Vite
- TanStack Query (React Query)
- Axios
- CSS Modules

### DevOps
- Docker & Docker Compose
- Nginx

### AI/ML
- OpenAI API
- Google Gemini API

## 💻 Yêu cầu hệ thống

- **Docker Desktop** 20.10+
- **Docker Compose** 1.29+
- **RAM**: Tối thiểu 4GB (khuyến nghị 8GB)
- **Disk**: 5GB trống
- **OS**: Windows 10/11, macOS, Linux

## 🚀 Cài đặt

### 1. Clone repository

```bash
git clone https://github.com/your-username/TTNT_CUOIKI.git
cd TTNT_CUOIKI
```

### 2. Cấu hình biến môi trường

#### 2.1. File `.env` (thư mục gốc)

```bash
cp .env.example .env
```

Chỉnh sửa file `.env`:

```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,backend

# Database
DB_NAME=quiz_db
DB_USER=root
DB_PASSWORD=your-strong-password
DB_HOST=db
DB_PORT=3306

# CORS
CORS_ALLOWED_ORIGINS=http://localhost,http://localhost:80

# JWT
JWT_SECRET_KEY=your-jwt-secret-key
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
JWT_REFRESH_TOKEN_EXPIRE_DAYS=7

# AI Keys (Optional)
OPENAI_API_KEY=your-openai-key
GEMINI_API_KEY=your-gemini-key

# URLs
FRONTEND_URL=http://localhost
BACKEND_URL=http://localhost:8000
```

#### 2.2. File `BE/.env`

```bash
cp BE/.env.example BE/.env
```

Cập nhật các giá trị tương tự như file `.env` ở trên.

### 3. Tạo Secret Keys

**Django SECRET_KEY:**
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

**JWT SECRET_KEY:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## 🐳 Chạy ứng dụng

### Sử dụng Docker (Khuyến nghị)

#### 1. Build và start containers

```bash
docker-compose up -d --build
```

#### 2. Kiểm tra logs

```bash
# Tất cả services
docker-compose logs -f

# Chỉ backend
docker-compose logs -f backend

# Chỉ database
docker-compose logs -f db
```

#### 3. Chạy migrations (lần đầu tiên)

```bash
docker-compose exec backend python manage.py migrate
```

#### 4. Tạo superuser

```bash
docker-compose exec backend python manage.py createsuperuser
```

#### 5. Truy cập ứng dụng

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **Django Admin**: http://localhost:8000/admin

### Chạy môi trường Development (Không dùng Docker)

#### Backend

```bash
cd BE

# Tạo virtual environment
python -m venv venv

# Kích hoạt virtual environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt

# Chạy migrations
python manage.py migrate

# Tạo superuser
python manage.py createsuperuser

# Chạy server
python manage.py runserver
```

#### Frontend

```bash
cd FE

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

Truy cập: http://localhost:5173

## 📁 Cấu trúc dự án

```
TTNT_CUOIKI/
├── BE/                          # Backend Django
│   ├── backend/                 # Django project settings
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── quiz/                    # Main app
│   │   ├── api/                 # API endpoints
│   │   ├── models/              # Database models
│   │   ├── services/            # Business logic
│   │   └── utils/               # Helper functions
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
│
├── FE/                          # Frontend React
│   ├── src/
│   │   ├── api/                 # API clients
│   │   ├── components/          # React components
│   │   ├── hooks/               # Custom hooks
│   │   ├── pages/               # Page components
│   │   ├── types/               # TypeScript types
│   │   └── utils/               # Utilities
│   ├── nginx/
│   │   └── default.conf         # Nginx config
│   ├── package.json
│   ├── Dockerfile
│   └── vite.config.ts
│
├── db/
│   └── database.sql             # Database initialization
│
├── docker-compose.yml
├── .env
└── README.md
```

## 📚 API Documentation

### Authentication

#### Đăng ký
```http
POST /api/auth/register/
Content-Type: application/json

{
  "username": "student01",
  "email": "student@example.com",
  "password": "SecurePass123",
  "full_name": "Nguyen Van A",
  "role": "student"
}
```

#### Đăng nhập
```http
POST /api/auth/login/
Content-Type: application/json

{
  "username": "student01",
  "password": "SecurePass123"
}

Response:
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "student01",
    "role": "student"
  }
}
```

### Exams

#### Lấy danh sách đề thi
```http
GET /api/exams/
Authorization: Bearer {access_token}
```

#### Lấy chi tiết đề thi
```http
GET /api/exams/{exam_id}/
Authorization: Bearer {access_token}
```

#### Nộp bài thi
```http
POST /api/exams/{exam_id}/submit/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "answers": [
    {
      "question_id": 1,
      "selected_option": "A"
    }
  ]
}
```

Xem chi tiết tại: [API_DOCUMENTATION.md](BE/API_DOCUMENTATION.md)

## 🔧 Quản lý Docker

### Dừng containers
```bash
docker-compose down
```

### Xóa volumes (reset database)
```bash
docker-compose down -v
```

### Rebuild sau khi thay đổi code
```bash
docker-compose up -d --build
```

### Xem logs realtime
```bash
docker-compose logs -f backend
```

### Vào container
```bash
# Backend
docker-compose exec backend bash

# Database
docker-compose exec db mysql -u root -p quiz_db
```

## 🐛 Troubleshooting

### Lỗi: Port already in use

```bash
# Kiểm tra port đang sử dụng
netstat -ano | findstr :80
netstat -ano | findstr :8000
netstat -ano | findstr :3306

# Dừng process hoặc đổi port trong docker-compose.yml
```

### Lỗi: Cannot connect to database

```bash
# Kiểm tra MySQL đã khởi động chưa
docker-compose logs db

# Chờ MySQL sẵn sàng
docker-compose exec db mysqladmin ping -h localhost

# Reset database
docker-compose down -v
docker-compose up -d
```

### Lỗi: Frontend không gọi được API

1. Kiểm tra `VITE_API_URL` trong `FE/.env.local`:
```env
VITE_API_URL=http://localhost:8000
```

2. Kiểm tra CORS trong `BE/.env`:
```env
CORS_ALLOWED_ORIGINS=http://localhost,http://localhost:5173
```

### Lỗi: Migrations failed

```bash
# Xóa migrations cũ (BE CAREFUL!)
docker-compose exec backend find . -path "*/migrations/*.py" -not -name "__init__.py" -delete

# Tạo migrations mới
docker-compose exec backend python manage.py makemigrations
docker-compose exec backend python manage.py migrate
```

## 📝 Development Workflow

### 1. Tạo branch mới
```bash
git checkout -b feature/ten-tinh-nang
```

### 2. Phát triển tính năng

```bash
# Backend
cd BE
python manage.py makemigrations
python manage.py migrate
python manage.py test

# Frontend
cd FE
npm run dev
npm run build
```

### 3. Commit và push

```bash
git add .
git commit -m "feat: thêm tính năng xyz"
git push origin feature/ten-tinh-nang
```

## 🤝 Contributing

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Nhóm Sinh Viên TTNT** - *Initial work*

## 🙏 Acknowledgments

- Django Documentation
- React Documentation
- Docker Documentation
- Stack Overflow Community

---

**📧 Contact**: your-email@example.com

**🌐 Website**: https://your-website.com