import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function StaffLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('http://localhost:5000/api/staff-login', {
        username, password
      });

      // Simpan Data Staff & Role
      const userData = res.data.user;
      localStorage.setItem('staff_token', JSON.stringify(userData));

      // Arahkan sesuai Role
      if (userData.role === 'guru' || userData.role === 'admin') {
        navigate('/guru');
      } else if (userData.role === 'pengawas') {
        navigate('/pengawas');
      }

    } catch (err) {
      setError("Username atau Password Salah!");
    }
  };

  return (
    // STYLE UTAMA: Menggunakan position fixed agar memenuhi layar laptop/HP 100%
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      width: '100%', 
      height: '100%', 
      background: '#2c3e50', // Warna Background Gelap Elegan
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      fontFamily: 'sans-serif',
      zIndex: 1000 // Pastikan dia di atas segalanya
    }}>
      
      <div style={{ 
        background: 'white', 
        padding: '40px', 
        borderRadius: '15px', 
        width: '90%',        // Agar aman di HP
        maxWidth: '400px',   // Agar tidak terlalu lebar di Laptop
        textAlign: 'center',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)' // Efek bayangan
      }}>
        
        <div style={{fontSize:'3rem', marginBottom:'10px'}}>👨‍🏫</div>
        <h2 style={{ color: '#333', marginBottom:'20px', marginTop: 0 }}>Login Staff</h2>
        
        {error && (
          <div style={{background:'#ffebee', color:'red', padding:'10px', borderRadius:'5px', marginBottom:'15px', fontSize:'0.9rem'}}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{textAlign:'left', marginBottom:'5px', fontSize:'0.9rem', color:'#666'}}>Username</div>
          <input 
            type="text" 
            placeholder="Masukkan Username" 
            value={username} 
            onChange={e => setUsername(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ccc', borderRadius:'5px', fontSize:'1rem' }}
          />
          
          <div style={{textAlign:'left', marginBottom:'5px', fontSize:'0.9rem', color:'#666'}}>Password</div>
          <input 
            type="password" 
            placeholder="Masukkan Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '25px', border: '1px solid #ccc', borderRadius:'5px', fontSize:'1rem' }}
          />
          
          <button type="submit" style={{ width: '100%', padding: '12px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', fontSize:'1rem' }}>
            MASUK SYSTEM
          </button>
        </form>

        <button onClick={() => window.location.href='/'} style={{ marginTop:'20px', background:'none', border:'none', color:'#666', cursor:'pointer', fontSize:'0.9rem', textDecoration:'underline' }}>
            ⬅️ Kembali ke Depan
        </button>
      </div>
    </div>
  );
}