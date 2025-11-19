import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const SUBJECTS = ['Matematika', 'IPA', 'IPS', 'Bahasa Indonesia', 'Bahasa Inggris', 'Pancasila'];
const LEVELS = ['7', '8', '9'];

export default function AdminContentManagement() {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({ title: '', duration: 90 }); // Bulk Upload Data
  const [manualData, setManualData] = useState({ // Manual Input Data
      questionText: '', optionsA: '', optionsB: '', optionsC: '', optionsD: '', correctKey: 'A', subject: 'Matematika', level: '7'
  });
  const [manualFile, setManualFile] = useState(null); // Manual Image Upload
  
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const staff = JSON.parse(localStorage.getItem('staff_token'));
  if (!staff || (staff.role !== 'admin' && staff.role !== 'guru')) {
      navigate('/');
      return null;
  }
  
  // FUNGSI UTAMA 1: Upload Word & Create Exam (BULK)
  const handleWordUpload = async () => {
    if (!file) return setStatus('❌ Pilih file Word (.docx) dulu!');
    if (!formData.title) return setStatus('❌ Judul ujian wajib diisi!');

    const data = new FormData();
    data.append('file', file);
    data.append('title', formData.title);
    data.append('duration', formData.duration);

    setLoading(true);
    setStatus('⏳ Sedang memproses file, mohon tunggu...');

    try {
      const res = await axios.post('http://localhost:5000/api/create-exam', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      setStatus(`✅ SUKSES! Ujian "${formData.title}" (${res.data.exam_id.slice(0,8)}...) berhasil dibuat!`);
      setFile(null);
      setFormData({ title: '', duration: 90 }); 

    } catch (err) {
      console.error(err);
      setStatus(`❌ GAGAL BULK UPLOAD: ${err.response?.data?.error || 'Gagal terhubung ke server.'}`);
    }
    setLoading(false);
  };
  
  // FUNGSI UTAMA 2: Simpan Soal Manual (1 PER 1)
  const handleManualSave = async () => {
      if (!manualData.questionText || !manualData.optionsA) return alert("Teks soal dan Opsi A wajib diisi!");
      
      const data = new FormData();
      data.append('questionText', manualData.questionText);
      data.append('optionsA', manualData.optionsA);
      data.append('optionsB', manualData.optionsB);
      data.append('optionsC', manualData.optionsC);
      data.append('optionsD', manualData.optionsD);
      data.append('correctKey', manualData.correctKey);
      data.append('subject', manualData.subject);
      data.append('level', manualData.level);
      if (manualFile) {
          data.append('image', manualFile); // File gambar
      }

      setLoading(true);
      try {
          const res = await axios.post('http://localhost:5000/api/admin/save-question', data, {
              headers: { 'Content-Type': 'multipart/form-data' },
          });
          
          setStatus(`✅ Soal baru berhasil disimpan ke Bank Soal!`);
          setManualData({ questionText: '', optionsA: '', optionsB: '', optionsC: '', optionsD: '', correctKey: 'A', subject: 'Matematika', level: '7' });
          setManualFile(null);
          alert(`Soal tersimpan! URL Gambar: ${res.data.imageUrl || 'Tidak ada'}`);

      } catch (err) {
          alert('Gagal menyimpan soal.');
          console.error(err);
      }
      setLoading(false);
  };


  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
        
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom: '3px solid #007bff', paddingBottom: '15px', marginBottom: '20px' }}>
        <h1 style={{ margin:0, color:'#007bff' }}>📝 Pembuatan Soal Ujian</h1>
        <button onClick={() => navigate('/guru')} style={{ padding:'10px 20px', background:'#3498db', color:'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            ⬅️ Kembali ke Dashboard
        </button>
      </div>

      {/* STATUS GLOBAL */}
      <div style={{ marginTop: '20px', padding: '15px', fontWeight: 'bold', border: '1px solid #ddd', borderRadius: '5px', background: '#fff', marginBottom:'30px' }}>
        Status: {status || 'Menunggu aksi...'}
      </div>


      {/* AREA UTAMA: INPUT MANUAL (BANK SOAL) */}
      <div style={{ background: '#f8f8f8', padding: '30px', borderRadius: '10px', border: '1px solid #ddd', marginBottom:'30px' }}>
          
          <h2 style={{ color:'#2c3e50' }}>1. Input Soal Manual (Bank Soal)</h2>
          <p style={{fontSize:'0.9rem', color:'#555', borderBottom:'1px dashed #ccc', paddingBottom:'15px', marginBottom:'15px'}}>Simpan soal satu per satu ke Bank Soal Sentral. Cocok untuk soal Isian atau perbaikan.</p>
          
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', marginBottom:'20px'}}>
             {/* KIRI: META DATA */}
             <div>
                <label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Mata Pelajaran</label>
                <select value={manualData.subject} onChange={e => setManualData({...manualData, subject: e.target.value})} style={{padding:'10px', width:'100%', borderRadius:'5px', border:'1px solid #ccc'}}>
                    {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
             </div>
             <div>
                <label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Jenjang Kelas</label>
                <select value={manualData.level} onChange={e => setManualData({...manualData, level: e.target.value})} style={{padding:'10px', width:'100%', borderRadius:'5px', border:'1px solid #ccc'}}>
                    {LEVELS.map(l => <option key={l} value={l}>Kelas {l}</option>)}
                </select>
             </div>
          </div>
          
          {/* TEKS SOAL */}
          <label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Teks Soal:</label>
          <textarea placeholder="Tuliskan pertanyaan di sini..." value={manualData.questionText} onChange={e => setManualData({...manualData, questionText: e.target.value})} style={{width:'100%', minHeight:'100px', padding:'10px', borderRadius:'5px', border:'1px solid #ccc', marginBottom:'15px'}} />
          
          {/* OPSIONAL: GAMBAR SOAL */}
          <label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Gambar Soal (Opsional):</label>
          <input type="file" accept="image/*" onChange={e => setManualFile(e.target.files[0])} style={{marginBottom:'20px'}} />


          <h4 style={{borderBottom:'1px dashed #ccc', paddingBottom:'10px', marginBottom:'15px', color:'#333'}}>Pilihan Jawaban</h4>
          
          {/* OPSIONS INPUTS */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
            <input placeholder="Opsi A" value={manualData.optionsA} onChange={e => setManualData({...manualData, optionsA: e.target.value})} style={{ padding: '10px', borderRadius:'5px', border:'1px solid #ccc'}} />
            <input placeholder="Opsi B" value={manualData.optionsB} onChange={e => setManualData({...manualData, optionsB: e.target.value})} style={{ padding: '10px', borderRadius:'5px', border:'1px solid #ccc'}} />
            <input placeholder="Opsi C" value={manualData.optionsC} onChange={e => setManualData({...manualData, optionsC: e.target.value})} style={{ padding: '10px', borderRadius:'5px', border:'1px solid #ccc'}} />
            <input placeholder="Opsi D" value={manualData.optionsD} onChange={e => setManualData({...manualData, optionsD: e.target.value})} style={{ padding: '10px', borderRadius:'5px', border:'1px solid #ccc'}} />
          </div>
          
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'30px'}}>
             <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                <label style={{fontWeight:'bold'}}>Kunci Jawaban:</label>
                <select value={manualData.correctKey} onChange={e => setManualData({...manualData, correctKey: e.target.value})} style={{padding:'10px', borderRadius:'5px', border:'1px solid #007bff'}}>
                    {['A', 'B', 'C', 'D'].map(k => <option key={k} value={k}>{k}</option>)}
                </select>
             </div>
             
             <button onClick={handleManualSave} disabled={loading} style={{ padding: '12px 30px', background: loading ? '#ccc' : '#2ecc71', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                SIMPAN KE BANK SOAL
             </button>
          </div>
      </div>


      {/* AREA UTAMA: UPLOAD WORD */}
      <div style={{ background: '#f9f9f9', padding: '30px', borderRadius: '10px', border: '1px solid #ddd' }}>
          
          <h2 style={{ color:'#2c3e50' }}>2. Unggah File Soal Word (Massal)</h2>
          <p style={{fontSize:'0.9rem', color:'#555', borderBottom:'1px dashed #ccc', paddingBottom:'15px', marginBottom:'15px'}}>Gunakan format template **[Q]**, **[A/B/C/D]**, dan **[K]**. Cocok untuk membuat banyak soal sekaligus.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <input type="text" placeholder="Judul Ujian (Contoh: UAS IPA Kelas 9)" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={{ padding: '12px', border: '1px solid #ccc', borderRadius:'5px' }} required />
              <input type="number" placeholder="Durasi (Menit)" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} style={{ padding: '12px', border: '1px solid #ccc', borderRadius:'5px' }} required />
          </div>
          
          <input type="file" accept=".docx" onChange={e => setFile(e.target.files[0])} style={{ display: 'block', padding: '10px 0', marginBottom: '15px' }} />
              
          <button onClick={handleWordUpload} disabled={loading || !file || !formData.title} style={{ padding: '12px 30px', background: loading ? '#ccc' : '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              UPLOAD & BUAT UJIAN
          </button>
      </div>

    </div>
  );
}