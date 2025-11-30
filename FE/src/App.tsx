import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Import các Layouts (.tsx)
import MainLayout from './layout/MainLayout';
import AuthLayout from './layout/AuthLayout';

// Import các trang (.tsx)
import Home from './pages/Home/Home'; 
import ExamList from './pages/ExamList/ExamList';
import ExamDetail from './pages/ExamDetail/ExamDetail';
import NotFound from './pages/NotFound/NotFound';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Profile from './pages/Profile/Profile';
import Analytics from './pages/Analytics/Analytics';
import About from './pages/About/About';
import Guide from './pages/Guide/Guide';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminLayout from './layout/AdminLayout';
import ManageExams from './pages/Admin/ManageExams';
import CreateExam from './pages/Admin/CreateExam';
import ManageQuestions from './pages/Admin/ManageQuestions';
import CreateQuestion from './pages/Admin/CreateQuestion';
import ManageStudents from './pages/Admin/ManageStudents';
import ManageSubjects from './pages/Admin/ManageSubjects';
import ManageSettings from './pages/Admin/ManageSettings';


const App: React.FC = () => {
  return (
    <Routes>
      {/* Các trang có Header + Footer (sử dụng MainLayout) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/exams" element={<ExamList />} />
        <Route path="/exams/:id" element={<ExamDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/about" element={<About />} />
        <Route path="/guide" element={<Guide />} />
      </Route>

      {/* Các trang quản trị (sử dụng AdminLayout) */}
      <Route path="/admin/*" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="exams" element={<ManageExams />} />
        <Route path="exams/create" element={<CreateExam />} />
        <Route path="questions" element={<ManageQuestions />} />
        <Route path="questions/create" element={<CreateQuestion />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="subjects" element={<ManageSubjects />} />
        <Route path="settings" element={<ManageSettings />} />
        {/* Thêm các route quản trị khác ở đây */}
      </Route>

      {/* Các trang không có Header/Footer (sử dụng AuthLayout) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Trang không tồn tại */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;