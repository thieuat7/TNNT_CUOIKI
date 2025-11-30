# Quiz API Documentation

## Base URL
```
http://localhost:8000/api/
```

## Authentication
Tất cả các API (trừ register và login) yêu cầu JWT token trong header:
```
Authorization: Bearer <access_token>
```

---

## 1. AUTHENTICATION APIs

### 1.1. Register
**POST** `/api/auth/register/`

**Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "hoten": "Nguyen Van A",
  "vaitro": "HocSinh"
}
```

### 1.2. Login
**POST** `/api/auth/login/`

**Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

### 1.3. Refresh Token
**POST** `/api/auth/refresh/`

**Body:**
```json
{
  "refresh_token": "..."
}
```

### 1.4. Change Password
**POST** `/api/auth/change-password/`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "old_password": "OldPassword123",
  "new_password": "NewPassword123"
}
```

### 1.5. Get Current User
**GET** `/api/auth/me/`

**Headers:** `Authorization: Bearer <token>`

---

## 2. USER APIs

### 2.1. List Users (Admin only)
**GET** `/api/users/?vaitro=HocSinh`

### 2.2. Get User Profile
**GET** `/api/users/{user_id}/`

### 2.3. Update User Profile
**PUT** `/api/users/{user_id}/update/`

**Body:**
```json
{
  "hoten": "New Name",
  "email": "newemail@example.com"
}
```

### 2.4. Delete User (Admin only)
**DELETE** `/api/users/{user_id}/delete/`

### 2.5. Get User Statistics
**GET** `/api/users/{user_id}/statistics/`

---

## 3. QUESTION APIs

### 3.1. Create Question (Admin only)
**POST** `/api/questions/`

**Body:**
```json
{
  "noidung": "Question content",
  "kynang_id": 1,
  "dokho": "TrungBinh",
  "loaikienthuc": "KhaiNiem",
  "choices": [
    {"noidung": "Answer 1", "ladapandung": true},
    {"noidung": "Answer 2", "ladapandung": false},
    {"noidung": "Answer 3", "ladapandung": false},
    {"noidung": "Answer 4", "ladapandung": false}
  ]
}
```

### 3.2. Get Question Details
**GET** `/api/questions/{question_id}/`

### 3.3. Update Question (Admin only)
**PUT** `/api/questions/{question_id}/update/`

### 3.4. Delete Question (Admin only)
**DELETE** `/api/questions/{question_id}/delete/`

### 3.5. Search Questions
**GET** `/api/questions/search/?keyword=...&kynang_id=1`

### 3.6. Get Questions by Skill
**GET** `/api/skills/{kynang_id}/questions/?dokho=TrungBinh`

### 3.7. Get Question Statistics
**GET** `/api/questions/statistics/?kynang_id=1`

---

## 4. EXAM APIs

### 4.1. List Exams
**GET** `/api/exams/?monhoc_id=TOAN10`

### 4.2. Create Exam (Admin only)
**POST** `/api/exams/create/`

**Body:**
```json
{
  "monhoc_id": "TOAN10",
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

### 4.3. Get Exam Details
**GET** `/api/exams/{exam_id}/`

### 4.4. Get Exam Questions
**GET** `/api/exams/{exam_id}/questions/`

### 4.5. Submit Exam
**POST** `/api/exams/{exam_id}/submit/`

**Body:**
```json
{
  "answers": {
    "1": 5,
    "2": 8,
    "3": 12
  },
  "thoigian_lam": 3600
}
```

### 4.6. Delete Exam (Admin only)
**DELETE** `/api/exams/{exam_id}/delete/`

### 4.7. Get Exam Statistics
**GET** `/api/exams/{exam_id}/statistics/`

### 4.8. Get Exam Results (Admin only)
**GET** `/api/exams/{exam_id}/results/?limit=20`

---

## 5. RESULT APIs

### 5.1. Get Result
**GET** `/api/results/{result_id}/`

### 5.2. Get Result Details (with answers)
**GET** `/api/results/{result_id}/details/`

### 5.3. Get User Results
**GET** `/api/users/{user_id}/results/?monhoc_id=TOAN10&limit=10`

### 5.4. Get User Statistics
**GET** `/api/users/{user_id}/statistics/`

### 5.5. Get Skill Performance
**GET** `/api/users/{user_id}/skill-performance/`

### 5.6. Get Performance Trend
**GET** `/api/users/{user_id}/performance-trend/?days=30`

### 5.7. Get Difficulty Analysis
**GET** `/api/users/{user_id}/difficulty-analysis/`

### 5.8. Compare Users (Admin only)
**POST** `/api/results/compare/`

**Body:**
```json
{
  "user_ids": [1, 2, 3]
}
```

### 5.9. Get Leaderboard
**GET** `/api/results/leaderboard/?exam_id=1&monhoc_id=TOAN10&limit=10`

### 5.10. Delete Result (Admin only)
**DELETE** `/api/results/{result_id}/delete/`

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": {...},
  "message": "Optional message"
}
```

### Error Response
```json
{
  "success": false,
  "errors": ["Error message 1", "Error message 2"]
}
```

## HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error
