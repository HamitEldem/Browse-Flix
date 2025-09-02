import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Play, Info, TrendingUp, Star, Clock } from 'lucide-react';
import { movieAPI } from '../services/api';
import MovieGrid from '../components/movies/MovieGrid';
import MovieModal from '../components/movies/MovieModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { getMoviePosterUrl } from '../utils/imageUtils';

const Home = () => {
  const { user } = useAuth();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [expandedMovie, setExpandedMovie] = useState(null);

  // Fetch featured movies
  const { data: featuredMovies, isLoading: featuredLoading } = useQuery({
    queryKey: ['movies', 'featured'],
    queryFn: () => movieAPI.getTopRatedMovies({ size: 1 }),
  });

  // Fetch top rated movies
  const { data: topRatedMovies, isLoading: topRatedLoading } = useQuery({
    queryKey: ['movies', 'top-rated'],
    queryFn: () => movieAPI.getTopRatedMovies({ size: 12 }),
  });

  // Fetch recent movies
  const { data: recentMovies, isLoading: recentLoading } = useQuery({
    queryKey: ['movies', 'recent'],
    queryFn: () => movieAPI.getAllMoviesPaginated({ size: 12, sort: 'createdAt,desc' }),
  });

  const featuredMovie = featuredMovies?.data?.content?.[0];

  const handleMoviePlay = (movie) => {
    setSelectedMovie(movie);
    console.log('Playing movie:', movie);
  };

  const handleMovieExpand = (movie) => {
    setExpandedMovie(movie);
  };

  const handleCloseModal = () => {
    setExpandedMovie(null);
  };

  const formatRuntime = (runtime) => {
    if (!runtime) return '';
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-netflix-black">
      {/* Hero Section */}
      {featuredMovie && (
        <section className="relative h-screen flex items-center">
          {/* Background */}
          <div className="absolute inset-0">
{getMoviePosterUrl(featuredMovie) ? (
              <div className="relative h-full">
                <img
                  src={getMoviePosterUrl(featuredMovie)}
                  alt={featuredMovie.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-hero-gradient" />
                <div className="absolute inset-0 bg-netflix-gradient" />
              </div>
            ) : (
              <div className="h-full bg-gradient-to-r from-netflix-darkGray to-netflix-gray" />
            )}
          </div>

          {/* Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-lg">
              <motion.h1
                className="text-4xl md:text-6xl font-bold text-white mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                {featuredMovie.title}
              </motion.h1>

              <motion.div
                className="flex items-center space-x-4 mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                {featuredMovie.rating && (
                  <div className="flex items-center space-x-1">
                    <Star className="h-5 w-5 text-yellow-400" fill="currentColor" />
                    <span className="text-white font-medium">
                      {parseFloat(featuredMovie.rating).toFixed(1)}
                    </span>
                  </div>
                )}
                {featuredMovie.releaseDate && (
                  <span className="text-netflix-lightGray">
                    {new Date(featuredMovie.releaseDate).getFullYear()}
                  </span>
                )}
                {featuredMovie.runtime && (
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4 text-netflix-lightGray" />
                    <span className="text-netflix-lightGray">
                      {formatRuntime(featuredMovie.runtime)}
                    </span>
                  </div>
                )}
              </motion.div>

              {featuredMovie.description && (
                <motion.p
                  className="text-netflix-lightGray text-lg mb-8 line-clamp-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  {featuredMovie.description}
                </motion.p>
              )}

              <motion.div
                className="flex items-center space-x-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <button 
                  onClick={() => handleMovieExpand(featuredMovie)}
                  className="btn-secondary flex items-center space-x-2 text-lg px-8 py-3"
                >
                  <Info className="h-5 w-5" />
                  <span>More Info</span>
                </button>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Content Sections */}
      <main className="relative z-10 space-y-12 pb-20">
        {/* Welcome Message */}
        {user && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold text-white mb-2">
                Welcome back, {user.username}! 👋
              </h2>
              <p className="text-netflix-lightGray">
                Discover your next favorite movie
              </p>
            </motion.div>
          </section>
        )}

        {/* Top Rated Movies */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3 mb-8">
            <TrendingUp className="h-6 w-6 text-netflix-red" />
            <h2 className="text-2xl font-bold text-white">Top Rated</h2>
          </div>
          
          {topRatedLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="large" />
            </div>
          ) : (
            <MovieGrid
              movies={topRatedMovies?.data?.content || []}
              onMovieExpand={handleMovieExpand}
              loading={topRatedLoading}
            />
          )}
        </section>

        {/* Recent Movies */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3 mb-8">
            <Clock className="h-6 w-6 text-netflix-red" />
            <h2 className="text-2xl font-bold text-white">Recently Added</h2>
          </div>
          
          {recentLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="large" />
            </div>
          ) : (
            <MovieGrid
              movies={recentMovies?.data?.content || []}
              onMovieExpand={handleMovieExpand}
              loading={recentLoading}
            />
          )}
        </section>
      </main>

      {/* Movie Modal */}
      <MovieModal
        movie={expandedMovie}
        isOpen={!!expandedMovie}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default Home;