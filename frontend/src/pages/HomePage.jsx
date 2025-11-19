import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  // Style untuk Kartu Role
  const cardStyle = {
    background: 'white', 
    padding: '30px', 
    borderRadius: '15px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)', 
    width: '220px', 
    textAlign: 'center',
    textDecoration: 'none', 
    color: '#333', 
    transition: 'all 0.3s ease', 
    cursor: 'pointer',
    border: '1px solid #eee',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  };

  // Efek Hover (Animasi dikit biar keren)
  const handleMouseEnter = (e) => {
    e.currentTarget.style.transform = 'translateY(-10px)';
    e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.2)';
  };
  const handleMouseLeave = (e) => {
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', // Warna Background Elegan
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: '20px'
    }}>
      
      {/* JUDUL APLIKASI */}
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <h1 style={{ fontSize: '3.5rem', margin: '0 0 10px 0', color: '#2c3e50', fontWeight:'800' }}>
          🎓 SEKOLAH APP
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#555', letterSpacing:'1px' }}>
          Sistem Ujian Sekolah Berbasis Komputer
        </p>
      </div>

      {/* CONTAINER 4 ROLE */}
      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center', maxWidth:'1200px' }}>
        
        {/* 1. ROLE ADMIN -> Ke Login Staff */}
        <Link to="/login-staff" style={cardStyle} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          <div style={{ fontSize: '4rem', marginBottom:'10px' }}>🛠️</div>
          <h3 style={{ margin: '10px 0', color:'#e74c3c' }}>ADMIN</h3>
          <p style={{ fontSize:'0.9rem', color:'#777' }}>Login Administrator</p>
        </Link>

        {/* 2. ROLE GURU -> Ke Login Staff */}
        <Link to="/login-staff" style={cardStyle} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          <div style={{ fontSize: '4rem', marginBottom:'10px' }}>👨‍🏫</div>
          <h3 style={{ margin: '10px 0', color:'#27ae60' }}>GURU</h3>
          <p style={{ fontSize:'0.9rem', color:'#777' }}>Login Guru</p>
        </Link>

        {/* 3. ROLE PENGAWAS -> Ke Login Staff */}
        <Link to="/login-staff" style={cardStyle} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          <div style={{ fontSize: '4rem', marginBottom:'10px' }}>👀</div>
          <h3 style={{ margin: '10px 0', color:'#f39c12' }}>PENGAWAS</h3>
          <p style={{ fontSize:'0.9rem', color:'#777' }}>Login Pengawas</p>
        </Link>

        {/* 4. ROLE SISWA -> Ke Login Siswa */}
        <Link to="/join" style={cardStyle} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          <div style={{ fontSize: '4rem', marginBottom:'10px' }}>🎓</div>
          <h3 style={{ margin: '10px 0', color:'#2980b9' }}>SISWA</h3>
          <p style={{ fontSize:'0.9rem', color:'#777' }}>Masuk ke Ruang Ujian</p>
        </Link>

      </div>

      <footer style={{ marginTop: '80px', color: '#777', fontSize:'0.9rem' }}>
        &copy; 2024 Sistem Ujian Sekolah Terpadu
      </footer>
    </div>
  );
}