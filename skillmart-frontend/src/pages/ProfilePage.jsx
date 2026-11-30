import { useEffect, useState } from 'react';
import { api } from '../api/api';

export default function ProfilePage({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: 16 }}>Profil Pengguna</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {!profile ? (
        <p className="muted">Memuat profil...</p>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <div className="avatar-circle" style={{ width: 56, height: 56, fontSize: '1.3rem', background: '#7a1c24', color: '#fff' }}>
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2>{profile.name}</h2>
              <span className="badge badge-maroon" style={{ textTransform: 'capitalize' }}>{profile.role}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10, fontSize: '0.95rem' }}>
            <div><strong>Email:</strong> {profile.email}</div>
            <div><strong>Kontak / WhatsApp:</strong> {profile.contact || '-'}</div>
            <div><strong>Bio:</strong> {profile.bio || '-'}</div>
          </div>

          <button className="btn btn-danger" style={{ marginTop: 22 }} onClick={onLogout}>
            Keluar dari Akun
          </button>
        </div>
      )}
    </div>
  );
}
