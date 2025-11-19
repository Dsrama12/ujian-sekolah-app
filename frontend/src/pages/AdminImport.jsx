import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function AdminImport() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Cek apakah yang login itu Admin/Guru
  const staff = JSON.parse(localStorage.getItem('staff_token'));
  if (!staff) { navigate('/login-staff'); return null; }

  const handleUpload = async () => {
    if (!file) return alert("Pilih file Excel dulu!");
    
    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setStatus('⏳ Sedang mengupload & memproses data...');

    try {
      const res = await axios.post('http://localhost:5000/api/admin/import-students', formData);
      setStatus(`✅ BERHASIL! ${res.data.message}`);
      setFile(null); // Reset file
      alert("Data siswa berhasil masuk database!");
    } catch (err) {
      console.error(err);
      setStatus(`❌ GAGAL: ${err.response?.data?.error || err.message}`);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <button onClick={() => navigate('/guru')} style={{background:'none', border:'none', cursor:'pointer', color:'#666', marginBottom:'20px'}}>
        ⬅️ Kembali ke Dashboard
      </button>

      <h1 style={{borderBottom:'2px solid #333', paddingBottom:'10px'}}>📂 Import Data Siswa</h1>
      
      <div style={{ background: '#e3f2fd', padding: '20px', borderRadius: '10px', marginBottom: '30px', border:'1px solid #bbdefb' }}>
        <h3 style={{marginTop:0, color:'#0d47a1'}}>📋 Format Excel Wajib:</h3>
        <p>Pastikan baris pertama (Header) file Excel Anda bertuliskan:</p>
        <div style={{display:'flex', gap:'10px', marginBottom:'10px'}}>
            <span style={{background:'white', padding:'5px 10px', border:'1px solid #ccc', fontWeight:'bold'}}>NISN</span>
            <span style={{background:'white', padding:'5px 10px', border:'1px solid #ccc', fontWeight:'bold'}}>Nama</span>
            <span style={{background:'white', padding:'5px 10px', border:'1px solid #ccc', fontWeight:'bold'}}>Kelas</span>
            <span style={{background:'white', padding:'5px 10px', border:'1px solid #ccc', fontWeight:'bold'}}>Ruang</span>
        </div>
        <small style={{color:'#555'}}>*Password otomatis diset: <b>123456</b></small>
      </div>

      <div style={{marginBottom:'20px'}}>
        <label style={{display:'block', marginBottom:'10px', fontWeight:'bold'}}>Pilih File (.xlsx / .xls)</label>
        <input 
            type="file" 
            accept=".xlsx, .xls" 
            onChange={e => setFile(e.target.files[0])} 
            style={{ display: 'block', padding:'10px', border:'1px solid #ccc', width:'100%', borderRadius:'5px' }}
        />
      </div>

      <button 
        onClick={handleUpload} 
        disabled={loading}
        style={{ 
            width:'100%', padding: '15px', background: loading ? '#ccc' : '#28a745', 
            color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', fontSize:'1rem'
        }}
      >
        {loading ? '⏳ MENGIMPORT...' : '📤 UPLOAD SEKARANG'}
      </button>

      <div style={{ marginTop: '30px', fontWeight: 'bold', fontSize: '1.1rem', textAlign:'center', whiteSpace:'pre-wrap' }}>
        {status}
      </div>
    </div>
  );
}