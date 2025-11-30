# Quiz System API Reference

## Base URL
```
http://localhost:8000/api/
```

## Authentication
Tất cả endpoints (trừ `/auth/register` và `/auth/login`) yêu cầu JWT token:
```
Authorization: Bearer <access_token>
```

---

## 1. AUTHENTICATION

### 1.1 Register
**POST** `/auth/register/`

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "Password123",
  "fullName": "Nguyen Van A",
  "role": "Student"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "user": {
    "id": 1,
    "email": "student@example.com",
    "fullName": "Nguyen Van A",
    "role": "Student"
  },
  "tokens": {
    "access_token": "eyJ0eXAi...",
    "refresh_token": "eyJ0eXAi...",
    "token_type": "Bearer"
  }
}
```

### 1.2 Login
**POST** `/auth/login/`

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "Password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "user": {
    "id": 1,
    "email": "student@example.com",
    "fullName": "Nguyen Van A",
    "role": "Student"
  },
  "tokens": {
    "access_token": "eyJ0eXAi...",
    "refresh_token": "eyJ0eXAi...",
    "token_type": "Bearer"
  }
}
```

### 1.3 Refresh Token
**POST** `/auth/refresh/`

**Request Body:**
```json
{
  "refresh_token": "eyJ0eXAi..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "access_token": "eyJ0eXAi...",
  "token_type": "Bearer"
}
```

### 1.4 Change Password
**POST** `/auth/change-password/`
**Auth Required:** Yes

**Request Body:**
```json
{
  "old_password": "OldPassword123",
  "new_password": "NewPassword456"
}
```

### 1.5 Get Current User
**GET** `/auth/me/`
**Auth Required:** Yes

**Response:** `200 OK`
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "student@example.com",
    "fullName": "Nguyen Van A",
    "role": "Student",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

## 2. SUBJECTS (Môn học)

### 2.1 List Subjects
**GET** `/monhoc/`
**Auth Required:** Yes

**Response:** `200 OK`
```json
{
  "success": true,
  "subjects": [
    {
      "id": "MATH10",
      "name": "Toán 10",
      "description": "Môn toán lớp 10"
    }
  ],
  "total": 1
}
```

### 2.2 Create Subject (Admin only)
**POST** `/monhoc/create/`
**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "subjectId": "MATH10",
  "subjectName": "Toán 10",
  "description": "Môn toán lớp 10"
}
```

### 2.3 Get Subject
**GET** `/monhoc/{subjectId}/`

### 2.4 Update Subject (Admin only)
**PUT** `/monhoc/{subjectId}/update/`

### 2.5 Delete Subject (Admin only)
**DELETE** `/monhoc/{subjectId}/delete/`

### 2.6 Get Subject Hierarchy
**GET** `/monhoc/{subjectId}/hierarchy/`

**Response:** `200 OK`
```json
{
  "success": true,
  "hierarchy": {
    "monhoc": {
      "id": "MATH10",
      "ten": "Toán 10",
      "mota": "Môn toán lớp 10"
    },
    "chuongs": [
      {
        "id": "C01",
        "ten": "Chương 1",
        "baihocs": [
          {
            "id": "L01",
            "ten": "Bài 1",
            "kynangs": [
              {
                "id": 1,
                "ten": "Hiểu khái niệm"
              }
            ]
          }
        ]
      }
    ]
  }
}
```

---

## 3. CHAPTERS (Chương)

### 3.1 List Chapters
**GET** `/chuong/?monhoc_id=MATH10`

### 3.2 Create Chapter (Admin only)
**POST** `/chuong/create/`

**Request Body:**
```json
{
  "id_chuong": "C01",
  "tenchuong": "Chương 1: Mệnh đề",
  "monhoc_id": "MATH10"
}
```

### 3.3 Get Chapter
**GET** `/chuong/{chapterId}/`

### 3.4 Update Chapter (Admin only)
**PUT** `/chuong/{chapterId}/update/`

### 3.5 Delete Chapter (Admin only)
**DELETE** `/chuong/{chapterId}/delete/`

---

## 4. LESSONS (Bài học)

### 4.1 List Lessons
**GET** `/baihoc/?chuong_id=C01`

### 4.2 Create Lesson (Admin only)
**POST** `/baihoc/create/`

**Request Body:**
```json
{
  "id_baihoc": "L01",
  "tenbaihoc": "Bài 1: Mệnh đề",
  "chuong_id": "C01"
}
```

---

## 5. SKILLS (Kỹ năng)

### 5.1 List Skills
**GET** `/kynang/?baihoc_id=L01`

### 5.2 Create Skill (Admin only)
**POST** `/kynang/create/`

**Request Body:**
```json
{
  "tenkynang": "Hiểu khái niệm mệnh đề",
  "baihoc_id": "L01"
}
```

---

## 6. QUESTIONS (Câu hỏi)

### 6.1 Create Question (Admin only)
**POST** `/questions/`

**Request Body:**
```json
{
  "content": "Mệnh đề nào sau đây đúng?",
  "skillId": 1,
  "difficulty": "TrungBinh",
  "knowledgeType": "KhaiNiem",
  "choices": [
    {
      "noidung": "2 + 2 = 4",
      "ladapandung": true
    },
    {
      "noidung": "2 + 2 = 5",
      "ladapandung": false
    },
    {
      "noidung": "2 + 2 = 3",
      "ladapandung": false
    },
    {
      "noidung": "2 + 2 = 6",
      "ladapandung": false
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Tạo câu hỏi thành công",
  "question": {
    "id": 1,
    "content": "Mệnh đề nào sau đây đúng?"
  }
}
```

### 6.2 Get Question
**GET** `/questions/{questionId}/`

### 6.3 Update Question (Admin only)
**PUT** `/questions/{questionId}/update/`

### 6.4 Delete Question (Admin only)
**DELETE** `/questions/{questionId}/delete/`

### 6.5 Search Questions
**GET** `/questions/search/?keyword=mệnh đề&kynang_id=1`

### 6.6 Get Questions by Skill
**GET** `/skills/{skillId}/questions/?dokho=TrungBinh`

### 6.7 Get Question Statistics
**GET** `/questions/statistics/?kynang_id=1`

**Response:** `200 OK`
```json
{
  "success": true,
  "statistics": {
    "total_questions": 20,
    "by_difficulty": {
      "De": 5,
      "TrungBinh": 10,
      "Kho": 5
    },
    "by_knowledge_type": {
      "KhaiNiem": 8,
      "DinhLy": 4,
      "TinhChat": 4,
      "DangBaiTap": 4
    }
  }
}
```

---

## 7. EXAMS (Đề thi)

### 7.1 List Exams
**GET** `/exams/?subjectId=MATH10`

**Response:** `200 OK`
```json
{
  "success": true,
  "exams": [
    {
      "id": 1,
      "name": "Đề thi giữa kỳ",
      "timeLimit": 60,
      "createdAt": "2024-01-01T00:00:00Z",
      "subject": "Toán 10"
    }
  ],
  "total": 1
}
```

### 7.2 Create Exam (Admin only)
**POST** `/exams/create/`

**Request Body:**
```json
{
  "monhoc_id": "MATH10",
  "tende": "Đề thi giữa kỳ",
  "thoigian_phut": 60,
  "cau_truc": {
    "dokho": {
      "De": 5,
      "TrungBinh": 10,
      "Kho": 5
    }
  }
}
```

**Or by skills:**
```json
{
  "monhoc_id": "MATH10",
  "tende": "Đề thi giữa kỳ",
  "thoigian_phut": 60,
  "cau_truc": {
    "kynang_1": {"De": 2, "TrungBinh": 3, "Kho": 1},
    "kynang_2": {"De": 1, "TrungBinh": 2, "Kho": 2}
  }
}
```

### 7.3 Get Exam
**GET** `/exams/{examId}/`

### 7.4 Get Exam Questions
**GET** `/exams/{examId}/questions/`

**Response:** `200 OK`
```json
{
  "success": true,
  "questions": [
    {
      "id": 1,
      "noidung": "Mệnh đề nào sau đây đúng?",
      "dokho": "TrungBinh",
      "loaikienthuc": "KhaiNiem",
      "thutu": 1,
      "choices": [
        {
          "id": 1,
          "noidung": "2 + 2 = 4"
        },
        {
          "id": 2,
          "noidung": "2 + 2 = 5"
        }
      ]
    }
  ],
  "total": 20
}
```

### 7.5 Submit Exam
**POST** `/exams/{examId}/submit/`

**Request Body:**
```json
{
  "answers": {
    "1": 1,
    "2": 5,
    "3": 9
  },
  "thoigian_lam": 3600
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "result": {
    "id_ketqua": 1,
    "diem": 8.5,
    "correct_count": 17,
    "total_questions": 20,
    "thoigian_lam": 3600
  }
}
```

### 7.6 Delete Exam (Admin only)
**DELETE** `/exams/{examId}/delete/`

### 7.7 Get Exam Statistics
**GET** `/exams/{examId}/statistics/`

**Response:** `200 OK`
```json
{
  "success": true,
  "statistics": {
    "examId": 1,
    "examName": "Đề thi giữa kỳ",
    "totalAttempts": 50,
    "statistics": {
      "averageScore": 7.5,
      "highestScore": 10,
      "lowestScore": 4.5,
      "averageTime": 3200,
      "scoreDistribution": {
        "0-2": 0,
        "2-4": 2,
        "4-6": 8,
        "6-8": 20,
        "8-10": 20
      }
    }
  }
}
```

---

## 8. RESULTS (Kết quả)

### 8.1 Get Result
**GET** `/results/{resultId}/`

### 8.2 Get Result Details
**GET** `/results/{resultId}/details/`

**Response:** `200 OK`
```json
{
  "success": true,
  "result": {
    "id": 1,
    "score": 8.5,
    "timeTaken": 3600,
    "completedAt": "2024-01-01T12:00:00Z",
    "correctCount": 17,
    "totalQuestions": 20,
    "percentage": 85,
    "exam": {
      "id": 1,
      "name": "Đề thi giữa kỳ",
      "timeLimit": 60,
      "subject": "Toán 10"
    },
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "student@example.com"
    },
    "questions": [
      {
        "question": {
          "id": 1,
          "content": "Mệnh đề nào sau đây đúng?",
          "difficulty": "TrungBinh",
          "knowledgeType": "KhaiNiem",
          "skillName": "Hiểu khái niệm"
        },
        "allChoices": [...],
        "userAnswer": {
          "id": 1,
          "content": "2 + 2 = 4"
        },
        "correctAnswer": {
          "id": 1,
          "content": "2 + 2 = 4"
        },
        "isCorrect": true
      }
    ]
  }
}
```

### 8.3 Get User Results
**GET** `/users/{userId}/results/?monhoc_id=MATH10&limit=10`

### 8.4 Get Exam Results (Admin only)
**GET** `/exams/{examId}/results/?limit=20`

### 8.5 Get User Statistics
**GET** `/users/{userId}/statistics/`

**Response:** `200 OK`
```json
{
  "success": true,
  "statistics": {
    "totalExams": 10,
    "averageScore": 7.8,
    "highestScore": 9.5,
    "lowestScore": 6.0,
    "averageTime": 3200,
    "bySubject": [
      {
        "subject": "Toán 10",
        "totalExams": 5,
        "averageScore": 8.2,
        "highestScore": 9.5,
        "lowestScore": 7.0
      }
    ]
  }
}
```

### 8.6 Get Skill Performance
**GET** `/users/{userId}/skill-performance/`

### 8.7 Get Performance Trend
**GET** `/users/{userId}/performance-trend/?days=30`

### 8.8 Get Difficulty Analysis
**GET** `/users/{userId}/difficulty-analysis/`

**Response:** `200 OK`
```json
{
  "success": true,
  "difficulty_analysis": {
    "Easy": {
      "totalQuestions": 20,
      "correctAnswers": 18,
      "accuracy": 90.0
    },
    "Medium": {
      "totalQuestions": 30,
      "correctAnswers": 24,
      "accuracy": 80.0
    },
    "Hard": {
      "totalQuestions": 10,
      "correctAnswers": 6,
      "accuracy": 60.0
    }
  }
}
```

### 8.9 Compare Users (Admin only)
**POST** `/results/compare/`

**Request Body:**
```json
{
  "user_ids": [1, 2, 3]
}
```

### 8.10 Get Leaderboard
**GET** `/results/leaderboard/?exam_id=1&monhoc_id=MATH10&limit=10`

**Response:** `200 OK`
```json
{
  "success": true,
  "leaderboard": [
    {
      "rank": 1,
      "user": {
        "id": 5,
        "fullName": "Nguyen Van A",
        "email": "a@example.com"
      },
      "bestScore": 9.8,
      "totalAttempts": 3
    }
  ]
}
```

### 8.11 Delete Result (Admin only)
**DELETE** `/results/{resultId}/delete/`

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "errors": ["Validation error message"]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "errors": ["Token hết hạn hoặc không hợp lệ"]
}
```

### 403 Forbidden
```json
{
  "success": false,
  "errors": ["Bạn không có quyền truy cập"]
}
```

### 404 Not Found
```json
{
  "success": false,
  "errors": ["Resource không tồn tại"]
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "errors": ["Internal server error message"]
}
```

---

## Data Types & Enums

### Difficulty Levels
- `De` - Dễ (Easy)
- `TrungBinh` - Trung bình (Medium)
- `Kho` - Khó (Hard)

### Knowledge Types
- `KhaiNiem` - Khái niệm (Concept)
- `DinhLy` - Định lý (Theorem)
- `TinhChat` - Tính chất (Property)
- `DangBaiTap` - Dạng bài tập (Exercise Type)

### User Roles
- `Student` - Học sinh
- `Admin` - Quản trị viên

---

## Rate Limiting
- 100 requests per minute per IP
- 1000 requests per hour per user

## Pagination
Use `limit` and `offset` query parameters:
```
GET /api/questions/?limit=20&offset=40
```
