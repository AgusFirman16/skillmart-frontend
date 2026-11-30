import { useState } from 'react';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import CatalogPage from './pages/CatalogPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('skillmart_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState('catalog');

  const handleLogout = () => {
    localStorage.removeItem('skillmart_token');
    localStorage.removeItem('skillmart_user');
    setUser(null);
    setPage('login');
  };

  if (page === 'login') {
    return (
      <LoginPage
        onSuccess={(u) => {
          setUser(u);
          setPage('catalog');
        }}
        onBackToCatalog={() => setPage('catalog')}
      />
    );
  }

  return (
    <div>
      <Navbar user={user} currentPage={page} onNavigate={setPage} onLogout={handleLogout} />
      {page === 'catalog' && (
        <CatalogPage
          user={user}
          onRequireLogin={() => setPage('login')}
          onOrderSuccess={() => setPage('orders')}
        />
      )}
      {page === 'orders' && user && <OrdersPage user={user} />}
      {page === 'profile' && user && <ProfilePage onLogout={handleLogout} />}
    </div>
  );
}
