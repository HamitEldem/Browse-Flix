import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Heart, Clock, Star, Calendar, Timer, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { favoritesAPI, watchlistAPI } from '../../services/api';
import { getMoviePosterUrl } from '../../utils/imageUtils';
import toast from 'react-hot-toast';

const MovieModal = ({ movie, isOpen, onClose }) => {
  const { user } = useAuth();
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

  const handleAddToFavorites = () => {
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

  const handleAddToWatchlist = () => {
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

  if (!movie) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-netflix-darkGray rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with poster and main info */}
              <div className="relative">
                {/* Background Image */}
                {getMoviePosterUrl(movie) && (
                  <div className="absolute inset-0 opacity-20">
                    <img
                      src={getMoviePosterUrl(movie)}
                      alt={movie.title}
                      className="w-full h-full object-cover blur-sm"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-netflix-darkGray via-netflix-darkGray/50 to-transparent" />
                  </div>
                )}

                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur-sm rounded-full p-2 text-white hover:bg-black/70 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="relative p-6 md:p-8">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Poster */}
                    <div className="flex-shrink-0">
                      <div className="w-48 h-72 bg-netflix-gray rounded-lg overflow-hidden">
                        {getMoviePosterUrl(movie) ? (
                          <img
                            src={getMoviePosterUrl(movie)}
                            alt={movie.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center">
                              <div className="h-12 w-12 bg-netflix-darkGray rounded-full flex items-center justify-center mx-auto mb-2">
                                <span className="text-netflix-lightGray text-xs">No</span>
                              </div>
                              <span className="text-netflix-lightGray text-xs">Image</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Movie Info */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                          {movie.title}
                        </h1>
                        
                        {/* Meta Info */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-netflix-lightGray">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A'}</span>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <Timer className="h-4 w-4" />
                            <span>{formatRuntime(movie.runtime)}</span>
                          </div>
                          
                          {movie.rating && (
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 text-yellow-400" fill="currentColor" />
                              <span className="text-white">{formatRating(movie.rating)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Director */}
                      {movie.director && (
                        <div className="flex items-center space-x-2 text-netflix-lightGray">
                          <User className="h-4 w-4" />
                          <span>Directed by <span className="text-white font-medium">{movie.director.name}</span></span>
                        </div>
                      )}

                      {/* Genres */}
                      {movie.genres && movie.genres.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {movie.genres.map((genre) => (
                            <span
                              key={genre.id}
                              className="bg-netflix-gray text-netflix-lightGray px-3 py-1 rounded-full text-sm"
                            >
                              {genre.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Action Buttons */}
                      {user && (
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            onClick={handleAddToFavorites}
                            disabled={addToFavoritesMutation.isLoading}
                            className="bg-netflix-gray hover:bg-netflix-lightGray text-white px-4 py-2 rounded flex items-center space-x-2 transition-colors disabled:opacity-50"
                          >
                            <Heart className="h-4 w-4" />
                            <span>Add to Favorites</span>
                          </button>

                          <button
                            onClick={handleAddToWatchlist}
                            disabled={addToWatchlistMutation.isLoading}
                            className="bg-netflix-gray hover:bg-netflix-lightGray text-white px-4 py-2 rounded flex items-center space-x-2 transition-colors disabled:opacity-50"
                          >
                            <Clock className="h-4 w-4" />
                            <span>Add to Watchlist</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {movie.description && (
                <div className="px-6 md:px-8 pb-6 md:pb-8">
                  <div className="bg-netflix-gray/30 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-white mb-2">Overview</h3>
                    <p className="text-netflix-lightGray leading-relaxed">
                      {movie.description}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MovieModal;