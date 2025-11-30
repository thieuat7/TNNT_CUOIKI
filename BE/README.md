# Quiz Management System - Backend API

## Overview
Backend API cho hệ thống quản lý thi trắc nghiệm thông minh.

## Tech Stack
- **Framework**: Django 4.2+
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **API Style**: RESTful

## Features
- ✅ User authentication & authorization
- ✅ Question bank management
- ✅ Intelligent exam generation
- ✅ Exam submission & grading
- ✅ Performance analytics
- ✅ Leaderboard & statistics

## Installation

### 1. Clone repository
```bash
git clone <repository-url>
cd BE
```

### 2. Create virtual environment
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 5. Run migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Create superuser
```bash
python manage.py createsuperuser
```

### 7. Run development server
```bash
python manage.py runserver
```

API will be available at: `http://localhost:8000/api/`

## API Documentation

### Base URL
```
http://localhost:8000/api/
```

### Authentication
All endpoints (except `/auth/register/` and `/auth/login/`) require JWT authentication:
```
Authorization: Bearer <access_token>
```

### Endpoints

#### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login
- `POST /api/auth/refresh/` - Refresh access token
- `POST /api/auth/change-password/` - Change password
- `GET /api/auth/me/` - Get current user info

#### Users
- `GET /api/users/` - List all users (admin)
- `GET /api/users/{id}/` - Get user profile
- `PUT /api/users/{id}/update/` - Update user profile
- `DELETE /api/users/{id}/delete/` - Delete user (admin)

#### Questions
- `POST /api/questions/` - Create question (admin)
- `GET /api/questions/{id}/` - Get question details
- `PUT /api/questions/{id}/update/` - Update question (admin)
- `DELETE /api/questions/{id}/delete/` - Delete question (admin)
- `GET /api/questions/search/` - Search questions

#### Exams
- `GET /api/exams/` - List all exams
- `POST /api/exams/create/` - Create exam (admin)
- `GET /api/exams/{id}/` - Get exam details
- `GET /api/exams/{id}/questions/` - Get exam questions
- `POST /api/exams/{id}/submit/` - Submit exam answers
- `DELETE /api/exams/{id}/delete/` - Delete exam (admin)

#### Results
- `GET /api/results/{id}/` - Get result
- `GET /api/results/{id}/details/` - Get detailed result
- `GET /api/users/{id}/results/` - Get user results
- `GET /api/results/leaderboard/` - Get leaderboard
- `DELETE /api/results/{id}/delete/` - Delete result (admin)

For detailed API documentation, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

## Project Structure
```
BE/
├── backend/              # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── quiz/                 # Main application
│   ├── models/          # Database models
│   ├── services/        # Business logic
│   ├── api/             # API endpoints
│   ├── utils/           # Utility functions
│   ├── admin.py
│   └── urls.py
├── media/               # User uploaded files
├── staticfiles/         # Static files
├── manage.py
└── requirements.txt
```

## Testing
```bash
python manage.py test quiz
```

## Admin Panel
Access at: `http://localhost:8000/admin/`

## Contributing
1. Create feature branch
2. Make changes
3. Run tests
4. Submit pull request

## License
MIT
