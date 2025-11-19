import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function SuperAdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Cek Keamanan: Halaman ini hanya untuk Admin
  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem('staff_token'));
    if (!staff || staff.role !== 'admin') {
        alert("Akses Ditolak! Khusus Super Admin.");
        navigate('/'); // Tendang kembali
    }
  }, []);

  // Ambil data kesehatan tiap 2 detik
  const fetchHealth = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/system-health');
      setMetrics(res.data);
      setLoading(false);
    } catch (err) {
      setMetrics({ status: 'OFFLINE', error: err.message, memory_rss_mb: 0, db_latency_ms: 0 });
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 2000); // Polling setiap 2 detik
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div style={{background:'black', color:'lime', height:'100vh', padding:'50px'}}>Memuat Sistem...</div>;

  // Tentukan Indikator Bahaya
  const isRamHigh = metrics.memory_rss_mb > 450; // Batas Bahaya Rendah
  const isLaggy = metrics.db_latency_ms > 1000;
  const RamColor = isRamHigh ? 'red' : '#00ff00';
  const LatencyColor = isLaggy ? 'red' : '#00ff00';
  const UptimeHours = (metrics.uptime / 3600).toFixed(2);


  return (
    <div style={{ minHeight: '100vh', background: '#1a1a1a', color: '#e0e0e0', fontFamily: 'monospace', padding: '20px 40px' }}>
      
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #333', paddingBottom:'20px', marginBottom:'30px'}}>
        <h1 style={{margin:0, color:'#00ff00'}}>📟 SYSTEM HEALTH MONITOR</h1>
        <button onClick={() => navigate('/guru')} style={{background:'#333', color:'white', border:'1px solid #555', padding:'10px 20px', cursor:'pointer'}}>
            Kembali
        </button>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:'30px'}}>
        
        {/* KARTU 1: RAM USAGE (MB) */}
        <div style={{background:'#2d2d2d', padding:'20px', borderRadius:'8px', borderLeft:`5px solid ${RamColor}`}}>
            <h3 style={{marginTop:0, color:'#888'}}>RAM (HEAP + RSS)</h3>
            <div style={{fontSize:'2.5rem', fontWeight:'bold', color: RamColor}}>
                {metrics.memory_rss_mb} MB
            </div>
            <p style={{color:'red'}}>Limit Bahaya: 450 MB</p>
            <p style={{color:'#888', fontSize:'0.9rem'}}>*RSS adalah total RAM yang dipakai proses Node.js</p>
        </div>

        {/* KARTU 2: DATABASE LATENCY */}
        <div style={{background:'#2d2d2d', padding:'20px', borderRadius:'8px', borderLeft:`5px solid ${LatencyColor}`}}>
            <h3 style={{marginTop:0, color:'#888'}}>DB RESPONSE TIME</h3>
            <div style={{fontSize:'2.5rem', fontWeight:'bold', color: LatencyColor}}>
                {metrics.db_latency_ms} ms
            </div>
            <p>{isLaggy ? '⚠️ DATABASE LAMBAT!' : '⚡ KONEKSI CEPAT'}</p>
            <p style={{color:'#888', fontSize:'0.9rem'}}>Status: {metrics.db_status}</p>
        </div>

        {/* KARTU 3: SERVER UPTIME */}
        <div style={{background:'#2d2d2d', padding:'20px', borderRadius:'8px', borderLeft:'5px solid #00aaff'}}>
            <h3 style={{marginTop:0, color:'#888'}}>SERVER UPTIME</h3>
            <div style={{fontSize:'2.5rem', fontWeight:'bold', color: '#00aaff'}}>
                {UptimeHours} Jam
            </div>
            <p>Sejak Start/Restart Terakhir</p>
        </div>

      </div>

      <div style={{marginTop:'40px', padding:'20px', background:'#222', borderRadius:'8px', border:'1px dashed #444'}}>
          <h3><span style={{color:'#00ff00'}}>▶</span> LIVE SYSTEM LOG</h3>
          <p>Timestamp: {metrics.timestamp}</p>
          <p>Memory Heap Used (MB): {metrics.memory_usage_mb} MB</p>
          <p style={{color: RamColor}}>WARNING: RAM usage di atas 450MB saat ujian massal akan menyebabkan server restart.</p>
      </div>

      <div style={{marginTop:'50px', textAlign:'center', color:'#555'}}>
          <p>Gunakan dashboard ini untuk memimpin jalannya ujian massal besok.</p>
      </div>

    </div>
  );
}