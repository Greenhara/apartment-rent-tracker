import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import appLogo from '../media/main-logo-rent-apartment-tracker.jpeg';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentMonth = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const isDashboard = location.pathname === '/';
  const isCalendar = location.pathname === '/calendar';
  const isTasks = location.pathname === '/tasks';
  const isShootings = location.pathname === '/shootings';
  const year = new Date().getFullYear();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="app-header">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
              <img
                src={appLogo}
                alt=""
                className="h-9 w-16 shrink-0 rounded-md object-cover shadow-sm sm:h-10 sm:w-[72px]"
              />
              <span className="min-w-0">
                <span className="block truncate text-lg font-semibold tracking-tight sm:text-xl">
                  Rent Tracker
                </span>
                <span className="block truncate text-xs opacity-80 sm:text-sm">{currentMonth}</span>
              </span>
            </Link>
            <ThemeToggle />
            {user?.email && (
              <span className="header-chip hidden max-w-[180px] truncate rounded-full px-2.5 py-1 text-xs md:inline">
                {user.email}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className={`btn btn-small ${isDashboard ? 'header-nav-active' : 'btn-ghost'}`}
            >
              Dashboard
            </Link>
            <Link
              to="/calendar"
              className={`btn btn-small ${isCalendar ? 'header-nav-active' : 'btn-ghost'}`}
            >
              Calendar
            </Link>
            <Link
              to="/tasks"
              className={`btn btn-small ${isTasks ? 'header-nav-active' : 'btn-ghost'}`}
            >
              Tasks
            </Link>
            <Link
              to="/shootings"
              className={`btn btn-small ${isShootings ? 'header-nav-active' : 'btn-ghost'}`}
            >
              Shootings
            </Link>
            <button type="button" className="btn btn-small btn-ghost" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>Family property management</p>
        <p className="mt-1 text-xs opacity-80">
          © {year} All rights reserved. Developed by Hara.
        </p>
      </footer>
    </div>
  );
}
