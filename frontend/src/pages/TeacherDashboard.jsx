import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

export default function TeacherDashboard() {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  // Ambil data staff yang sedang login
  const staff = JSON.parse(localStorage.getItem('staff_token'));

  // Cek keamanan & Load data ujian
  useEffect(() => {
    if (!staff) {
        navigate('/login-staff');
    } else {
        // Ambil daftar ujian saat komponen dimuat
        axios.get('http://localhost:5000/api/exams')
            .then(res => setExams(res.data))
            .catch(err => console.error("Error fetching exams:", err));
    }
  }, []);

  const fetchResults = async (examId, title) => {
    setLoading(true);
    setSelectedExam({ id: examId, title: title });
    try {
        // Mengambil semua data hasil ujian
        const res = await axios.get(`http://localhost:5000/api/exam-results/${examId}`);
        setResults(res.data);
    } catch (err) {
        alert("Gagal mengambil data nilai. Pastikan server backend berjalan.");
    }
    setLoading(false);
  };

  const downloadExcel = () => {
    if (results.length === 0) return alert("Data kosong!");
    
    // Mapping data ke format Excel
    const dataToExport = results.map((item, index) => ({
      "Ranking": index + 1,
      "NISN": item.student_nisn,
      "Nama Siswa": item.student_name,
      "Kelas": item.student_class,
      "Ruang": item.student_room,
      "Indikasi Curang": item.cheat_count + "x",
      "Nilai Akhir": item.score,
      "Waktu Submit": new Date(item.submitted_at).toLocaleString()
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Nilai");
    XLSX.writeFile(workbook, `Rekap_Nilai_${selectedExam.title}.xlsx`);
  };

  const handleLogout = () => {
      localStorage.removeItem('staff_token');
      navigate('/');
  };

  if (!staff) return null; // Jangan tampilkan apa-apa saat redirect

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* HEADER DASHBOARD */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px', borderBottom: '2px solid #333', paddingBottom: '10px' }}>
        <h1 style={{ margin:0 }}>
            {/* Judul berubah sesuai Role */}
            {staff.role === 'admin' ? '👨‍💼 Dashboard Admin' : '👨‍🏫 Dashboard Guru'}
        </h1>
        
        <div style={{display:'flex', gap:'10px'}}>
            
            {/* 1. BUAT SOAL (UNTUK GURU DAN ADMIN) - FIX TOMBOL */}
            {(staff.role === 'admin' || staff.role === 'guru') && (
                <button 
                    onClick={() => navigate('/admin/content')} 
                    style={{padding:'10px 20px', background:'#007bff', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', fontWeight:'bold'}}
                >
                    📝 Buat Soal
                </button>
            )}

            {/* 2. MANAJEMEN AKUN (HANYA ADMIN) */}
            {staff.role === 'admin' && (
                <button 
                    onClick={() => navigate('/admin/manage-users')} 
                    style={{padding:'10px 20px', background:'#f39c12', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', fontWeight:'bold'}}
                >
                    👥 Manajemen Akun
                </button>
            )}

            {/* 3. IMPORT SISWA (HANYA ADMIN) */}
            {staff.role === 'admin' && (
                <button 
                    onClick={() => navigate('/admin/import')} 
                    style={{padding:'10px 20px', background:'#6c757d', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', fontWeight:'bold'}}
                >
                    📂 Import Data Siswa
                </button>
            )}

            {/* 4. TOMBOL KELUAR */}
            <button onClick={handleLogout} style={{padding:'10px 20px', background:'#d32f2f', color:'white', border:'none', borderRadius:'5px', cursor:'pointer', fontWeight:'bold'}}>
                Keluar
            </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        
        {/* KOLOM KIRI: DAFTAR UJIAN */}
        <div style={{ flex: 1, borderRight: '1px solid #ddd', paddingRight: '20px' }}>
          <h3>📂 Pilih Ujian</h3>
          {exams.length === 0 && <p style={{color:'#777'}}>Belum ada ujian dibuat.</p>}
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {exams.map(exam => (
              <li key={exam.id} style={{ marginBottom: '10px' }}>
                <button onClick={() => fetchResults(exam.id, exam.title)}
                  style={{ width: '100%', padding: '10px', textAlign: 'left', cursor: 'pointer', background: selectedExam?.id === exam.id ? '#007bff' : '#f8f9fa', color: selectedExam?.id === exam.id ? 'white' : 'black', border: '1px solid #ddd', borderRadius: '5px' }}>
                  {exam.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* KOLOM KANAN: TABEL NILAI */}
        <div style={{ flex: 4 }}>
          {selectedExam ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>📊 Hasil: {selectedExam.title}</h3>
                <button onClick={downloadExcel} style={{ background: '#28a745', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight:'bold' }}>📥 Download Excel</button>
              </div>

              {loading ? <p>Sedang memuat data...</p> : (
                <div style={{overflowX:'auto'}}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', fontSize:'0.9rem' }}>
                    <thead>
                        <tr style={{ background: '#f1f1f1', textAlign: 'left' }}>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Rank</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>NISN</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Nama</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Kelas</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Ruang</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd', color:'red' }}>Curang?</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Nilai</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((res, idx) => (
                        <tr key={res.id}>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{idx + 1}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{res.student_nisn}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{res.student_name}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{res.student_class}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{res.student_room}</td>
                            
                            <td style={{ padding: '10px', border: '1px solid #ddd', fontWeight:'bold', color: res.cheat_count > 0 ? 'red' : '#ccc' }}>
                                {res.cheat_count > 0 ? `⚠️ ${res.cheat_count}x` : 'Aman'}
                            </td>

                            <td style={{ padding: '10px', border: '1px solid #ddd', fontWeight: 'bold', color: res.score < 60 ? 'red' : 'green' }}>
                            {res.score}
                            </td>
                        </tr>
                        ))}
                        {results.length === 0 && (
                            <tr><td colSpan="7" style={{padding:'30px', textAlign:'center', color:'#777'}}>Belum ada data siswa yang masuk.</td></tr>
                        )}
                    </tbody>
                    </table>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: '50px', textAlign: 'center', color: '#777', background: '#f9f9f9', borderRadius: '10px', border:'1px dashed #ccc' }}>
              ⬅️ Silakan pilih ujian di menu sebelah kiri untuk melihat nilai.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}