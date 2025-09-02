import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, Trash2, Edit3, ArrowUp, ArrowDown, Play } from 'lucide-react';
import { watchlistAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const WatchList = () => {
  const { user } = useAuth();
  const [editingItem, setEditingItem] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState(0);
  const queryClient = useQueryClient();

  // Fetch user's watchlist
  const { data: watchlistData, isLoading, error } = useQuery({
    queryKey: ['watchlist', user?.id],
    queryFn: () => watchlistAPI.getUserWatchlist(user.id),
    enabled: !!user,
  });

  const watchlist = watchlistData?.data || [];

  // Remove from watchlist mutation
  const removeFromWatchlistMutation = useMutation({
    mutationFn: (itemId) => watchlistAPI.removeFromWatchlist(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries(['watchlist']);
      toast.success('Removed from watch list');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to remove from watch list');
    },
  });

  // Update watchlist item mutation
  const updateWatchlistMutation = useMutation({
    mutationFn: ({ id, data }) => watchlistAPI.updateWatchlistItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['watchlist']);
      setEditingItem(null);
      toast.success('Watch list item updated');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update watch list item');
    },
  });

  const handleRemoveFromWatchlist = (itemId) => {
    if (window.confirm('Are you sure you want to remove this movie from your watch list?')) {
      removeFromWatchlistMutation.mutate(itemId);
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item.id);
    setEditNotes(item.notes || '');
    setEditPriority(item.priority || 0);
  };

  const handleUpdateItem = (e) => {
    e.preventDefault();
    updateWatchlistMutation.mutate({
      id: editingItem,
      data: {
        notes: editNotes.trim() || null,
        priority: parseInt(editPriority) || 0,
      },
    });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditNotes('');
    setEditPriority(0);
  };

  const handleMoviePlay = (movie) => {
    console.log('Playing movie:', movie);
  };

  const getPriorityColor = (priority) => {
    if (priority >= 8) return 'text-red-400';
    if (priority >= 5) return 'text-yellow-400';
    if (priority >= 2) return 'text-green-400';
    return 'text-netflix-lightGray';
  };

  const getPriorityLabel = (priority) => {
    if (priority >= 8) return 'High';
    if (priority >= 5) return 'Medium';
    if (priority >= 2) return 'Low';
    return 'None';
  };

  // Sort watchlist by priority (descending) then by added date
  const sortedWatchlist = [...watchlist].sort((a, b) => {
    if ((b.priority || 0) !== (a.priority || 0)) {
      return (b.priority || 0) - (a.priority || 0);
    }
    return new Date(b.addedAt) - new Date(a.addedAt);
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-netflix-black flex items-center justify-center">
        <div className="text-center">
          <Clock className="h-16 w-16 text-netflix-lightGray mx-auto mb-4" />
          <p className="text-netflix-lightGray text-lg">Please login to view your watch list</p>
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
            <Clock className="h-8 w-8 text-netflix-red" />
            <h1 className="text-4xl font-bold text-white">Watch Later</h1>
          </div>
          <p className="text-netflix-lightGray mt-2">
            Movies you want to watch, organized by priority
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <LoadingSpinner size="large" text="Loading your watch list..." />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="bg-netflix-darkGray rounded-lg p-8 inline-block">
              <p className="text-netflix-red text-lg font-medium mb-2">Failed to load watch list</p>
              <p className="text-netflix-lightGray">{error.message}</p>
            </div>
          </div>
        ) : sortedWatchlist.length === 0 ? (
          <motion.div
            className="text-center py-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Clock className="h-20 w-20 text-netflix-lightGray mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">No movies in your watch list</h2>
            <p className="text-netflix-lightGray mb-8 max-w-md mx-auto">
              Add movies to your watch list to keep track of what you want to watch next. 
              Browse movies and click the clock icon to add them here.
            </p>
            <a href="/movies" className="btn-primary">
              Discover Movies
            </a>
          </motion.div>
        ) : (
          <>
            {/* Watch List */}
            <div className="space-y-6">
              {sortedWatchlist.map((item, index) => (
                <motion.div
                  key={item.id}
                  className="bg-netflix-darkGray rounded-lg p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Movie Poster */}
                    <div className="flex-shrink-0">
                      <div className="w-32 md:w-48 aspect-[2/3] rounded-lg overflow-hidden bg-netflix-gray">
                        {item.movie.posterUrl ? (
                          <img
                            src={item.movie.posterUrl}
                            alt={item.movie.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Clock className="h-12 w-12 text-netflix-lightGray" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Movie Info */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-2">
                            {item.movie.title}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-netflix-lightGray mb-2">
                            {item.movie.releaseDate && (
                              <span>{new Date(item.movie.releaseDate).getFullYear()}</span>
                            )}
                            {item.movie.runtime && (
                              <span>
                                {Math.floor(item.movie.runtime / 60)}h{' '}
                                {item.movie.runtime % 60}m
                              </span>
                            )}
                            {item.movie.director && (
                              <span>Dir: {item.movie.director.name}</span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-netflix-lightGray">Priority:</span>
                            <span className={`text-sm font-medium ${getPriorityColor(item.priority)}`}>
                              {getPriorityLabel(item.priority)} ({item.priority || 0})
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditItem(item)}
                            className="p-2 text-netflix-lightGray hover:text-white transition-colors"
                            title="Edit notes and priority"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleRemoveFromWatchlist(item.id)}
                            disabled={removeFromWatchlistMutation.isLoading}
                            className="p-2 text-netflix-lightGray hover:text-netflix-red transition-colors disabled:opacity-50"
                            title="Remove from watch list"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Movie Description */}
                      {item.movie.description && (
                        <p className="text-netflix-lightGray line-clamp-2">
                          {item.movie.description}
                        </p>
                      )}

                      {/* Notes and Edit Form */}
                      {editingItem === item.id ? (
                        <form onSubmit={handleUpdateItem} className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                              Priority (0-10)
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="10"
                              value={editPriority}
                              onChange={(e) => setEditPriority(e.target.value)}
                              className="input-field w-32"
                              placeholder="0-10"
                            />
                            <p className="text-xs text-netflix-lightGray mt-1">
                              0 = No priority, 5 = Medium, 10 = Highest priority
                            </p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                              Notes
                            </label>
                            <textarea
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              rows={3}
                              className="input-field resize-none"
                              placeholder="Add your notes about this movie..."
                            />
                          </div>
                          <div className="flex items-center space-x-3">
                            <button
                              type="submit"
                              disabled={updateWatchlistMutation.isLoading}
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
                        <>
                          {/* Notes Display */}
                          {item.notes && (
                            <div className="bg-netflix-black rounded-lg p-4">
                              <h4 className="text-white font-medium mb-2">Your Notes:</h4>
                              <p className="text-netflix-lightGray italic">"{item.notes}"</p>
                            </div>
                          )}

                          {/* Added Date */}
                          <p className="text-sm text-netflix-lightGray">
                            Added {new Date(item.addedAt).toLocaleDateString()}
                          </p>

                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Priority Legend */}
            <motion.div
              className="mt-12 bg-netflix-darkGray rounded-lg p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <h3 className="text-white font-semibold mb-4">Priority Guide</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <span className="text-netflix-lightGray">High (8-10)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <span className="text-netflix-lightGray">Medium (5-7)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-netflix-lightGray">Low (2-4)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-netflix-lightGray rounded-full"></div>
                  <span className="text-netflix-lightGray">None (0-1)</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default WatchList;