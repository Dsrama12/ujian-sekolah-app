import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';

// DAFTAR RUANGAN TETAP (KOREKSI: HANYA 7A, 8B, dst.)
const FIXED_ROOMS = [
    '', 'Lab Komputer 1', 'Lab Komputer 2', 'Lab Komputer 3', 'Lab IPA', 'Aula Baru', 'Aula Lama',
    '7A', '7B', '7C', '7D', '7E', '7F', '7G', '7H', '7I',
    '8A', '8B', '8C', '8D', '8E', '8F', '8G', '8H', '8I',
    '9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H', '9I',
];


export default function AdminUserManagement() { 
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ username: '', password: '', full_name: '', role: 'guru', assigned_room: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bulkFile, setBulkFile] = useState(null); 
  const navigate = useNavigate();

  const staff = JSON.parse(localStorage.getItem('staff_token'));

  useEffect(() => {
    if (!staff || staff.role !== 'admin') {
        alert("Akses Ditolak: Halaman ini hanya untuk Admin.");
        navigate('/guru');
        return;
    }
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/admin/staff');
      setUsers(res.data);
    } catch (err) {
      setError('Gagal memuat data staff. Cek koneksi Backend.');
    }
    setLoading(false);
  };
  
  const handleUpdateRoom = async (userId, roomValue) => {
      try {
          // Kirimassigned_room baru ke API
          await axios.put(`http://localhost:5000/api/admin/staff/${userId}`, { assigned_room: roomValue });
      } catch (err) {
          alert('Gagal mengupdate ruangan.');
      }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password || !formData.full_name) {
        setError('Nama, Username, dan Password wajib diisi!');
        return;
    }
    setLoading(true);
    try {
        await axios.post('http://localhost:5000/api/admin/staff', formData);
        alert(`Akun ${formData.full_name} berhasil dibuat!`);
        setFormData({ username: '', password: '', full_name: '', role: 'guru', assigned_room: '' });
        setError('');
        fetchUsers();
    } catch (err) {
        setError(err.response?.data?.error || 'Gagal membuat user.');
    }
    setLoading(false);
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Yakin hapus akun ${userName}? Aksi ini tidak bisa dibatalkan.`)) return;
    try {
        await axios.delete(`http://localhost:5000/api/admin/staff/${userId}`);
        alert(`Akun ${userName} berhasil dihapus.`);
        fetchUsers();
    } catch (err) {
        alert('Gagal menghapus user. Cek konsol.');
    }
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) return alert("Pilih file Excel Staff (.xlsx) dulu!");

    const data = new FormData();
    data.append('file', bulkFile);
    setLoading(true);

    try {
        const res = await axios.post('http://localhost:5000/api/admin/import-staff', data);
        alert(res.data.message);
        setBulkFile(null);
        fetchUsers();
    } catch (err) {
        alert(err.response?.data?.error || 'Gagal import massal staff. Cek format file.');
    }
    setLoading(false);
  };
  
  if (staff.role !== 'admin') {
      return <div style={{padding:'50px', textAlign:'center', color:'red'}}>⛔ AKSES DITOLAK: Halaman ini hanya untuk Admin. <button onClick={() => navigate('/guru')}>Kembali</button></div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom: '3px solid #e74c3c', paddingBottom: '15px', marginBottom: '20px' }}>
        <h1 style={{ margin:0, color:'#e74c3c' }}>🛠️ Manajemen Akun Staff</h1>
        <button onClick={() => navigate('/guru')} style={{ padding:'10px 20px', background:'#3498db', color:'white', border: '1px solid #ddd', borderRadius: '5px', cursor: 'pointer' }}>
            ⬅️ Kembali ke Dashboard
        </button>
      </div>
      
      {/* 1. FORMULIR TAMBAH USER (Input Manual) */}
      <div style={{ background: '#f8f8f8', padding: '25px', borderRadius: '10px', marginBottom: '30px', border: '1px solid #ddd' }}>
        <h3 style={{marginTop:0}}>1. Tambah Akun Baru (Manual 1 per 1)</h3>
        {error && <div style={{ color: 'red', background:'#ffebeb', padding:'10px', borderRadius:'5px', marginBottom:'15px' }}>⚠️ {error}</div>}
        
        <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) 1.5fr', gap: '15px' }}>
          
          <input type="text" placeholder="Nama Lengkap" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} style={{ padding: '10px', border: '1px solid #ccc' }} required />
          
          <input type="text" placeholder="Username" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} style={{ padding: '10px', border: '1px solid #ccc' }} required />
          
          <input type="password" placeholder="Password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} style={{ padding: '10px', border: '1px solid #ccc' }} required />
          
          <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} style={{ padding: '10px', border: '1px solid #ccc' }}>
            <option value="guru">Guru</option>
            <option value="pengawas">Pengawas</option>
            <option value="admin">Admin</option>
          </select>
          
          <select value={formData.assigned_room} onChange={e => setFormData({...formData, assigned_room: e.target.value})} disabled={formData.role !== 'pengawas'} style={{ padding: '10px', border: '1px solid #ccc' }}>
             <option value="">-- Ruangan Tugas --</option>
             {FIXED_ROOMS.slice(1).map(room => <option key={room} value={room}>{room}</option>)}
          </select>

          <button type="submit" disabled={loading} style={{ padding: '10px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight:'bold' }}>
            BUAT AKUN
          </button>
        </form>
      </div>

      {/* 2. IMPORT MASSAL STAFF */}
      <div style={{ background: '#f8f8f8', padding: '25px', borderRadius: '10px', marginBottom: '30px', border: '1px solid #ddd' }}>
          <h3>2. Import Massal (Guru/Pengawas)</h3>
          <p style={{fontSize:'0.9rem', color:'#666', marginBottom:'15px'}}>Gunakan Excel dengan kolom **Username, Password, Full_Name, Role (guru/pengawas), Assigned_Room**.</p>
          <div style={{display:'flex', gap:'20px', alignItems:'center'}}>
              <input type="file" accept=".xlsx, .xls" onChange={e => setBulkFile(e.target.files[0])} style={{ padding: '8px 0', flex:1 }} />
              <button onClick={handleBulkUpload} disabled={loading || !bulkFile} style={{ padding: '10px 30px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight:'bold', flexShrink:0 }}>
                  {loading ? 'MEMPROSES...' : 'UPLOAD MASSAL'}
              </button>
          </div>
      </div>

      {/* 3. TABEL DAFTAR STAFF (Edit Ruangan Tugas & Hapus) */}
      <h3>3. Daftar Staff ({users.length} Akun)</h3>
      {loading && users.length === 0 ? <p>Memuat data...</p> : (
        <div style={{ overflowX: 'auto', background: 'white', borderRadius: '10px', border: '1px solid #ddd' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#2c3e50', color: 'white', textTransform:'uppercase' }}>
                <th style={{ padding: '15px', textAlign: 'left' }}>Nama</th>
                <th style={{ padding: '15px' }}>Username</th>
                <th style={{ padding: '15px' }}>Role</th>
                <th style={{ padding: '15px' }}>Ruangan Tugas (Pengawas)</th>
                <th style={{ padding: '15px' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px 15px' }}>{user.full_name}</td>
                  <td style={{ padding: '12px 15px', color:'#3498db' }}>{user.username}</td>
                  <td style={{ padding: '12px 15px' }}>
                    <span style={{padding:'5px 10px', borderRadius:'15px', background: user.role === 'admin' ? '#e74c3c' : (user.role === 'pengawas' ? '#f39c12' : '#2ecc71'), color:'white', fontSize:'0.85rem'}}>
                        {user.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '12px 15px' }}>
                    <select 
                        defaultValue={user.assigned_room || ''}
                        onChange={(e) => handleUpdateRoom(user.id, e.target.value)}
                        disabled={user.role !== 'pengawas'}
                        style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width:'150px', background: user.role !== 'pengawas' ? '#eee' : 'white' }}
                    >
                       <option value="">-- Pilih Ruangan --</option>
                       {FIXED_ROOMS.slice(1).map(room => <option key={room} value={room}>{room}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '12px 15px' }}>
                    <button onClick={() => handleDeleteUser(user.id, user.full_name)} style={{ padding: '8px 12px', background: '#e74c3c', color:'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}