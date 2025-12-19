import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, X, User, Settings, LogOut, ShieldCheck, Sun, Moon, PlusCircle } from 'lucide-react';
import { Logo } from './Logo';
import { AuthStatusResponse, Theme } from '../types';
import { fetchAuthStatus, signOut } from '../api';

interface HeaderProps {
  theme: Theme;
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme }) => {
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const data = await fetchAuthStatus();
        setAuthStatus(data);
      } catch (error) {
        console.error("Failed to fetch auth status", error);
        setAuthStatus({ logged: false });
      } finally {
        setLoading(false);
      }
    };
    loadAuth();
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      const response = await signOut();
      if (response.success) {
        setAuthStatus({ logged: false });
        setIsProfileOpen(false);
        setIsMenuOpen(false);
        navigate('/');
      }
    } catch (error) {
      console.error("Failed to sign out", error);
    }
  };

  const navLinks = [
    { name: 'About', path: '/about' },
    { name: 'Failures', path: '/failures' },
    { name: 'Contribute', path: '/contribute' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-16">
          
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-3 group cursor-pointer" aria-label="Home">
              <Logo />
            </Link>
          </div>

          {/* Center: Nav Links */}
          <nav className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 space-x-1">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 transform hover:scale-105 ${
                    active
                      ? 'bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400 scale-105'
                      : 'text-slate-600 dark:text-slate-300 hover:text-lime-600 dark:hover:text-lime-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
                  )}
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Side: CTA & Auth */}
          <div className="hidden md:flex items-center space-x-4">
             {/* Submit CTA Button */}
             <Link 
                to="/contribute"
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-lime-400 text-white dark:text-lime-950 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 hover:bg-slate-800 dark:hover:bg-lime-500"
             >
                <PlusCircle size={16} />
                <span>Submit</span>
             </Link>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-2"></div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {loading ? (
               <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
            ) : authStatus?.logged ? (
              <div className="flex items-center gap-3">
                {/* Notification */}
                <Link 
                  to="/notification"
                  className="relative cursor-pointer text-slate-600 dark:text-slate-300 hover:text-lime-600 dark:hover:text-lime-400 transition-colors p-1"
                >
                  <Bell size={20} />
                  {(authStatus['notification-number'] || 0) > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-lime-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-950">
                      {authStatus['notification-number']}
                    </span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 focus:outline-none ml-2"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-lime-400 to-lime-500 flex items-center justify-center text-lime-950 font-bold text-sm shadow-sm ring-2 ring-transparent hover:ring-lime-200 dark:hover:ring-lime-900 transition-all">
                      {authStatus.username?.[0].toUpperCase()}
                    </div>
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl shadow-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ring-1 ring-black ring-opacity-5 py-1 focus:outline-none transform transition-all duration-200 origin-top-right">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Signed in as</p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          @{authStatus.username}
                        </p>
                      </div>
                      
                      {authStatus.admin && (
                        <Link to="/admin" className="group flex items-center px-4 py-2 text-sm text-lime-600 dark:text-lime-400 hover:bg-slate-50 dark:hover:bg-slate-800">
                          <ShieldCheck size={16} className="mr-3" />
                          Admin Panel
                        </Link>
                      )}
                      
                      <Link to="/profile" className="group flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                        <User size={16} className="mr-3 text-slate-400 group-hover:text-lime-500" />
                        Profile
                      </Link>
                      <Link to="/settings" className="group flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                        <Settings size={16} className="mr-3 text-slate-400 group-hover:text-lime-500" />
                        Settings
                      </Link>
                      
                      <div className="border-t border-slate-100 dark:border-slate-800 mt-1">
                        <button 
                          onClick={handleSignOut}
                          className="w-full group flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"
                        >
                          <LogOut size={16} className="mr-3" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">
                  Log in
                </Link>
                <Link to="/signup" className="px-5 py-2 text-sm font-bold text-lime-950 bg-lime-400 hover:bg-lime-500 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-4">
             <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 dark:text-slate-400"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-1 shadow-xl">
           {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive(link.path)
                  ? 'bg-lime-50 dark:bg-lime-900/20 text-lime-700 dark:text-lime-400'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-lime-50 dark:hover:bg-lime-900/10 hover:text-lime-600 dark:hover:text-lime-400'
              }`}
            >
              <div className="flex items-center gap-2">
                 {isActive(link.path) && <span className="w-2 h-2 rounded-full bg-lime-500"></span>}
                 {link.name}
              </div>
            </Link>
          ))}
          
          <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
            {loading ? (
              <p className="text-sm text-slate-500 px-3">Loading...</p>
            ) : authStatus?.logged ? (
              <div className="space-y-1">
                 <div className="px-3 py-2 flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-lime-400 flex items-center justify-center text-lime-950 font-bold text-sm">
                      {authStatus.username?.[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">@{authStatus.username}</p>
                      {authStatus.admin && <span className="text-xs text-lime-600 font-semibold">Administrator</span>}
                    </div>
                 </div>
                 {authStatus.admin && (
                    <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-lime-600 hover:bg-slate-100 dark:hover:bg-slate-800">
                       Admin Panel
                    </Link>
                 )}
                 <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
                    Profile
                 </Link>
                 <Link to="/settings" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
                    Settings
                 </Link>
                 <button 
                   onClick={handleSignOut}
                   className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                 >
                    Sign out
                 </button>
              </div>
            ) : (
              <div className="space-y-2 px-3">
                 <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block w-full text-center px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                    Log in
                 </Link>
                 <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="block w-full text-center px-4 py-2 rounded-lg bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-sm">
                    Sign up
                 </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
