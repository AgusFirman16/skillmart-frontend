import { useState } from 'react';
import { api } from '../api/api';

export default function LoginPage({ onSuccess, onBackToCatalog }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'pelanggan',
    bio: '',
    contact: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = isRegister
        ? await api.register(form)
        : await api.login({ email: form.email, password: form.password });

      localStorage.setItem('skillmart_token', data.token);
      localStorage.setItem('skillmart_user', JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
      }));
      onSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-hero">
        <h1>SKILLMART</h1>
        <p style={{ fontSize: '1.15rem', opacity: 0.9, maxWidth: 420 }}>
          Platform Marketplace Layanan Jasa dan Keahlian Profesional secara Daring.
          Temukan penyedia jasa tepercaya atau tawarkan keahlian Anda.
        </p>
        <button
          className="btn btn-outline"
          style={{ marginTop: 28, width: 'fit-content', background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.6)' }}
          onClick={onBackToCatalog}
        >
          ← Jelajahi Katalog Tanpa Login
        </button>
      </div>

      <div className="auth-form-panel">
        <div className="auth-box">
          <h2 style={{ fontSize: '1.75rem', marginBottom: 6 }}>
            {isRegister ? 'Daftar Akun Baru' : 'Masuk ke Akun'}
          </h2>
          <p className="muted" style={{ marginBottom: 22 }}>
            {isRegister ? 'Pilih peran sebagai Pelanggan atau Penyedia Jasa' : 'Masuk sebagai Pelanggan atau Penyedia Jasa'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input
                    className="input"
                    required
                    placeholder="Contoh: Agus Firman"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Peran Akun</label>
                  <select
                    className="input"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="pelanggan">Pelanggan (Pencari Jasa)</option>
                    <option value="penyedia">Penyedia Jasa (Freelancer)</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Alamat Email</label>
              <input
                type="email"
                className="input"
                required
                placeholder="nama@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Kata Sandi</label>
              <input
                type="password"
                className="input"
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {isRegister && (
              <>
                <div className="form-group">
                  <label className="form-label">Nomor WhatsApp / Kontak</label>
                  <input
                    className="input"
                    placeholder="0812xxxxxxxx"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bio Singkat</label>
                  <input
                    className="input"
                    placeholder="Contoh: Web Developer & Teknisi IT"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                </div>
              </>
            )}

            <button className="btn btn-primary" style={{ width: '100%', padding: 12 }} disabled={loading}>
              {loading ? 'Memproses...' : isRegister ? 'DAFTAR SEKARANG' : 'MASUK'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.92rem' }}>
            {isRegister ? 'Sudah punya akun?' : 'Belum punya akun SkillMart?'}{' '}
            <button
              type="button"
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              style={{ background: 'none', border: 'none', color: '#7a1c24', fontWeight: 700, cursor: 'pointer' }}
            >
              {isRegister ? 'Masuk di sini' : 'Daftar di sini'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
