import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Film, 
  Plus, 
  Search, 
  Edit, 
  Trash2
} from 'lucide-react';
import { movieAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import { getMoviePosterUrl } from '../../utils/imageUtils';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

const AdminMovies = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const queryClient = useQueryClient();

  // Movie form state
  const [movieForm, setMovieForm] = useState({
    title: '',
    description: '',
    releaseDate: '',
    runtime: '',
    rating: '',
    genreIds: [],
    directorId: '',
    directorName: '', // New field for director name
    posterUrl: '',
    posterFile: null, // New field for poster file upload
    trailerUrl: ''
  });

  // Fetch movies
  const { data: moviesData, isLoading, error } = useQuery({
    queryKey: ['admin', 'movies'],
    queryFn: () => movieAPI.getAllMovies(),
  });

  // Fetch genres and directors for form
  const { data: genresData } = useQuery({
    queryKey: ['genres'],
    queryFn: () => movieAPI.getGenres(),
  });

  const { data: directorsData } = useQuery({
    queryKey: ['directors'],
    queryFn: () => movieAPI.getDirectors(),
  });

  const movies = moviesData?.data || [];
  const genres = genresData?.data || [];
  const directors = directorsData?.data || [];

  // Create movie mutation
  const createMovieMutation = useMutation({
    mutationFn: (data) => movieAPI.createMovie(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'movies']);
      setShowAddForm(false);
      resetForm();
      toast.success('Movie created successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create movie');
    },
  });

  // Update movie mutation
  const updateMovieMutation = useMutation({
    mutationFn: ({ id, data }) => movieAPI.updateMovie(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'movies']);
      setEditingMovie(null);
      setShowAddForm(false);
      resetForm();
      toast.success('Movie updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update movie');
    },
  });

  // Delete movie mutation
  const deleteMovieMutation = useMutation({
    mutationFn: (id) => movieAPI.deleteMovie(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'movies']);
      toast.success('Movie deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete movie');
    },
  });

  const resetForm = () => {
    setMovieForm({
      title: '',
      description: '',
      releaseDate: '',
      runtime: '',
      rating: '',
      genreIds: [],
      directorId: '',
      directorName: '',
      posterUrl: '',
      posterFile: null,
      trailerUrl: ''
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    let posterUrl = movieForm.posterUrl;
    
    // Handle poster file upload if provided
    if (movieForm.posterFile) {
      try {
        const uploadFormData = new FormData();
        uploadFormData.append('file', movieForm.posterFile);
        
        const response = await fetch('/api/upload/image', {
          method: 'POST',
          body: uploadFormData,
          headers: {
            'Authorization': `Bearer ${Cookies.get('auth-token')}`
          }
        });
        
        if (response.ok) {
          const result = await response.json();
          console.log('Upload response:', result);
          posterUrl = result.url;
          console.log('Setting posterUrl to:', posterUrl);
        } else {
          const errorText = await response.text();
          console.error('Upload failed:', response.status, errorText);
          toast.error('Failed to upload poster image');
          return;
        }
      } catch (error) {
        toast.error('Failed to upload poster image');
        return;
      }
    }
    
    const formData = {
      ...movieForm,
      runtime: parseInt(movieForm.runtime) || null,
      rating: parseFloat(movieForm.rating) || null,
      genreIds: movieForm.genreIds.filter(id => id),
      directorId: movieForm.directorId || null,
      directorName: movieForm.directorName || null,
      posterUrl: posterUrl
    };

    if (editingMovie) {
      updateMovieMutation.mutate({ id: editingMovie.id, data: formData });
    } else {
      createMovieMutation.mutate(formData);
    }
  };

  const handleEdit = (movie) => {
    setEditingMovie(movie);
    setMovieForm({
      title: movie.title || '',
      description: movie.description || '',
      releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : '',
      runtime: movie.runtime ? movie.runtime.toString() : '',
      rating: movie.rating ? movie.rating.toString() : '',
      genreIds: movie.genres ? movie.genres.map(g => g.id) : [],
      directorId: movie.director ? movie.director.id : '',
      directorName: '', // Don't prefill this for editing
      posterUrl: movie.posterUrl || '',
      posterFile: null, // Don't prefill file for editing
      trailerUrl: movie.trailerUrl || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = (movie) => {
    if (window.confirm(`Are you sure you want to delete "${movie.title}"?`)) {
      deleteMovieMutation.mutate(movie.id);
    }
  };

  const filteredMovies = movies.filter(movie =>
    movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    movie.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFormChange = (field, value) => {
    setMovieForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (isLoading) {
    return (
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '80px 0'}}>
        <LoadingSpinner size="large" text="Loading movies..." />
      </div>
    );
  }

  return (
    <div style={{padding: '24px', backgroundColor: '#141414', minHeight: '100vh'}}>
      {/* Header with Big Visible Button */}
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <Film style={{width: '32px', height: '32px', color: '#E50914'}} />
          <h2 style={{fontSize: '24px', fontWeight: 'bold', color: 'white', margin: 0}}>Movies Management</h2>
        </div>
        
        {/* BIG VISIBLE ADD BUTTON */}
        <button
          onClick={() => {
            console.log('Add Movie button clicked!'); // Debug log
            resetForm();
            setEditingMovie(null);
            setShowAddForm(true);
          }}
          style={{
            backgroundColor: '#E50914',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 8px rgba(229, 9, 20, 0.3)'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#B81D1D'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#E50914'}
        >
          <Plus style={{width: '16px', height: '16px'}} />
          <span>ADD MOVIE</span>
        </button>
      </div>

      {/* Search */}
      <div style={{marginBottom: '24px', maxWidth: '400px'}}>
        <div style={{position: 'relative'}}>
          <Search style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#B3B3B3'}} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search movies..."
            style={{
              width: '100%',
              paddingLeft: '40px',
              paddingRight: '16px',
              paddingTop: '8px',
              paddingBottom: '8px',
              backgroundColor: '#181818',
              border: '1px solid #333333',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px'
            }}
          />
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#181818',
            borderRadius: '8px',
            padding: '24px',
            width: '90%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h3 style={{color: 'white', fontSize: '20px', fontWeight: '600', marginBottom: '16px', marginTop: 0}}>
              {editingMovie ? 'Edit Movie' : 'Add New Movie'}
            </h3>
            
            <form onSubmit={handleFormSubmit} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
              {/* Title */}
              <div>
                <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                  Title *
                </label>
                <input
                  type="text"
                  value={movieForm.title}
                  onChange={(e) => handleFormChange('title', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#333333',
                    border: '1px solid #B3B3B3',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px'
                  }}
                  required
                />
              </div>

              {/* Director */}
              <div>
                <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                  Director
                </label>
                <select
                  value={movieForm.directorId}
                  onChange={(e) => {
                    handleFormChange('directorId', e.target.value);
                    // Clear director name when selecting from dropdown
                    if (e.target.value) {
                      handleFormChange('directorName', '');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#333333',
                    border: '1px solid #B3B3B3',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px',
                    marginBottom: '8px'
                  }}
                >
                  <option value="">Select Existing Director</option>
                  {directors.map(director => (
                    <option key={director.id} value={director.id}>
                      {director.name}
                    </option>
                  ))}
                </select>
                
                <div style={{color: '#B3B3B3', fontSize: '12px', fontWeight: '500', marginBottom: '4px'}}>
                  OR
                </div>
                
                <input
                  type="text"
                  value={movieForm.directorName}
                  onChange={(e) => {
                    handleFormChange('directorName', e.target.value);
                    // Clear director selection when typing new name
                    if (e.target.value) {
                      handleFormChange('directorId', '');
                    }
                  }}
                  placeholder="Enter new director name"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#333333',
                    border: '1px solid #B3B3B3',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px'
                  }}
                />
                <div style={{color: '#B3B3B3', fontSize: '11px', marginTop: '4px'}}>
                  If director doesn't exist, a new one will be created
                </div>
              </div>

              {/* Description */}
              <div>
                <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                  Description
                </label>
                <textarea
                  value={movieForm.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#333333',
                    border: '1px solid #B3B3B3',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px',
                    resize: 'none'
                  }}
                />
              </div>

              {/* Release Date and Runtime */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                <div>
                  <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                    Release Date
                  </label>
                  <input
                    type="date"
                    value={movieForm.releaseDate}
                    onChange={(e) => handleFormChange('releaseDate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#333333',
                      border: '1px solid #B3B3B3',
                      borderRadius: '6px',
                      color: 'white',
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                    Runtime (minutes)
                  </label>
                  <input
                    type="number"
                    value={movieForm.runtime}
                    onChange={(e) => handleFormChange('runtime', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#333333',
                      border: '1px solid #B3B3B3',
                      borderRadius: '6px',
                      color: 'white',
                      fontSize: '14px'
                    }}
                    min="1"
                    placeholder="e.g. 120"
                  />
                </div>
              </div>

              {/* Rating and Poster */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px'}}>
                <div>
                  <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                    Rating (0-10)
                  </label>
                  <input
                    type="number"
                    value={movieForm.rating}
                    onChange={(e) => handleFormChange('rating', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#333333',
                      border: '1px solid #B3B3B3',
                      borderRadius: '6px',
                      color: 'white',
                      fontSize: '14px'
                    }}
                    min="0"
                    max="10"
                    step="0.1"
                    placeholder="e.g. 8.5"
                  />
                </div>
                <div>
                  <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                    Poster Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFormChange('posterFile', e.target.files[0])}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#333333',
                      border: '1px solid #B3B3B3',
                      borderRadius: '6px',
                      color: 'white',
                      fontSize: '14px'
                    }}
                  />
                  <div style={{color: '#B3B3B3', fontSize: '11px', marginTop: '4px'}}>
                    JPG, PNG, WebP up to 5MB
                  </div>
                </div>
              </div>

              {/* Trailer URL */}
              <div>
                <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                  Trailer URL
                </label>
                <input
                  type="url"
                  value={movieForm.trailerUrl}
                  onChange={(e) => handleFormChange('trailerUrl', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#333333',
                    border: '1px solid #B3B3B3',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px'
                  }}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>

              {/* Genres */}
              <div>
                <label style={{display: 'block', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', marginBottom: '8px'}}>
                  Genres
                </label>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', padding: '12px', backgroundColor: '#333333', borderRadius: '6px', border: '1px solid #B3B3B3'}}>
                  {genres.map(genre => (
                    <label key={genre.id} style={{display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'}}>
                      <input
                        type="checkbox"
                        checked={movieForm.genreIds.includes(genre.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleFormChange('genreIds', [...movieForm.genreIds, genre.id]);
                          } else {
                            handleFormChange('genreIds', movieForm.genreIds.filter(id => id !== genre.id));
                          }
                        }}
                        style={{
                          accentColor: '#E50914',
                          width: '16px',
                          height: '16px'
                        }}
                      />
                      <span style={{color: 'white', fontSize: '13px'}}>{genre.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div style={{display: 'flex', gap: '12px', paddingTop: '16px'}}>
                <button
                  type="submit"
                  disabled={createMovieMutation.isLoading || updateMovieMutation.isLoading}
                  style={{
                    backgroundColor: '#E50914',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    opacity: (createMovieMutation.isLoading || updateMovieMutation.isLoading) ? 0.5 : 1
                  }}
                >
                  {(createMovieMutation.isLoading || updateMovieMutation.isLoading) ? 
                    (editingMovie ? 'Updating...' : 'Creating...') : 
                    (editingMovie ? 'Update Movie' : 'Create Movie')
                  }
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingMovie(null);
                    resetForm();
                  }}
                  style={{
                    backgroundColor: '#333333',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movies Table */}
      <div style={{backgroundColor: '#181818', borderRadius: '8px', overflow: 'hidden'}}>
        <div style={{overflowX: 'auto'}}>
          <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead style={{backgroundColor: '#333333'}}>
              <tr>
                <th style={{padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#B3B3B3', textTransform: 'uppercase'}}>
                  Movie
                </th>
                <th style={{padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#B3B3B3', textTransform: 'uppercase'}}>
                  Director
                </th>
                <th style={{padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#B3B3B3', textTransform: 'uppercase'}}>
                  Year / Rating
                </th>
                <th style={{padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#B3B3B3', textTransform: 'uppercase'}}>
                  Runtime
                </th>
                <th style={{padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#B3B3B3', textTransform: 'uppercase'}}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredMovies.map((movie, index) => (
                <tr
                  key={movie.id}
                  style={{
                    borderTop: index > 0 ? '1px solid #333333' : 'none',
                    backgroundColor: 'transparent'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#333333'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td style={{padding: '16px 24px'}}>
                    <div style={{display: 'flex', alignItems: 'center'}}>
                      <div style={{
                        width: '48px',
                        height: '64px',
                        backgroundColor: '#333333',
                        borderRadius: '4px',
                        marginRight: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}>
                        {getMoviePosterUrl(movie) ? (
                          <img
                            src={getMoviePosterUrl(movie)}
                            alt={movie.title}
                            style={{width: '100%', height: '100%', objectFit: 'cover'}}
                          />
                        ) : (
                          <Film style={{width: '16px', height: '16px', color: '#B3B3B3'}} />
                        )}
                      </div>
                      <div>
                        <div style={{fontSize: '14px', fontWeight: '500', color: 'white'}}>
                          {movie.title}
                        </div>
                        <div style={{fontSize: '14px', color: '#B3B3B3', marginTop: '2px'}}>
                          {movie.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{padding: '16px 24px', fontSize: '14px', color: '#B3B3B3'}}>
                    {movie.director?.name || 'N/A'}
                  </td>
                  <td style={{padding: '16px 24px', fontSize: '14px', color: '#B3B3B3'}}>
                    <div>
                      {movie.releaseDate && (
                        <div style={{marginBottom: '4px'}}>
                          {new Date(movie.releaseDate).getFullYear()}
                        </div>
                      )}
                      {movie.rating && (
                        <div style={{display: 'flex', alignItems: 'center', gap: '4px', color: '#E50914'}}>
                          <span style={{fontSize: '12px'}}>★</span>
                          <span>{movie.rating}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={{padding: '16px 24px', fontSize: '14px', color: '#B3B3B3'}}>
                    {movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : 'N/A'}
                  </td>
                  <td style={{padding: '16px 24px'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <button
                        onClick={() => handleEdit(movie)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#B3B3B3',
                          cursor: 'pointer',
                          padding: '4px',
                          borderRadius: '4px'
                        }}
                        onMouseOver={(e) => e.target.style.color = 'white'}
                        onMouseOut={(e) => e.target.style.color = '#B3B3B3'}
                        title="Edit movie"
                      >
                        <Edit style={{width: '16px', height: '16px'}} />
                      </button>
                      <button
                        onClick={() => handleDelete(movie)}
                        disabled={deleteMovieMutation.isLoading}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#B3B3B3',
                          cursor: 'pointer',
                          padding: '4px',
                          borderRadius: '4px',
                          opacity: deleteMovieMutation.isLoading ? 0.5 : 1
                        }}
                        onMouseOver={(e) => e.target.style.color = '#E50914'}
                        onMouseOut={(e) => e.target.style.color = '#B3B3B3'}
                        title="Delete movie"
                      >
                        <Trash2 style={{width: '16px', height: '16px'}} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredMovies.length === 0 && (
            <div style={{textAlign: 'center', padding: '48px'}}>
              <Film style={{width: '48px', height: '48px', color: '#B3B3B3', margin: '0 auto 16px'}} />
              <p style={{color: '#B3B3B3', margin: 0}}>
                {searchTerm ? 'No movies found matching your search.' : 'No movies found.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMovies;