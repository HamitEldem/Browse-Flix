import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Heart, Trash2, Star, Edit3 } from 'lucide-react';
import { favoritesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieGrid from '../components/movies/MovieGrid';
import MovieModal from '../components/movies/MovieModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Favorites = () => {
  const { user } = useAuth();
  const [editingFavorite, setEditingFavorite] = useState(null);
  const [expandedMovie, setExpandedMovie] = useState(null);
  const [editRating, setEditRating] = useState('');
  const [editReview, setEditReview] = useState('');
  const queryClient = useQueryClient();

  // Fetch user's favorites
  const { data: favoritesData, isLoading, error } = useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: () => favoritesAPI.getUserFavorites(user.id),
    enabled: !!user,
  });

  const favorites = favoritesData?.data || [];

  // Remove from favorites mutation
  const removeFromFavoritesMutation = useMutation({
    mutationFn: (favoriteId) => favoritesAPI.removeFromFavorites(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries(['favorites']);
      toast.success('Removed from favorites');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to remove from favorites');
    },
  });

  // Update favorite mutation
  const updateFavoriteMutation = useMutation({
    mutationFn: ({ id, data }) => favoritesAPI.updateFavorite(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['favorites']);
      setEditingFavorite(null);
      toast.success('Favorite updated');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update favorite');
    },
  });

  const handleRemoveFromFavorites = (favoriteId) => {
    if (window.confirm('Are you sure you want to remove this movie from your favorites?')) {
      removeFromFavoritesMutation.mutate(favoriteId);
    }
  };

  const handleEditFavorite = (favorite) => {
    setEditingFavorite(favorite.id);
    setEditRating(favorite.rating || '');
    setEditReview(favorite.review || '');
  };

  const handleUpdateFavorite = (e) => {
    e.preventDefault();
    const rating = editRating ? parseInt(editRating) : null;
    updateFavoriteMutation.mutate({
      id: editingFavorite,
      data: {
        rating: rating >= 1 && rating <= 10 ? rating : null,
        review: editReview.trim() || null,
      },
    });
  };

  const handleCancelEdit = () => {
    setEditingFavorite(null);
    setEditRating('');
    setEditReview('');
  };

  const handleMoviePlay = (movie) => {
    console.log('Playing movie:', movie);
  };

  const handleMovieExpand = (movie) => {
    setExpandedMovie(movie);
  };

  const handleCloseModal = () => {
    setExpandedMovie(null);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-netflix-black flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-16 w-16 text-netflix-lightGray mx-auto mb-4" />
          <p className="text-netflix-lightGray text-lg">Please login to view your favorites</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center space-x-3">
            <Heart className="h-8 w-8 text-netflix-red" fill="currentColor" />
            <h1 className="text-4xl font-bold text-white">My Favorites</h1>
          </div>
          <p className="text-netflix-lightGray mt-2">
            Movies you've added to your favorites list
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <LoadingSpinner size="large" text="Loading your favorites..." />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="bg-netflix-darkGray rounded-lg p-8 inline-block">
              <p className="text-netflix-red text-lg font-medium mb-2">Failed to load favorites</p>
              <p className="text-netflix-lightGray">{error.message}</p>
            </div>
          </div>
        ) : favorites.length === 0 ? (
          <motion.div
            className="text-center py-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Heart className="h-20 w-20 text-netflix-lightGray mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">No favorites yet</h2>
            <p className="text-netflix-lightGray mb-8 max-w-md mx-auto">
              Start building your collection by adding movies to your favorites. 
              Browse movies and click the heart icon to add them here.
            </p>
            <a href="/movies" className="btn-primary">
              Discover Movies
            </a>
          </motion.div>
        ) : (
          <>
            {/* Favorites List */}
            <div className="space-y-8">
              {favorites.map((favorite, index) => (
                <motion.div
                  key={favorite.id}
                  className="bg-netflix-darkGray rounded-lg p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Movie Poster */}
                    <div className="flex-shrink-0">
                      <div 
                        className="w-32 md:w-48 aspect-[2/3] rounded-lg overflow-hidden bg-netflix-gray cursor-pointer hover:scale-105 transition-transform"
                        onClick={() => handleMovieExpand(favorite.movie)}
                      >
                        {favorite.movie.posterUrl ? (
                          <img
                            src={favorite.movie.posterUrl}
                            alt={favorite.movie.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Heart className="h-12 w-12 text-netflix-lightGray" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Movie Info */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-2">
                            {favorite.movie.title}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-netflix-lightGray mb-4">
                            {favorite.movie.releaseDate && (
                              <span>{new Date(favorite.movie.releaseDate).getFullYear()}</span>
                            )}
                            {favorite.movie.runtime && (
                              <span>
                                {Math.floor(favorite.movie.runtime / 60)}h{' '}
                                {favorite.movie.runtime % 60}m
                              </span>
                            )}
                            {favorite.movie.director && (
                              <span>Dir: {favorite.movie.director.name}</span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditFavorite(favorite)}
                            className="p-2 text-netflix-lightGray hover:text-white transition-colors"
                            title="Edit rating and review"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleRemoveFromFavorites(favorite.id)}
                            disabled={removeFromFavoritesMutation.isLoading}
                            className="p-2 text-netflix-lightGray hover:text-netflix-red transition-colors disabled:opacity-50"
                            title="Remove from favorites"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Movie Description */}
                      {favorite.movie.description && (
                        <p className="text-netflix-lightGray line-clamp-3">
                          {favorite.movie.description}
                        </p>
                      )}

                      {/* Rating and Review */}
                      {editingFavorite === favorite.id ? (
                        <form onSubmit={handleUpdateFavorite} className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                              Your Rating (1-10)
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="10"
                              value={editRating}
                              onChange={(e) => setEditRating(e.target.value)}
                              className="input-field w-32"
                              placeholder="Rate 1-10"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                              Your Review
                            </label>
                            <textarea
                              value={editReview}
                              onChange={(e) => setEditReview(e.target.value)}
                              rows={3}
                              className="input-field resize-none"
                              placeholder="Write your thoughts about this movie..."
                            />
                          </div>
                          <div className="flex items-center space-x-3">
                            <button
                              type="submit"
                              disabled={updateFavoriteMutation.isLoading}
                              className="btn-primary disabled:opacity-50"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className="btn-secondary"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-2">
                          {favorite.rating && (
                            <div className="flex items-center space-x-2">
                              <Star className="h-4 w-4 text-yellow-400" fill="currentColor" />
                              <span className="text-white font-medium">
                                {favorite.rating}/10
                              </span>
                            </div>
                          )}
                          {favorite.review && (
                            <div className="bg-netflix-black rounded-lg p-4">
                              <h4 className="text-white font-medium mb-2">Your Review:</h4>
                              <p className="text-netflix-lightGray italic">"{favorite.review}"</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Play Button */}
                      <button
                        onClick={() => handleMoviePlay(favorite.movie)}
                        className="btn-primary w-full md:w-auto"
                      >
                        Watch Now
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Movie Modal */}
      <MovieModal
        movie={expandedMovie}
        isOpen={!!expandedMovie}
        onClose={handleCloseModal}
        onPlay={handleMoviePlay}
      />
    </div>
  );
};

export default Favorites;