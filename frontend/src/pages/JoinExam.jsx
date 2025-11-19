import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function JoinExam() {
  const [nisn, setNisn] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // 1. Cek ke Backend
      const res = await axios.post('http://localhost:5000/api/student-login', {
        nisn, password
      });

      // 2. Simpan Data Siswa di Memori Browser (LocalStorage)
      localStorage.setItem('student_data', JSON.stringify(res.data.student));

      // 3. Pindah ke Lobby
      navigate('/student-lobby');

    } catch (err) {
      setError(err.response?.data?.error || "Login Gagal!");
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f0f2f5', fontFamily: 'sans-serif' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center', width: '100%', maxWidth: '400px' }}>
        <div style={{fontSize:'3rem', marginBottom:'10px'}}>🔐</div>
        <h2 style={{ color: '#333', marginBottom:'5px' }}>Login Siswa</h2>
        <p style={{ color: '#666', marginBottom: '25px', fontSize:'0.9rem' }}>Masuk menggunakan NISN & Password</p>
        
        {error && <div style={{background:'#ffebee', color:'red', padding:'10px', borderRadius:'5px', marginBottom:'15px', fontSize:'0.9rem'}}>{error}</div>}

        <form onSubmit={handleLogin}>
          <input 
            type="text" placeholder="NISN (Contoh: 1001)" 
            value={nisn} onChange={(e) => setNisn(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <input 
            type="password" placeholder="Password" 
            value={password} onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <button type="submit" style={{ width: '100%', padding: '12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
            MASUK
          </button>
        </form>
        
        <button onClick={() => window.location.href='/'} style={{ marginTop:'20px', background: 'transparent', border: 'none', color: '#666', cursor: 'pointer' }}>⬅️ Menu Utama</button>
      </div>
    </div>
  );
}