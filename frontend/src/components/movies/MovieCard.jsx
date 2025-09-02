import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Clock, Play, Star, Calendar, Timer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { favoritesAPI, watchlistAPI } from '../../services/api';
import { getMoviePosterUrl } from '../../utils/imageUtils';
import toast from 'react-hot-toast';

const MovieCard = ({ movie, onExpand, showActions = true }) => {
  const { user } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const queryClient = useQueryClient();

  const addToFavoritesMutation = useMutation({
    mutationFn: (favoriteData) => favoritesAPI.addToFavorites(favoriteData),
    onSuccess: () => {
      queryClient.invalidateQueries(['favorites']);
      toast.success('Added to favorites!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to favorites');
    },
  });

  const addToWatchlistMutation = useMutation({
    mutationFn: (watchlistData) => watchlistAPI.addToWatchlist(watchlistData),
    onSuccess: () => {
      queryClient.invalidateQueries(['watchlist']);
      toast.success('Added to watch list!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to watch list');
    },
  });

  const handleAddToFavorites = (e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to add favorites');
      return;
    }

    addToFavoritesMutation.mutate({
      user: { id: user.id },
      movie: { id: movie.id },
      rating: null,
      review: null,
    });
  };

  const handleAddToWatchlist = (e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to add to watch list');
      return;
    }

    addToWatchlistMutation.mutate({
      user: { id: user.id },
      movie: { id: movie.id },
      notes: '',
      priority: 0,
    });
  };


  const formatRuntime = (runtime) => {
    if (!runtime) return 'N/A';
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const formatRating = (rating) => {
    return rating ? parseFloat(rating).toFixed(1) : 'N/A';
  };

  const handleCardClick = () => {
    if (onExpand) {
      onExpand(movie);
    }
  };

  return (
    <motion.div
      className="movie-card group"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
      onClick={handleCardClick}
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-netflix-darkGray">
        {/* Movie Poster */}
        {getMoviePosterUrl(movie) && !imageError ? (
          <img
            src={getMoviePosterUrl(movie)}
            alt={movie.title}
            className="w-full h-full object-cover"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            style={{ display: imageError ? 'none' : 'block' }}
          />
        ) : null}
        
        {/* Fallback when no poster or image error */}
        {(!getMoviePosterUrl(movie) || imageError) && (
          <div className="w-full h-full flex items-center justify-center bg-netflix-darkGray">
            <div className="text-center p-4">
              <div className="h-16 w-16 bg-netflix-gray rounded-lg flex items-center justify-center mx-auto mb-3">
                <Play className="h-8 w-8 text-netflix-lightGray" />
              </div>
              <p className="text-netflix-lightGray font-medium text-sm text-center line-clamp-2">
                {movie.title}
              </p>
            </div>
          </div>
        )}

        {/* Hover Overlay */}
        <motion.div
          className="movie-card-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex flex-col items-center space-y-3">
            {/* Action Buttons */}
            {showActions && user && (
              <div className="flex space-x-2">
                <motion.button
                  onClick={handleAddToFavorites}
                  disabled={addToFavoritesMutation.isLoading}
                  className="bg-netflix-red/20 backdrop-blur-sm rounded-full p-2 hover:bg-netflix-red/30 transition-colors disabled:opacity-50"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Heart className="h-4 w-4 text-white" />
                </motion.button>
                <motion.button
                  onClick={handleAddToWatchlist}
                  disabled={addToWatchlistMutation.isLoading}
                  className="bg-netflix-darkGray/20 backdrop-blur-sm rounded-full p-2 hover:bg-netflix-darkGray/30 transition-colors disabled:opacity-50"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Clock className="h-4 w-4 text-white" />
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Rating Badge */}
        {movie.rating && (
          <div className="absolute top-2 left-2 bg-netflix-black/80 backdrop-blur-sm rounded-full px-2 py-1 flex items-center space-x-1">
            <Star className="h-3 w-3 text-yellow-400" fill="currentColor" />
            <span className="text-white text-xs font-medium">{formatRating(movie.rating)}</span>
          </div>
        )}
      </div>

      {/* Movie Info */}
      <div className="pt-3 space-y-2">
        <h3 className="text-white font-semibold text-sm line-clamp-2 leading-tight">
          {movie.title}
        </h3>
        
        <div className="flex items-center justify-between text-xs text-netflix-lightGray">
          <div className="flex items-center space-x-1">
            <Calendar className="h-3 w-3" />
            <span>{movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A'}</span>
          </div>
          
          <div className="flex items-center space-x-1">
            <Timer className="h-3 w-3" />
            <span>{formatRuntime(movie.runtime)}</span>
          </div>
        </div>

        {movie.director && (
          <p className="text-netflix-lightGray text-xs">
            Dir: {movie.director.name}
          </p>
        )}

        {/* Description Preview */}
        {movie.description && (
          <p className="text-netflix-lightGray text-xs line-clamp-2 leading-relaxed">
            {movie.description}
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default MovieCard;