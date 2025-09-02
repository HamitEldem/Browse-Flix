import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Film, 
  Heart, 
  Clock, 
  TrendingUp, 
  Calendar,
  Database,
  Activity
} from 'lucide-react';
import { adminAPI, movieAPI, userAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  // Fetch dashboard statistics
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminAPI.getDashboardStats(),
  });

  const { data: usersData } = useQuery({
    queryKey: ['users', 'count'],
    queryFn: () => userAPI.getAllUsers(),
  });

  const { data: moviesData } = useQuery({
    queryKey: ['movies', 'count'],
    queryFn: () => movieAPI.getAllMovies(),
  });

  const stats = statsData?.data || {};
  const totalUsers = usersData?.data?.length || 0;
  const totalMovies = moviesData?.data?.length || 0;

  const dashboardCards = [
    {
      title: 'Total Users',
      value: totalUsers,
      icon: Users,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      title: 'Total Movies',
      value: totalMovies,
      icon: Film,
      color: 'text-netflix-red',
      bgColor: 'bg-netflix-red/10',
    },
    {
      title: 'Total Favorites',
      value: stats.totalFavorites || 0,
      icon: Heart,
      color: 'text-pink-400',
      bgColor: 'bg-pink-400/10',
    },
    {
      title: 'Total Watchlist',
      value: stats.totalWatchlist || 0,
      icon: Clock,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/10',
    },
  ];

  if (statsLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoadingSpinner size="large" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              className="bg-netflix-darkGray rounded-lg p-6 border border-netflix-gray"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-netflix-lightGray text-sm font-medium">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-white mt-2">
                    {card.value.toLocaleString()}
                  </p>
                  <div className="flex items-center mt-2">
                    <span className={`text-sm ${card.changeType === 'positive' ? 'text-green-400' : 'text-red-400'}`}>
                      {card.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <Icon className={`h-6 w-6 ${card.color}`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <motion.div
        className="bg-netflix-darkGray rounded-lg p-6 border border-netflix-gray"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => navigate('/admin/movies')}
            className="flex items-center space-x-3 p-4 bg-netflix-gray rounded-lg hover:bg-netflix-lightGray/10 transition-colors text-left"
          >
            <div className="p-2 bg-netflix-red/10 rounded-lg">
              <Film className="h-5 w-5 text-netflix-red" />
            </div>
            <div>
              <p className="text-white font-medium">Add New Movie</p>
              <p className="text-netflix-lightGray text-sm">Create a new movie entry</p>
            </div>
          </button>

          <button 
            onClick={() => navigate('/admin/users')}
            className="flex items-center space-x-3 p-4 bg-netflix-gray rounded-lg hover:bg-netflix-lightGray/10 transition-colors text-left"
          >
            <div className="p-2 bg-blue-400/10 rounded-lg">
              <Users className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-white font-medium">Manage Users</p>
              <p className="text-netflix-lightGray text-sm">View and edit user accounts</p>
            </div>
          </button>

          <button 
            onClick={() => navigate('/admin/genres')}
            className="flex items-center space-x-3 p-4 bg-netflix-gray rounded-lg hover:bg-netflix-lightGray/10 transition-colors text-left"
          >
            <div className="p-2 bg-green-400/10 rounded-lg">
              <Database className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-white font-medium">Manage Genres</p>
              <p className="text-netflix-lightGray text-sm">Configure genres and categories</p>
            </div>
          </button>
        </div>
      </motion.div>




    </div>
  );
};

export default AdminDashboard;