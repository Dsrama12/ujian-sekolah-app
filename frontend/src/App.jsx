import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Pages - Halaman Dasar
import HomePage from './pages/HomePage';
import JoinExam from './pages/JoinExam';       
import StudentLobby from './pages/StudentLobby'; 
import ExamPage from './pages/ExamPage';       
import TeacherDashboard from './pages/TeacherDashboard'; 
import StaffLogin from './pages/StaffLogin';
import ProctorDashboard from './pages/ProctorDashboard';

// Modul Admin Baru
import AdminUserManagement from './pages/AdminUserManagement'; 
import SuperAdminDashboard from './pages/SuperAdminDashboard'; 
import AdminImport from './pages/AdminImport';
import AdminContentManagement from './pages/AdminContentManagement'; // <-- WAJIB ADA

// Security Component
import ProtectedRoute from './components/ProtectedRoute'; 


function App() {
  return (
    <Router>
      <Routes>
        
        {/* 1. HALAMAN PUBLIK & LOGIN */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login-staff" element={<StaffLogin />} />
        
        {/* 2. ALUR SISWA */}
        <Route path="/join" element={<JoinExam />} />           
        <Route path="/student-lobby" element={<StudentLobby />} /> 
        <Route path="/ujian/:examId" element={<ExamPage />} />  
        
        {/* 3. ALUR STAFF (DILINDUNGI PASSWORD) */}
        
        {/* Rute Admin/Guru (Default Dashboard) */}
        <Route 
          path="/guru" 
          element={
            <ProtectedRoute>
              <TeacherDashboard />
            </ProtectedRoute>
          } 
        /> 

        {/* Rute Admin: Modul Konten (Pembuatan Soal) */}
        <Route 
          path="/admin/content" 
          element={
            <ProtectedRoute>
              <AdminContentManagement />
            </ProtectedRoute>
          } 
        />

        {/* Rute Admin: Import Data Siswa */}
        <Route 
          path="/admin/import" 
          element={
            <ProtectedRoute>
              <AdminImport />
            </ProtectedRoute>
          } 
        />

        {/* Rute Manajemen User */}
        <Route 
          path="/admin/manage-users" 
          element={
            <ProtectedRoute>
              <AdminUserManagement /> 
            </ProtectedRoute>
          } 
        />
        
        {/* Rute Monitoring Sistem (Super Admin) */}
        <Route 
          path="/super-admin" 
          element={
            <ProtectedRoute>
              <SuperAdminDashboard /> 
            </ProtectedRoute>
          } 
        />

        {/* Rute Pengawas Ruangan */}
        <Route 
          path="/pengawas" 
          element={
            <ProtectedRoute>
              <ProctorDashboard />
            </ProtectedRoute>
          } 
        />

      </Routes>
    </Router>
  );
}

export default App;