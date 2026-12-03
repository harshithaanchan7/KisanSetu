import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import NotificationDropdown from '../components/NotificationDropdown';
import { Leaf, User, LogOut, History } from 'lucide-react';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isStaffOrAdmin = user && (user.role === 'ADMIN' || user.role === 'CENTRE_STAFF');
  const isFarmerContext = !isStaffOrAdmin;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-primary-700 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-secondary-500" />
            <span className="text-xl font-bold tracking-wide">KisanSetu</span>
          </Link>

          {/* Mobile Language Selector for Farmer */}
          {isFarmerContext && (
            <div className="flex md:hidden items-center ml-auto mr-2">
              <LanguageSelector />
            </div>
          )}

          <nav className="hidden md:flex gap-6 items-center">
            <Link to="/centres" className="hover:text-primary-100 transition">
              {isFarmerContext ? t('nav.findCentres') : 'Find Centres'}
            </Link>

            {user ? (
              <>
                <Link to={`/${user.role.toLowerCase()}/dashboard`} className="hover:text-primary-100 transition">
                  {isFarmerContext ? t('nav.dashboard') : 'Dashboard'}
                </Link>
                {isFarmerContext && (
                  <Link to="/farmer/history" className="flex items-center gap-1.5 hover:text-primary-100 transition">
                    <History className="h-4 w-4" />
                    {t('nav.history') || 'History'}
                  </Link>
                )}
                <div className="flex items-center gap-4 border-l border-primary-600 pl-4 ml-2">
                  {isFarmerContext && <LanguageSelector />}
                  <NotificationDropdown />
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    <span className="text-sm font-medium">{user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-1 hover:text-red-400 transition"
                    title={isFarmerContext ? t('nav.logout') : 'Logout'}
                    aria-label="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                {isFarmerContext && <LanguageSelector />}
                <Link to="/login" className="bg-secondary-500 hover:bg-secondary-600 text-white px-5 py-2 rounded-full font-medium transition shadow-sm">
                  {isFarmerContext ? t('nav.loginRegister') : 'Login / Register'}
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-2">© 2026 KisanSetu. Smart India Hackathon Prototype.</p>
          <p className="text-sm">
            {isFarmerContext ? t('nav.tagline') : 'Smart Procurement. Less Waiting. More Transparency.'}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
