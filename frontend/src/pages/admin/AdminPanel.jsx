import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Film, 
  Users, 
  Plus, 
  Settings, 
  FileText,
  TrendingUp,
  Database
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminDashboard from '../../components/admin/AdminDashboard';
import AdminMovies from '../../components/admin/AdminMovies';
import AdminUsers from '../../components/admin/AdminUsers';
import AdminGenres from '../../components/admin/AdminGenres';
import AdminDirectors from '../../components/admin/AdminDirectors';
import { useAuth } from '../../context/AuthContext';

const AdminPanel = () => {
  const { user, isAdmin } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Check if user has admin privileges
  if (!isAdmin()) {
    return (
      <div className="min-h-screen bg-netflix-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-netflix-red mb-4">403</h1>
          <p className="text-netflix-lightGray text-lg mb-2">Access Denied</p>
          <p className="text-netflix-lightGray">You don't have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  const sidebarItems = [
    { 
      path: '/admin', 
      label: 'Dashboard', 
      icon: BarChart3,
      exact: true
    },
    { 
      path: '/admin/movies', 
      label: 'Movies', 
      icon: Film
    },
    { 
      path: '/admin/users', 
      label: 'Users', 
      icon: Users
    },
    { 
      path: '/admin/genres', 
      label: 'Genres', 
      icon: Database
    },
    { 
      path: '/admin/directors', 
      label: 'Directors', 
      icon: FileText
    },
  ];

  return (
    <div className="min-h-screen bg-netflix-black flex">
      {/* Sidebar */}
      <AdminSidebar 
        items={sidebarItems}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
        <div className="p-6">
          {/* Header */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
                <p className="text-netflix-lightGray mt-1">
                  Welcome back, {user?.firstName}
                </p>
              </div>
              <div className="flex items-center space-x-2 text-netflix-lightGray text-sm">
                <Settings className="h-4 w-4" />
                <span>BrowseFlix Admin</span>
              </div>
            </div>
          </motion.div>

          {/* Content Routes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/movies" element={<AdminMovies />} />
              <Route path="/users" element={<AdminUsers />} />
              <Route path="/genres" element={<AdminGenres />} />
              <Route path="/directors" element={<AdminDirectors />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;