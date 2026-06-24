import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <header className="app-header">
        <Link to="/" className="logo">
          Rent Tracker
        </Link>
        <nav>
          <Link to="/">Dashboard</Link>
          <button type="button" className="btn-link" onClick={handleLogout}>
            Log Out
          </button>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">Family Property Management</footer>
    </div>
  );
}
