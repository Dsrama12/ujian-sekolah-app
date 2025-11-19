import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import axios from 'axios';

export default function ExamPage() {
  const { examId } = useParams(); 
  
  // --- STATE DATA ---
  const [examData, setExamData] = useState(null); 
  const [questions, setQuestions] = useState([]); 
  const [currentIndex, setCurrentIndex] = useState(0); 
  const [answers, setAnswers] = useState({}); 
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  
  const [identity, setIdentity] = useState({ name: '', nisn: '', kelas: '', room: '' });
  const [isExamStarted, setIsExamStarted] = useState(false);
  
  // --- STATE ANTI-CHEAT ---
  const [cheatCount, setCheatCount] = useState(0);
  const [isFrozen, setIsFrozen] = useState(false);
  const [freezeTimeLeft, setFreezeTimeLeft] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [unlockToken, setUnlockToken] = useState('');
  
  const MASTER_UNLOCK_TOKEN = "GURU123"; 

  // 1. LOAD DATA
  useEffect(() => {
    const fetchData = async () => {
      try {
        const savedStudent = localStorage.getItem('student_data');
        if (savedStudent) {
            const parsed = JSON.parse(savedStudent);
            setIdentity({ name: parsed.name, nisn: parsed.nisn, kelas: parsed.kelas_asal, room: parsed.ruang_ujian });
        }

        const { data: exam, error: dbError } = await supabase.from('exams').select('*').eq('id', examId).single();
        if (dbError) throw dbError;
        setExamData(exam);
        
        const response = await axios.get(exam.question_url);
        setQuestions(response.data);
        
        const savedFreezeEnd = localStorage.getItem('freeze_end_time');
        if (savedFreezeEnd) {
            const timeLeft = Math.ceil((parseInt(savedFreezeEnd) - Date.now()) / 1000);
            if (timeLeft > 0) activateFreeze(timeLeft, false);
        }
        
        if (localStorage.getItem('exam_locked') === 'true') setIsLocked(true);
        if (localStorage.getItem('cheat_count')) setCheatCount(parseInt(localStorage.getItem('cheat_count')));

        setLoading(false);
      } catch (err) {
        setError('Gagal memuat data ujian.');
        setLoading(false);
      }
    };
    fetchData();
  }, [examId]);

  // 2. TIMER HUKUMAN
  useEffect(() => {
    let timer;
    if (isFrozen && freezeTimeLeft > 0) {
        timer = setInterval(() => setFreezeTimeLeft((prev) => prev - 1), 1000);
    } else if (freezeTimeLeft <= 0 && isFrozen) {
        setIsFrozen(false);
        localStorage.removeItem('freeze_end_time');
        alert("Hukuman selesai. Jangan ulangi lagi!");
    }
    return () => clearInterval(timer);
  }, [isFrozen, freezeTimeLeft]);

  // 3. LOGIKA PENALTI
  const applyPenalty = () => {
      if (isLocked || result) return;
      
      const newCount = cheatCount + 1;
      setCheatCount(newCount);
      localStorage.setItem('cheat_count', newCount);

      if (newCount === 1) {
          activateFreeze(300, true); 
          alert(`⚠️ PELANGGARAN 1: Layar dibekukan 5 Menit!`);
      } else if (newCount === 2) {
          activateFreeze(600, true); 
          alert(`⚠️ PELANGGARAN 2: Layar dibekukan 10 Menit!`);
      } else if (newCount === 3) {
          setIsLocked(true);
          localStorage.setItem('exam_locked', 'true');
          alert(`⛔ PELANGGARAN 3: Ujian DIKUNCI! Panggil Pengawas.`);
      } else if (newCount >= 4) {
          handleDisqualification();
      }
  };

  const activateFreeze = (seconds, isNew) => {
      setIsFrozen(true);
      setFreezeTimeLeft(seconds);
      if (isNew) localStorage.setItem('freeze_end_time', (Date.now() + seconds * 1000).toString());
  };

  // 4. DISKUALIFIKASI (Kirim Nilai tapi Jangan Tampilkan)
  const handleDisqualification = async () => {
      setLoading(true);
      try {
          await axios.post('http://localhost:5000/api/submit-exam', {
            exam_id: examId,
            answers: answers,
            student_name: identity.name,
            student_nisn: identity.nisn,
            student_class: identity.kelas,
            student_room: identity.room,
            cheat_count: 999 
          });
          
          localStorage.removeItem('exam_locked');
          localStorage.removeItem('cheat_count');
          
          setResult({ disqualified: true }); 
          setLoading(false);
      } catch (err) {
          alert("Terjadi kesalahan sistem.");
          setLoading(false);
      }
  };

  // 5. EVENT LISTENER
  useEffect(() => {
    if (!isExamStarted || result || isLocked || isFrozen) return;
    const handleVisibility = () => { if (document.hidden) applyPenalty(); };
    const handleBlur = () => applyPenalty();

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isExamStarted, result, isLocked, isFrozen, cheatCount]);

  // 6. ACTIONS
  const handleStartExam = () => {
    try { document.documentElement.requestFullscreen().catch(()=>{}); } catch(e){}
    setIsExamStarted(true);
  };

  const handleUnlock = (e) => {
      e.preventDefault();
      if (unlockToken === MASTER_UNLOCK_TOKEN) {
          setIsLocked(false);
          localStorage.removeItem('exam_locked');
          alert("Ujian dibuka kembali.");
      } else alert("Token Pengawas Salah!");
  };

  const handleSubmit = async () => {
    if (!window.confirm("Yakin ingin menyelesaikan ujian?")) return;
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/submit-exam', {
        exam_id: examId,
        answers: answers,
        student_name: identity.name,
        student_nisn: identity.nisn,
        student_class: identity.kelas,
        student_room: identity.room,
        cheat_count: cheatCount
      });
      setResult({ disqualified: false }); // Set status normal
      setLoading(false);
      localStorage.removeItem('freeze_end_time');
      localStorage.removeItem('exam_locked');
      try { document.exitFullscreen().catch(()=>{}); } catch(e){}
    } catch (err) {
      alert("Gagal kirim jawaban.");
      setLoading(false);
    }
  };

  const preventCopy = (e) => e.preventDefault(); 

  // --- RENDER ---
  const pageStyle = { minHeight: '100vh', background: '#f0f2f5', display: 'flex', justifyContent: 'center', padding: '20px', fontFamily: 'sans-serif' };

  if (loading) return <div style={{...pageStyle, alignItems:'center'}}><h3>⏳ Memuat...</h3></div>;
  if (error) return <div style={{...pageStyle, alignItems:'center', color:'red'}}><h3>{error}</h3></div>;

  // LAYAR BEKU
  if (isFrozen) return (
      <div style={{position:'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.95)', color:'white', zIndex:9999, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center'}}>
          <h1 style={{fontSize:'4rem', color:'red', margin:0}}>❄️ DIBEKUKAN</h1>
          <h3>Anda terdeteksi curang.</h3>
          <div style={{fontSize:'5rem', fontFamily:'monospace', margin:'20px 0'}}>{Math.floor(freezeTimeLeft/60)}:{String(freezeTimeLeft%60).padStart(2,'0')}</div>
          <p style={{color:'red'}}>JANGAN REFRESH HALAMAN</p>
      </div>
  );

  // LAYAR TERKUNCI
  if (isLocked) return (
      <div style={{position:'fixed', top:0, left:0, width:'100%', height:'100%', background:'#2c3e50', color:'white', zIndex:9999, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center'}}>
          <h1 style={{fontSize:'3rem', color:'#e74c3c'}}>⛔ TERKUNCI</h1>
          <p>Pelanggaran ke-3. Panggil Pengawas.</p>
          <form onSubmit={handleUnlock} style={{background:'white', padding:'20px', borderRadius:'10px', display:'flex', gap:'10px'}}>
              <input type="text" value={unlockToken} onChange={e=>setUnlockToken(e.target.value)} style={{padding:'10px', fontSize:'1rem', border:'1px solid #ccc'}} placeholder="Token Pengawas" />
              <button type="submit" style={{padding:'10px 20px', background:'#e74c3c', color:'white', border:'none', fontWeight:'bold'}}>BUKA</button>
          </form>
      </div>
  );

  // LAYAR SELESAI / DISKUALIFIKASI (TANPA NILAI)
  if (result) {
      if (result.disqualified || cheatCount >= 4) {
        return (
            <div style={{...pageStyle, alignItems:'center', background:'#2c3e50'}}>
              <div style={{background:'white', padding:'40px', borderRadius:'15px', textAlign:'center', boxShadow:'0 4px 20px rgba(0,0,0,0.5)', border:'5px solid red', maxWidth:'500px'}}>
                <h1 style={{color:'red', fontSize:'4rem', margin:0}}>🚫</h1>
                <h2 style={{color:'#c62828', textTransform:'uppercase'}}>DISKUALIFIKASI</h2>
                
                <p style={{fontSize:'1.1rem', margin:'20px 0'}}>
                    Sistem mendeteksi pelanggaran berulang.<br/>
                    Ujian dihentikan otomatis.
                </p>
                
                {/* PESAN PENGGANTI NILAI */}
                <div style={{background:'#ffebee', padding:'15px', borderRadius:'5px', color:'#b71c1c', border:'1px solid #ef9a9a'}}>
                    Jawaban Anda yang sudah terisi<br/>telah disimpan ke server.<br/>
                    <b>Silakan menghadap Pengawas / Guru BK.</b>
                </div>
                
                <button onClick={() => window.location.href='/'} style={{marginTop:'20px', padding:'12px 30px', background:'#333', color:'white', border:'none', borderRadius:'50px', cursor:'pointer', fontWeight:'bold'}}>KELUAR APLIKASI</button>
              </div>
            </div>
        );
      }
      // SELESAI NORMAL
      return (
        <div style={{...pageStyle, alignItems:'center'}}>
          <div style={{background:'white', padding:'40px', borderRadius:'15px', textAlign:'center', boxShadow:'0 4px 20px rgba(0,0,0,0.1)', maxWidth:'500px'}}>
            <h1 style={{color:'#2e7d32', fontSize:'3rem', margin:0}}>✅</h1>
            <h2>Ujian Selesai!</h2>
            <p>Terima kasih <b>{identity.name}</b>.</p>
            <p style={{color:'#666'}}>Jawaban Anda telah tersimpan aman di server.</p>
            <div style={{marginTop:'10px', fontSize:'0.9rem', color:'#888'}}>Nilai akan diumumkan oleh Guru.</div>
            <button onClick={() => window.location.href='/'} style={{marginTop:'20px', padding:'10px 30px', background:'#007bff', color:'white', border:'none', borderRadius:'50px', cursor:'pointer'}}>Menu Utama</button>
          </div>
        </div>
      );
  }

  // LAYAR 1: KONFIRMASI
  if (!isExamStarted) return (
    <div style={{...pageStyle, alignItems:'center'}}>
      <div style={{width:'100%', maxWidth:'600px', background:'white', padding:'40px', borderRadius:'15px', boxShadow:'0 4px 20px rgba(0,0,0,0.1)'}}>
        <h2 style={{textAlign:'center', borderBottom:'2px solid #eee', paddingBottom:'20px'}}>📝 Konfirmasi Peserta</h2>
        <div style={{background:'#f8f9fa', padding:'20px', borderRadius:'10px', fontSize:'1rem', border:'1px solid #eee'}}>
            <table style={{width:'100%'}}><tbody>
                <tr><td style={{color:'#666', padding:'5px 0'}}>Nama</td><td>: <b>{identity.name}</b></td></tr>
                <tr><td style={{color:'#666', padding:'5px 0'}}>NISN</td><td>: {identity.nisn}</td></tr>
                <tr><td style={{color:'#666', padding:'5px 0'}}>Kelas/Ruang</td><td>: {identity.kelas} / {identity.room}</td></tr>
                <tr><td style={{color:'#666', padding:'5px 0'}}>Mapel</td><td>: <b style={{color:'#007bff'}}>{examData.title}</b></td></tr>
            </tbody></table>
        </div>
        <div style={{background:'#ffebee', color:'#c62828', padding:'15px', borderRadius:'10px', margin:'20px 0', border:'1px solid #ffcdd2', fontSize:'0.9rem'}}>
            <h4 style={{margin:'0 0 5px 0'}}>⚠️ ATURAN SANKSI:</h4>
            <ul style={{paddingLeft:'20px', margin:0}}>
                <li><b>Pelanggaran 1-2:</b> Layar DIBEKUKAN (Waktu jalan terus).</li>
                <li><b>Pelanggaran 3:</b> TERKUNCI (Butuh Guru).</li>
                <li><b>Pelanggaran 4:</b> <b>DISKUALIFIKASI.</b></li>
            </ul>
        </div>
        <button onClick={handleStartExam} style={{width:'100%', padding:'15px', background:'#d32f2f', color:'white', border:'none', borderRadius:'8px', fontWeight:'bold', cursor:'pointer', fontSize:'1.1rem'}}>SAYA PAHAM & MULAI 🚀</button>
      </div>
    </div>
  );

  // LAYAR 2: SOAL UTAMA
  const currentQ = questions[currentIndex];
  return (
    <div onContextMenu={preventCopy} style={pageStyle}> 
      <div style={{ width:'100%', maxWidth:'1200px', display:'flex', flexDirection:'column', gap:'20px' }}>
        
        {/* HEADER */}
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'15px 25px', background:'white', borderRadius:'10px', boxShadow:'0 2px 5px rgba(0,0,0,0.05)'}}>
          <div><div style={{fontWeight:'bold', color:'#333'}}>{identity.name}</div><div style={{fontSize:'0.85rem', color:'#666'}}>{identity.kelas} | {identity.room}</div></div>
          <div style={{padding:'8px 15px', borderRadius:'20px', background: cheatCount > 0 ? '#ffebee' : '#e8f5e9', color: cheatCount > 0 ? 'red' : 'green', fontWeight:'bold', fontSize:'0.9rem', border: cheatCount > 0 ? '1px solid red' : '1px solid green'}}>
              {cheatCount > 0 ? `⚠️ Pelanggaran: ${cheatCount}x` : '✅ Status Aman'}
          </div>
        </div>

        <div style={{ display:'flex', gap:'20px', flexWrap:'wrap' }}>
            {/* SOAL */}
            <div style={{ flex:'3', minWidth:'300px', display:'flex', flexDirection:'column', gap:'20px' }}>
                <div style={{ background:'white', padding:'30px', borderRadius:'10px', boxShadow:'0 2px 5px rgba(0,0,0,0.05)' }}>
                    <div style={{marginBottom:'20px', fontSize:'1rem', color:'#007bff', fontWeight:'bold'}}>SOAL NO {currentIndex + 1}</div>
                    <div dangerouslySetInnerHTML={{ __html: currentQ.question }} style={{ fontSize: '1.2rem', lineHeight:'1.7', color:'#333' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {currentQ.options.map((opt) => (
                        <label key={opt.id} style={{ padding: '18px 25px', background: answers[currentQ.id] === opt.id ? '#e3f2fd' : 'white', border: answers[currentQ.id] === opt.id ? '2px solid #2196f3' : '1px solid #ddd', borderRadius: '10px', cursor: 'pointer', display:'flex', alignItems:'center' }}>
                            <input type="radio" name={`q-${currentQ.id}`} value={opt.id} checked={answers[currentQ.id] === opt.id} onChange={() => setAnswers({...answers, [currentQ.id]: opt.id})} style={{ display:'none' }} />
                            <div style={{width:'35px', height:'35px', borderRadius:'50%', background: answers[currentQ.id] === opt.id ? '#2196f3' : '#f0f0f0', color: answers[currentQ.id] === opt.id ? 'white' : '#555', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', marginRight:'20px', flexShrink:0}}>{opt.id}</div>
                            <span dangerouslySetInnerHTML={{ __html: opt.html }} style={{fontSize:'1.1rem', color:'#444'}} />
                        </label>
                    ))}
                </div>
                <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between' }}>
                    <button disabled={currentIndex === 0} onClick={() => setCurrentIndex(curr => curr - 1)} style={{ padding: '12px 25px', background:'white', border:'1px solid #ddd', borderRadius:'8px', cursor:'pointer', color:'#555' }}>⬅️ Sebelumnya</button>
                    {currentIndex < questions.length - 1 ? ( <button onClick={() => setCurrentIndex(curr => curr + 1)} style={{ padding: '12px 30px', background: '#007bff', color: 'white', border: 'none', borderRadius: '8px', cursor:'pointer', fontWeight:'bold' }}>Selanjutnya ➡️</button> ) : null}
                </div>
            </div>

            {/* NAVIGASI */}
            <div style={{ flex:'1', minWidth:'250px' }}>
                <div style={{ background:'white', padding:'20px', borderRadius:'10px', boxShadow:'0 2px 5px rgba(0,0,0,0.05)', position:'sticky', top:'20px' }}>
                    <div style={{fontWeight:'bold', marginBottom:'15px', borderBottom:'1px solid #eee', paddingBottom:'10px'}}>Navigasi</div>
                    <div style={{display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:'8px'}}>
                        {questions.map((q, idx) => (
                            <button key={q.id} onClick={() => setCurrentIndex(idx)} style={{
                                padding:'10px 0', borderRadius:'5px', cursor:'pointer', fontWeight:'bold', fontSize:'0.9rem',
                                background: idx === currentIndex ? '#333' : (answers[q.id] ? '#28a745' : '#f0f0f0'),
                                color: idx === currentIndex ? 'white' : (answers[q.id] ? 'white' : '#333'),
                                border: idx === currentIndex ? '2px solid #000' : '1px solid #ddd'
                            }}>{idx + 1}</button>
                        ))}
                    </div>
                    <div style={{marginTop:'30px'}}>
                        <button onClick={handleSubmit} style={{ width:'100%', padding: '15px', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '8px', fontWeight:'bold', cursor:'pointer', boxShadow:'0 4px 10px rgba(211, 47, 47, 0.3)' }}>✅ SELESAI</button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}