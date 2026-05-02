import React from 'react';
import { ShoppingCart, User, Search, Menu, Sparkles, LogOut, Shield } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { cartCount } = useCart();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  // Determine admin button link based on current location
  const adminButtonLink = location.pathname === '/' ? '/admin' : '/';
  const adminButtonText = location.pathname === '/' ? 'Admin' : 'Home';

  const navLinks: { name: string; path: string }[] = [];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'py-3' : 'py-6'
      }`}
    >
      <div className="w-full px-4">
        <div className={`glass-premium rounded-[2rem] px-6 py-3 flex items-center justify-between shadow-2xl border-white/40 transition-all ${
          isScrolled ? 'mx-2' : ''
        }`}>
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="bg-white p-1 rounded-xl group-hover:rotate-6 transition-transform duration-300 shadow-lg">
              <img src="/firmLogo.jpg" alt="SPT Traders Logo" className="w-10 h-10 object-contain rounded-lg" />
            </div>
            <span className="text-2xl font-black tracking-tight text-primary">
              SPT<span className="text-accent underline decoration-4 decoration-accent/30">TRADERS</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-bold transition-all hover:text-accent relative py-1 ${
                  location.pathname === link.path ? 'text-accent' : 'text-text-muted'
                }`}
              >
                {link.name}
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute -bottom-1 left-0 right-0 h-1 bg-accent rounded-full"
                  />
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex relative group">
              <input
                type="text"
                placeholder="Find perfection..."
                className="pl-10 pr-4 py-2.5 bg-background/50 border border-border/50 rounded-2xl w-48 focus:w-64 focus:ring-2 focus:ring-accent transition-all outline-none text-sm font-medium"
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-text-muted" />
            </div>

            {/* Admin Dashboard Link - Only for admins */}
            {isAdmin && (
              <Link
                to={adminButtonLink}
                className={`hidden md:flex items-center gap-1.5 px-3 py-2.5 glass-premium rounded-xl transition-all hover:scale-105 active:scale-95 ${
                  location.pathname === '/' || location.pathname === '/admin' ? 'text-accent bg-accent/10' : 'text-text-muted hover:text-accent'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="text-sm font-bold">{adminButtonText}</span>
              </Link>
            )}

            <Link to="/cart" className="relative p-2.5 glass-premium rounded-xl text-text-muted hover:text-accent transition-all hover:scale-110 active:scale-95">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-red-500/30">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-text-main">{user?.name}</p>
                  <p className="text-xs text-text-muted">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 bg-red-500 text-white px-4 py-2.5 rounded-2xl hover:bg-red-600 transition-all shadow-xl shadow-red-500/20 active:scale-95 font-bold text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden sm:flex items-center space-x-2 bg-accent text-white px-6 py-2.5 rounded-2xl hover:bg-accent/90 transition-all shadow-xl shadow-accent/30 active:scale-95 font-bold text-sm">
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}

            <button className="lg:hidden p-2 text-primary">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
