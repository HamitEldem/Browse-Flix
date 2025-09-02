import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Database, Plus, Edit, Trash2, Search } from 'lucide-react';
import { movieAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminGenres = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGenre, setEditingGenre] = useState(null);
  const [genreForm, setGenreForm] = useState({ name: '', description: '' });
  const queryClient = useQueryClient();

  // Fetch genres
  const { data: genresData, isLoading } = useQuery({
    queryKey: ['admin', 'genres'],
    queryFn: () => movieAPI.getGenres(),
  });

  const genres = genresData?.data || [];

  // Create genre mutation
  const createGenreMutation = useMutation({
    mutationFn: (data) => movieAPI.createGenre(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'genres']);
      setShowAddForm(false);
      resetForm();
      toast.success('Genre created successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create genre');
    },
  });

  // Update genre mutation
  const updateGenreMutation = useMutation({
    mutationFn: ({ id, data }) => movieAPI.updateGenre(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'genres']);
      setEditingGenre(null);
      resetForm();
      toast.success('Genre updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update genre');
    },
  });

  // Delete genre mutation
  const deleteGenreMutation = useMutation({
    mutationFn: (id) => movieAPI.deleteGenre(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'genres']);
      toast.success('Genre deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete genre');
    },
  });

  const resetForm = () => {
    setGenreForm({ name: '', description: '' });
    setShowAddForm(false);
    setEditingGenre(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingGenre) {
      updateGenreMutation.mutate({ id: editingGenre.id, data: genreForm });
    } else {
      createGenreMutation.mutate(genreForm);
    }
  };

  const handleEdit = (genre) => {
    setEditingGenre(genre);
    setGenreForm({
      name: genre.name,
      description: genre.description || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = (genre) => {
    if (window.confirm(`Are you sure you want to delete "${genre.name}"? This will affect all movies with this genre.`)) {
      deleteGenreMutation.mutate(genre.id);
    }
  };

  const filteredGenres = genres.filter(genre =>
    genre.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    genre.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoadingSpinner size="large" text="Loading genres..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="h-8 w-8 text-netflix-red" />
          <h2 className="text-2xl font-bold text-white">Genres Management</h2>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddForm(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Genre</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-netflix-lightGray" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search genres..."
          className="w-full pl-10 pr-4 py-2 bg-netflix-darkGray border border-netflix-gray rounded-lg text-white placeholder-netflix-lightGray focus:outline-none focus:border-netflix-red"
        />
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <motion.div
          className="bg-netflix-darkGray rounded-lg p-6"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingGenre ? 'Edit Genre' : 'Add New Genre'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                Genre Name *
              </label>
              <input
                type="text"
                value={genreForm.name}
                onChange={(e) => setGenreForm({ ...genreForm, name: e.target.value })}
                className="input-field"
                required
                placeholder="e.g., Action, Comedy, Drama"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                Description
              </label>
              <textarea
                value={genreForm.description}
                onChange={(e) => setGenreForm({ ...genreForm, description: e.target.value })}
                rows={3}
                className="input-field resize-none"
                placeholder="Optional description for this genre..."
              />
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="submit"
                disabled={createGenreMutation.isLoading || updateGenreMutation.isLoading}
                className="btn-primary disabled:opacity-50 flex items-center space-x-2"
              >
                {(createGenreMutation.isLoading || updateGenreMutation.isLoading) ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span>{editingGenre ? 'Updating...' : 'Creating...'}</span>
                  </>
                ) : (
                  <span>{editingGenre ? 'Update Genre' : 'Create Genre'}</span>
                )}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Genres Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGenres.map((genre, index) => (
          <motion.div
            key={genre.id}
            className="bg-netflix-darkGray rounded-lg p-6 border border-netflix-gray hover:border-netflix-red transition-colors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Database className="h-5 w-5 text-netflix-red" />
                <h3 className="text-lg font-semibold text-white">{genre.name}</h3>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleEdit(genre)}
                  className="text-netflix-lightGray hover:text-white transition-colors"
                  title="Edit genre"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(genre)}
                  disabled={deleteGenreMutation.isLoading}
                  className="text-netflix-lightGray hover:text-netflix-red transition-colors disabled:opacity-50"
                  title="Delete genre"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            {genre.description && (
              <p className="text-netflix-lightGray text-sm mb-4">
                {genre.description}
              </p>
            )}
            
            <div className="text-xs text-netflix-lightGray">
              ID: {genre.id}
            </div>
          </motion.div>
        ))}
      </div>

      {filteredGenres.length === 0 && (
        <div className="text-center py-12">
          <Database className="h-12 w-12 text-netflix-lightGray mx-auto mb-4" />
          <p className="text-netflix-lightGray">
            {searchTerm ? 'No genres found matching your search.' : 'No genres found.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminGenres;