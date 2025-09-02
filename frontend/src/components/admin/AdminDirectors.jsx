import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Edit, Trash2, Search, Calendar, User } from 'lucide-react';
import { movieAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminDirectors = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDirector, setEditingDirector] = useState(null);
  const [directorForm, setDirectorForm] = useState({ 
    name: '', 
    biography: '', 
    birthDate: '',
    nationality: '' 
  });
  const queryClient = useQueryClient();

  // Fetch directors
  const { data: directorsData, isLoading } = useQuery({
    queryKey: ['admin', 'directors'],
    queryFn: () => movieAPI.getDirectors(),
  });

  const directors = directorsData?.data || [];

  // Create director mutation
  const createDirectorMutation = useMutation({
    mutationFn: (data) => movieAPI.createDirector(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'directors']);
      setShowAddForm(false);
      resetForm();
      toast.success('Director created successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create director');
    },
  });

  // Update director mutation
  const updateDirectorMutation = useMutation({
    mutationFn: ({ id, data }) => movieAPI.updateDirector(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'directors']);
      setEditingDirector(null);
      resetForm();
      toast.success('Director updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update director');
    },
  });

  // Delete director mutation
  const deleteDirectorMutation = useMutation({
    mutationFn: (id) => movieAPI.deleteDirector(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'directors']);
      toast.success('Director deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete director');
    },
  });

  const resetForm = () => {
    setDirectorForm({ name: '', biography: '', birthDate: '', nationality: '' });
    setShowAddForm(false);
    setEditingDirector(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = {
      ...directorForm,
      birthDate: directorForm.birthDate || null,
    };
    
    if (editingDirector) {
      updateDirectorMutation.mutate({ id: editingDirector.id, data: submitData });
    } else {
      createDirectorMutation.mutate(submitData);
    }
  };

  const handleEdit = (director) => {
    setEditingDirector(director);
    setDirectorForm({
      name: director.name || '',
      biography: director.biography || '',
      birthDate: director.birthDate ? director.birthDate.split('T')[0] : '',
      nationality: director.nationality || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = (director) => {
    if (window.confirm(`Are you sure you want to delete "${director.name}"? This will affect all movies by this director.`)) {
      deleteDirectorMutation.mutate(director.id);
    }
  };

  const filteredDirectors = directors.filter(director =>
    director.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    director.biography?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    director.nationality?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoadingSpinner size="large" text="Loading directors..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="h-8 w-8 text-netflix-red" />
          <h2 className="text-2xl font-bold text-white">Directors Management</h2>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddForm(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Director</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-netflix-lightGray" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search directors..."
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
            {editingDirector ? 'Edit Director' : 'Add New Director'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={directorForm.name}
                  onChange={(e) => setDirectorForm({ ...directorForm, name: e.target.value })}
                  className="input-field"
                  required
                  placeholder="e.g., Christopher Nolan"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                  Nationality
                </label>
                <input
                  type="text"
                  value={directorForm.nationality}
                  onChange={(e) => setDirectorForm({ ...directorForm, nationality: e.target.value })}
                  className="input-field"
                  placeholder="e.g., British-American"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                Birth Date
              </label>
              <input
                type="date"
                value={directorForm.birthDate}
                onChange={(e) => setDirectorForm({ ...directorForm, birthDate: e.target.value })}
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                Biography
              </label>
              <textarea
                value={directorForm.biography}
                onChange={(e) => setDirectorForm({ ...directorForm, biography: e.target.value })}
                rows={4}
                className="input-field resize-none"
                placeholder="Brief biography and career highlights..."
              />
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="submit"
                disabled={createDirectorMutation.isLoading || updateDirectorMutation.isLoading}
                className="btn-primary disabled:opacity-50 flex items-center space-x-2"
              >
                {(createDirectorMutation.isLoading || updateDirectorMutation.isLoading) ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span>{editingDirector ? 'Updating...' : 'Creating...'}</span>
                  </>
                ) : (
                  <span>{editingDirector ? 'Update Director' : 'Create Director'}</span>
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

      {/* Directors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDirectors.map((director, index) => (
          <motion.div
            key={director.id}
            className="bg-netflix-darkGray rounded-lg p-6 border border-netflix-gray hover:border-netflix-red transition-colors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-netflix-red/10 rounded-lg">
                  <User className="h-6 w-6 text-netflix-red" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{director.name}</h3>
                  {director.nationality && (
                    <p className="text-sm text-netflix-lightGray">{director.nationality}</p>
                  )}
                  {director.birthDate && (
                    <div className="flex items-center text-xs text-netflix-lightGray mt-1">
                      <Calendar className="h-3 w-3 mr-1" />
                      Born {new Date(director.birthDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleEdit(director)}
                  className="text-netflix-lightGray hover:text-white transition-colors"
                  title="Edit director"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(director)}
                  disabled={deleteDirectorMutation.isLoading}
                  className="text-netflix-lightGray hover:text-netflix-red transition-colors disabled:opacity-50"
                  title="Delete director"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            {director.biography && (
              <p className="text-netflix-lightGray text-sm line-clamp-3 mb-4">
                {director.biography}
              </p>
            )}
            
            <div className="text-xs text-netflix-lightGray">
              ID: {director.id}
            </div>
          </motion.div>
        ))}
      </div>

      {filteredDirectors.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-netflix-lightGray mx-auto mb-4" />
          <p className="text-netflix-lightGray">
            {searchTerm ? 'No directors found matching your search.' : 'No directors found.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminDirectors;