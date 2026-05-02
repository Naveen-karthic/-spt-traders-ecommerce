import React, { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Search, ShoppingBag, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search functionality
    console.log('Searching for:', searchQuery);
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50">
      {/* Sidebar Container */}
      <div className="fixed top-0 left-0 h-full p-6 w-80">
        <AdminSidebar onLogout={handleLogout} />
      </div>

      {/* Main Content Area */}
      <div className="flex-grow ml-80 min-h-screen flex flex-col">
        {/* Admin Header - Glassmorphism Design */}
        <header className="h-20 px-8 flex items-center justify-between sticky top-0 z-30
          bg-gradient-to-r from-white/80 via-white/60 to-white/80
          backdrop-blur-xl
          border-b border-white/20
          shadow-lg shadow-slate-200/50
          rounded-b-2xl mx-4 mt-2">

          {/* Left - Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white p-1 shadow-lg">
                <img src="/firmLogo.jpg" alt="SPT Traders Logo" className="w-full h-full object-contain" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600
                  bg-clip-text text-transparent">
                  SPT Traders
                </h1>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                  Admin Panel
                </p>
              </div>
            </Link>
          </div>

          {/* Right - Navigation Actions */}
          <nav className="flex items-center gap-3 md:gap-4">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4
                  text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, orders..."
                  className="w-64 pl-10 pr-4 py-2.5 rounded-full
                    bg-white/50 backdrop-blur-sm
                    border border-slate-200/50
                    text-sm font-semibold text-slate-700
                    placeholder:text-slate-400
                    focus:outline-none focus:ring-2 focus:ring-blue-500/20
                    focus:border-blue-400
                    shadow-sm
                    transition-all duration-200"
                />
              </div>
            </form>

            {/* Cart Icon with Badge */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl
                bg-white/50 backdrop-blur-sm
                border border-slate-200/50
                shadow-sm
                hover:shadow-md hover:bg-white/70
                transition-all duration-200
                group"
            >
              <ShoppingBag className="w-5 h-5 text-slate-600 group-hover:text-blue-600
                transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full
                  bg-gradient-to-r from-red-500 to-pink-500
                  text-white text-[10px] font-black
                  flex items-center justify-center
                  shadow-lg shadow-red-500/30">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* User Info */}
            <div className="hidden lg:block text-right">
              <p className="text-sm font-bold text-slate-800">
                {user?.name || 'Admin User'}
              </p>
              <p className="text-[10px] font-semibold text-slate-500">
                {user?.email || 'admin@spttraders.com'}
              </p>
            </div>

            {/* Admin Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl
              bg-gradient-to-r from-blue-500/10 to-indigo-500/10
              border border-blue-200/50
              shadow-sm">
              <Shield className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-black text-blue-600 uppercase">
                Admin
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full
                bg-gradient-to-r from-red-500 to-pink-500
                text-white text-sm font-bold
                shadow-lg shadow-red-500/30
                hover:shadow-xl hover:shadow-red-500/40
                hover:scale-105
                transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </nav>
        </header>

        {/* Content Body */}
        <main className="flex-grow p-10">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </main>

        <footer className="p-10 text-center border-t border-border/20">
          <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">
            SPT TRADERS MANAGEMENT SUITE v2.0 • BUILT WITH PASSION
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
