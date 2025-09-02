import React from 'react';
import { motion } from 'framer-motion';
import MovieCard from './MovieCard';
import LoadingSpinner from '../common/LoadingSpinner';

const MovieGrid = ({ 
  movies = [], 
  loading = false, 
  error = null,
  onMovieExpand,
  title,
  showActions = true,
  emptyMessage = "No movies found"
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <div className="bg-netflix-darkGray rounded-lg p-8 inline-block">
          <p className="text-netflix-red text-lg font-medium mb-2">Oops! Something went wrong</p>
          <p className="text-netflix-lightGray">{error}</p>
        </div>
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="bg-netflix-darkGray rounded-lg p-8 inline-block">
          <p className="text-netflix-lightGray text-lg">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {title && (
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {movies.length > 0 && (
            <span className="text-netflix-lightGray text-sm">
              {movies.length} movie{movies.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {movies.map((movie, index) => (
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            <MovieCard
              movie={movie}
              onExpand={onMovieExpand}
              showActions={showActions}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default MovieGrid;