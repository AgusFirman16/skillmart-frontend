import { useState } from 'react';

export default function Navbar({ user, currentPage, onNavigate, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'SM';

  const go = (page) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            ☰
          </button>
          <span className="brand" onClick={() => go('catalog')}>SKILLMART</span>
        </div>

        <nav className="nav-links">
          <button className={`nav-btn ${currentPage === 'catalog' ? 'active' : ''}`} onClick={() => go('catalog')}>
            Katalog Jasa
          </button>
          {user && (
            <button className={`nav-btn ${currentPage === 'orders' ? 'active' : ''}`} onClick={() => go('orders')}>
              Pesanan Saya
            </button>
          )}
          {user && (
            <button className={`nav-btn ${currentPage === 'profile' ? 'active' : ''}`} onClick={() => go('profile')}>
              Profil
            </button>
          )}
        </nav>

        <div className="nav-user">
          {user ? (
            <>
              <div className="avatar-circle" title={user.name}>{initials}</div>
              <button className="nav-btn desktop-only" onClick={onLogout} style={{ background: 'rgba(0,0,0,0.2)' }}>
                Keluar
              </button>
            </>
          ) : (
            <button className="btn btn-sm" style={{ background: '#fff', color: '#7a1c24' }} onClick={() => go('login')}>
              Masuk / Daftar
            </button>
          )}
        </div>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <button className="nav-btn" style={{ textAlign: 'left' }} onClick={() => go('catalog')}>Katalog Jasa</button>
        {user && (
          <>
            <button className="nav-btn" style={{ textAlign: 'left' }} onClick={() => go('orders')}>Pesanan Saya</button>
            <button className="nav-btn" style={{ textAlign: 'left' }} onClick={() => go('profile')}>Profil</button>
            <button className="nav-btn" style={{ textAlign: 'left', color: '#fecaca' }} onClick={onLogout}>Keluar ({user.name})</button>
          </>
        )}
        {!user && (
          <button className="nav-btn" style={{ textAlign: 'left' }} onClick={() => go('login')}>Masuk / Daftar</button>
        )}
      </div>
    </header>
  );
}
