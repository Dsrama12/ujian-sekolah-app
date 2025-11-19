import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function ProctorDashboard() {
  const [exams, setExams] = useState([]); // List semua ujian yang tersedia
  const [selectedExamId, setSelectedExamId] = useState(null); // Ujian yang sedang dimonitor
  const [roomName, setRoomName] = useState('');
  const [students, setStudents] = useState([]);
  const [examToken, setExamToken] = useState('...');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const staff = JSON.parse(localStorage.getItem('staff_token'));

  // 1. Initial Load: Cek Keamanan & Ambil Daftar Ujian
  useEffect(() => {
    if (!staff || staff.role !== 'pengawas') {
      alert("Akses ditolak! Khusus Pengawas.");
      navigate('/login-staff');
      return;
    }
    
    // Ambil semua daftar ujian yang sudah dibuat (reusing /api/exams)
    axios.get('http://localhost:5000/api/exams')
        .then(res => setExams(res.data))
        .catch(err => console.error("Gagal ambil list ujian:", err));
    
    setLoading(false);
  }, []);
  
  // 2. Fetch Siswa & Monitoring (Berjalan HANYA saat Ujian dipilih)
  useEffect(() => {
    if (!selectedExamId) return; // Jangan jalankan jika belum ada pilihan

    const fetchMonitoring = async () => {
        try {
            // Memanggil API Monitoring dengan menyertakan examId (req.query)
            const res = await axios.get(`http://localhost:5000/api/proctor/monitoring?examId=${selectedExamId}`);
            
            setRoomName(res.data.assigned_room); 
            setStudents(res.data.students);
            setExamToken(res.data.active_token || 'N/A');
        } catch (err) {
            console.error("Monitoring Error:", err);
            if (err.response && err.response.status === 403) alert("Anda belum ditugaskan di ruangan manapun oleh Admin.");
        }
    };
    
    fetchMonitoring();
    
    // AUTO REFRESH SETIAP 5 DETIK
    const interval = setInterval(fetchMonitoring, 5000); 
    return () => clearInterval(interval);
  }, [selectedExamId]); // Refresh saat ID Ujian berubah

  const handleReset = async (studentName, studentNisn) => {
      if(!window.confirm(`Yakin reset ujian untuk ${studentName}? Data jawaban akan hilang.`)) return;
      try {
          // Note: API reset belum diimplementasikan, ini hanya mock
          await axios.post('http://localhost:5000/api/proctor/reset', { nisn: studentNisn });
          alert("Berhasil di-reset. Siswa bisa login ulang.");
          
          // Refresh data setelah reset
          const res = await axios.get(`http://localhost:5000/api/proctor/monitoring?examId=${selectedExamId}`);
          setStudents(res.data.students);
      } catch (err) {
          alert("Gagal reset.");
      }
  };

  const handleLogout = () => {
      localStorage.removeItem('staff_token');
      navigate('/');
  };

  if (!staff) return null;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* HEADER DASHBOARD */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'#2c3e50', color:'white', padding:'20px', borderRadius:'10px', marginBottom:'20px' }}>
        <div>
            <h2 style={{margin:0}}>👮‍♂️ PANEL PENGAWAS</h2>
            <div style={{fontSize:'1.2rem', marginTop:'5px'}}>Lokasi: <b>{roomName || 'Memuat...'}</b></div>
        </div>
        <div style={{textAlign:'right'}}>
            <div style={{fontSize:'0.9rem', opacity:0.8}}>TOKEN UJIAN AKTIF</div>
            <div style={{fontSize:'2rem', fontWeight:'bold', color:'#f1c40f', letterSpacing:'2px'}}>{examToken || 'PILIH UJIAN'}</div>
        </div>
      </div>

      {/* TAMPILAN UTAMA (List Ujian di Kiri, Hasil di Kanan) */}
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        
        {/* KOLOM KIRI: DAFTAR UJIAN YANG BISA DIAMBIL */}
        <div style={{ flex: 1, borderRight: '1px solid #ddd', paddingRight: '20px' }}>
          <h3>📂 Pilih Ujian Aktif</h3>
          {exams.length === 0 && <p style={{color:'red'}}>Belum ada ujian yang dibuat.</p>}
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {exams.map(exam => (
              <li key={exam.id} style={{ marginBottom: '10px' }}>
                <button 
                  onClick={() => setSelectedExamId(exam.id)}
                  style={{ 
                    width: '100%', padding: '15px 10px', textAlign: 'left', cursor: 'pointer', fontWeight:'bold',
                    background: selectedExamId === exam.id ? '#007bff' : '#f8f9fa',
                    color: selectedExamId === exam.id ? 'white' : 'black',
                    border: '1px solid #ddd', borderRadius: '8px', transition:'0.3s'
                  }}
                >
                  {exam.title}
                  <div style={{fontSize:'0.8rem', opacity:0.8, fontWeight:'normal', marginTop:'4px'}}>{new Date(exam.created_at).toLocaleDateString()}</div>
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        {/* KOLOM KANAN: TABEL MONITORING SISWA */}
        <div style={{ flex: 4 }}>
          {/* Status Bar */}
          <div style={{background:'white', padding:'15px', borderRadius:'8px', marginBottom:'15px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
             <div style={{display:'flex', alignItems:'center', gap:'10px', color:'#27ae60', fontWeight:'bold'}}>
                <span style={{height:'12px', width:'12px', background:'#27ae60', borderRadius:'50%', display:'inline-block', boxShadow:'0 0 0 2px #c3e6cb'}}></span>
                Status: Live Monitoring
             </div>
             <button onClick={handleLogout} style={{padding:'10px 25px', background:'#c0392b', color:'white', border:'none', borderRadius:'6px', cursor:'pointer', fontWeight:'bold'}}>Keluar</button>
          </div>

          {/* TAMPILAN TABEL / ALERT */}
          {!selectedExamId ? (
            <div style={{ padding: '50px', textAlign: 'center', color: '#777', background: '#f9f9f9', borderRadius: '10px', border:'1px dashed #ccc' }}>
              ⬅️ Pilih ujian di menu kiri untuk memulai monitoring.
            </div>
          ) : (
            <div style={{overflowX:'auto', background:'white', borderRadius:'10px', boxShadow:'0 2px 10px rgba(0,0,0,0.1)'}}>
                <table style={{width:'100%', borderCollapse:'collapse'}}>
                    <thead>
                        <tr style={{background:'#ecf0f1', color:'#2c3e50', textTransform:'uppercase', fontSize:'0.85rem', letterSpacing:'0.5px'}}>
                            <th style={{padding:'15px 20px', textAlign:'left'}}>NISN</th>
                            <th style={{padding:'15px 20px', textAlign:'left'}}>Nama Siswa</th>
                            <th style={{padding:'15px 20px', textAlign:'left'}}>Kelas</th>
                            <th style={{padding:'15px 20px', textAlign:'center'}}>Status</th>
                            <th style={{padding:'15px 20px', textAlign:'center'}}>Indikasi Curang</th>
                            <th style={{padding:'15px 20px', textAlign:'center'}}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.length === 0 ? (
                            <tr><td colSpan="6" style={{padding:'30px', textAlign:'center', color:'#e74c3c', fontWeight:'bold'}}>Tidak ada siswa yang terdaftar di ruangan {roomName || 'ini'}.</td></tr>
                        ) : (
                            students.map((m) => (
                                <tr key={m.nisn} style={{borderBottom:'1px solid #f0f0f0', background: 'white'}}>
                                    <td style={{padding:'15px 20px', color:'#666'}}>{m.nisn}</td>
                                    <td style={{padding:'15px 20px', fontWeight:'bold', color:'#333'}}>{m.full_name}</td> 
                                    <td style={{padding:'15px 20px'}}>{m.class_origin}</td> 
                                    
                                    {/* STATUS */}
                                    <td style={{padding:'15px 20px', textAlign:'center'}}>
                                        {m.status === 'Selesai' ? (
                                            <span style={{padding:'5px 10px', borderRadius:'15px', background:'#d4edda', color:'#155724', fontSize:'0.85rem', fontWeight:'bold'}}>✅ SELESAI</span>
                                        ) : (
                                            <span style={{padding:'5px 10px', borderRadius:'15px', background:'#fff3cd', color:'#856404', fontSize:'0.85rem'}}>⏳ MENGERJAKAN</span>
                                        )}
                                    </td>

                                    {/* CURANG */}
                                    <td style={{padding:'15px 20px', textAlign:'center'}}>
                                        {m.cheat > 0 ? (
                                            <div style={{color:'white', background:'#e74c3c', padding:'5px', borderRadius:'5px', fontWeight:'bold', fontSize:'0.9rem'}}>
                                                ⚠️ {m.cheat}x PELANGGARAN
                                            </div>
                                        ) : (
                                            <span style={{color:'#ccc'}}>-</span>
                                        )}
                                    </td>

                                    {/* AKSI */}
                                    <td style={{padding:'15px 20px', textAlign:'center'}}>
                                        <button 
                                            onClick={() => handleReset(m.name, m.nisn)}
                                            style={{padding:'8px 15px', background:'#3498db', color:'white', border:'none', borderRadius:'6px', cursor:'pointer', fontSize:'0.85rem', fontWeight:'bold'}}>
                                            🔄 RESET
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}