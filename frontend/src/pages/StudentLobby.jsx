import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas'; 
import { supabase } from '../supabaseClient';

export default function StudentLobby() {
  const navigate = useNavigate();
  const sigCanvas = useRef({}); 
  
  const [student, setStudent] = useState(null);
  const [examIdInput, setExamIdInput] = useState(''); // Kita akan sembunyikan input ini
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 1. Cek apakah siswa sudah login?
  useEffect(() => {
    const data = localStorage.getItem('student_data');
    if (!data) {
      alert("Silakan login dulu!");
      navigate('/join');
    } else {
      setStudent(JSON.parse(data));
      // TEMPORARY: Ambil ID Ujian dari DB terakhir dibuat untuk testing (Nanti dihapus)
      fetchLatestExamId(); 
    }
  }, []);
  
  // Fungsi sementara untuk mendapatkan ID Ujian terbaru (agar bisa dites)
  const fetchLatestExamId = async () => {
      try {
          const { data, error } = await supabase.from('exams').select('id').order('created_at', {ascending:false}).limit(1).single();
          if (error) throw error;
          setExamIdInput(data.id); // Simpan UUID ujian terakhir di state
      } catch (e) {
          setError('Gagal mengambil data ujian terbaru. Buat ujian dulu di Dashboard Admin.');
      }
  }


  // 2. Fungsi Validasi Token & Masuk Ujian
  const handleEnterExam = async () => {
    if (!examIdInput) {
        alert("Sistem belum menemukan ID ujian aktif. Silakan buat ujian baru dulu.");
        return;
    }
    if (!tokenInput) return alert("Token Ujian wajib diisi!");
    if (sigCanvas.current.isEmpty()) return alert("Tanda tangan wajib diisi!");

    setLoading(true);
    setError('');

    try {
      // A. Cek ke Database: Apakah ID Ujian dan Token cocok?
      // Kita akan cek tokennya di sini untuk validasi, tapi logicnya sama seperti login
      const { data: exam, error: dbError } = await supabase
        .from('exams')
        .select('token')
        .eq('id', examIdInput)
        .single();
        
      if (dbError || !exam || !exam.token) {
        setError("Ujian tidak ditemukan atau Token belum di-set di database!");
        setLoading(false);
        return;
      }

      // B. Cek Token (Case Insensitive)
      if (tokenInput.toUpperCase() !== exam.token.toUpperCase()) {
        alert("TOKEN SALAH! Silakan tanya pengawas.");
        setLoading(false);
        return;
      }

      // C. Simpan TTD ke LocalStorage (untuk dikirim nanti saat submit)
      const signatureData = sigCanvas.current.getTrimmedCanvas().toDataURL('image/png');
      localStorage.setItem('student_signature', signatureData);

      // D. Berhasil! Masuk ke Halaman Soal
      navigate(`/ujian/${examIdInput}`);

    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan sistem saat validasi.");
      setLoading(false);
    }
  };

  const clearSignature = () => sigCanvas.current.clear();
  const handleLogout = () => { localStorage.removeItem('student_data'); navigate('/'); };


  if (!student) return null; // Sedang redirect ke login


  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f8', display: 'flex', justifyContent: 'center', alignItems: 'center', padding:'20px', fontFamily: 'sans-serif' }}>
      
      <div style={{ background: 'white', width: '100%', maxWidth: '500px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', overflow:'hidden' }}>
        
        {/* HEADER KARTU */}
        <div style={{ background: '#2c3e50', color: 'white', padding: '20px', textAlign: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>KARTU PESERTA UJIAN</h2>
          <p style={{ margin: '5px 0 0', opacity: 0.8, fontSize:'0.9rem' }}>Verifikasi Data Diri - Ujian Aktif: {examIdInput ? '✅ ' + examIdInput.slice(0, 8) + '...' : '❌ Mencari...'}</p>
        </div>

        <div style={{ padding: '30px' }}>
          
          {/* 1. DATA OTOMATIS DARI LOGIN */}
          <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontSize:'0.9rem' }}>
            <table style={{ width: '100%' }}>
              <tbody>
                <tr><td style={{color:'#666'}}>Nama</td><td>: <b>{student.name}</b></td></tr>
                <tr><td style={{color:'#666'}}>NISN</td><td>: {student.nisn}</td></tr>
                <tr><td style={{color:'#666'}}>Kelas Asal</td><td>: {student.kelas_asal}</td></tr>
                <tr><td style={{color:'#666'}}>Ruang Ujian</td><td>: <b>{student.ruang_ujian}</b></td></tr>
              </tbody>
            </table>
          </div>

          {error && <div style={{background:'#ffebee', color:'red', padding:'10px', borderRadius:'5px', marginBottom:'15px', fontSize:'0.9rem'}}>⚠️ {error}</div>}


          {/* 2. INPUT TOKEN (SINGLE INPUT) */}
          <div style={{ marginBottom: '20px', marginTop:'20px' }}>
             <label style={{display:'block', fontSize:'0.85rem', color:'#333', marginBottom:'5px'}}>Masukkan Token Ujian:</label>
            <input 
              type="text" placeholder="CONTOH: MTK-9A" 
              value={tokenInput} onChange={e => setTokenInput(e.target.value)}
              style={{ width: '100%', padding: '12px', border: '2px solid #28a745', borderRadius: '5px', textTransform:'uppercase', fontWeight:'bold', letterSpacing:'1px', fontSize:'1.1rem' }}
            />
          </div>

          {/* 3. TANDA TANGAN */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{display:'block', fontSize:'0.85rem', color:'#666', marginBottom:'5px'}}>Tanda Tangan Peserta (Wajib Absensi)</label>
            <div style={{ border: '1px dashed #999', borderRadius: '5px', height: '100px', position:'relative', marginBottom:'5px' }}>
              <SignatureCanvas 
                ref={sigCanvas} 
                penColor="black"
                canvasProps={{ width: 440, height: 100, className: 'sigCanvas' }} 
              />
              <button type="button" onClick={clearSignature} style={{ position:'absolute', top:'5px', right:'5px', fontSize:'0.8rem', padding:'2px 5px', cursor:'pointer', background:'#eee', border:'none', borderRadius:'3px' }}>Ulangi</button>
            </div>
          </div>

          {/* TOMBOL MULAI */}
          <button 
            onClick={handleEnterExam} 
            disabled={loading || !examIdInput}
            style={{ width: '100%', padding: '15px', background: loading ? '#ccc' : '#007bff', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Memeriksa...' : 'VALIDASI & MULAI UJIAN 🚀'}
          </button>
          
          <button onClick={handleLogout} style={{ marginTop: '15px', background: 'transparent', border: 'none', color: '#dc3545', cursor: 'pointer' }}>
            ⬅️ Batalkan & Logout
          </button>

        </div>
      </div>
    </div>
  );
}