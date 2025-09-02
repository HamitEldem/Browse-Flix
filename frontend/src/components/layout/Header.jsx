import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Film, Search, User, LogOut, Settings, Heart, Clock, Shield, Sparkles, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsProfileOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-netflix-black/95 backdrop-blur-sm border-b border-netflix-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <Film className="h-8 w-8 text-netflix-red" />
            <span className="text-2xl font-bold text-white">BrowseFlix</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-netflix-lightGray hover:text-white transition-colors font-medium"
            >
              Home
            </Link>
            <Link
              to="/movies"
              className="text-netflix-lightGray hover:text-white transition-colors font-medium"
            >
              Movies
            </Link>
            {user && (
              <>
                <Link
                  to="/favorites"
                  className="text-netflix-lightGray hover:text-white transition-colors font-medium"
                >
                  My List
                </Link>
                <Link
                  to="/watchlist"
                  className="text-netflix-lightGray hover:text-white transition-colors font-medium"
                >
                  Watchlist
                </Link>
                <Link
                  to="/recommendations"
                  className="text-netflix-lightGray hover:text-white transition-colors font-medium flex items-center"
                >
                  <Sparkles className="h-4 w-4 mr-1" />
                  AI Picks
                </Link>
                <Link
                  to="/quizzes"
                  className="text-netflix-lightGray hover:text-white transition-colors font-medium flex items-center"
                >
                  <Brain className="h-4 w-4 mr-1" />
                  Quizzes
                </Link>
                {isAdmin() && (
                  <Link
                    to="/admin"
                    className="text-netflix-lightGray hover:text-white transition-colors font-medium"
                  >
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* Search and Profile */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="hidden sm:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-netflix-lightGray" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies..."
                  className="bg-netflix-darkGray border border-netflix-gray rounded-full py-2 pl-10 pr-4 text-white placeholder-netflix-lightGray focus:outline-none focus:border-netflix-red transition-colors w-64"
                />
              </div>
            </form>

            {/* Profile Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center space-x-2 text-netflix-lightGray hover:text-white transition-colors"
                >
                  <User className="h-6 w-6" />
                  <span className="hidden sm:block font-medium">{user.username}</span>
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-48 bg-netflix-darkGray rounded-lg shadow-xl border border-netflix-gray"
                    >
                      <div className="p-3 border-b border-netflix-gray">
                        <p className="text-white font-medium">{user.username}</p>
                        <p className="text-netflix-lightGray text-sm">{user.email}</p>
                        {isAdmin() && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-netflix-red text-white mt-2">
                            <Shield className="h-3 w-3 mr-1" />
                            Admin
                          </span>
                        )}
                      </div>

                      <div className="py-2">
                        <Link
                          to="/profile"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center px-3 py-2 text-netflix-lightGray hover:text-white hover:bg-netflix-gray transition-colors"
                        >
                          <Settings className="h-4 w-4 mr-3" />
                          Profile Settings
                        </Link>
                        <Link
                          to="/favorites"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center px-3 py-2 text-netflix-lightGray hover:text-white hover:bg-netflix-gray transition-colors"
                        >
                          <Heart className="h-4 w-4 mr-3" />
                          My Favorites
                        </Link>
                        <Link
                          to="/watchlist"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center px-3 py-2 text-netflix-lightGray hover:text-white hover:bg-netflix-gray transition-colors"
                        >
                          <Clock className="h-4 w-4 mr-3" />
                          Watch Later
                        </Link>
                        <Link
                          to="/recommendations"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center px-3 py-2 text-netflix-lightGray hover:text-white hover:bg-netflix-gray transition-colors"
                        >
                          <Sparkles className="h-4 w-4 mr-3" />
                          AI Recommendations
                        </Link>
                        {isAdmin() && (
                          <Link
                            to="/admin"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center px-3 py-2 text-netflix-lightGray hover:text-white hover:bg-netflix-gray transition-colors"
                          >
                            <Shield className="h-4 w-4 mr-3" />
                            Admin Panel
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-netflix-gray py-2">
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-3 py-2 text-netflix-lightGray hover:text-white hover:bg-netflix-gray transition-colors"
                        >
                          <LogOut className="h-4 w-4 mr-3" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-netflix-lightGray hover:text-white transition-colors font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="sm:hidden px-4 pb-3">
        <form onSubmit={handleSearch}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-netflix-lightGray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies..."
              className="w-full bg-netflix-darkGray border border-netflix-gray rounded-full py-2 pl-10 pr-4 text-white placeholder-netflix-lightGray focus:outline-none focus:border-netflix-red transition-colors"
            />
          </div>
        </form>
      </div>
    </header>
  );
};

export default Header;