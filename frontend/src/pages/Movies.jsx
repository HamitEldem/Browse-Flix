import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Filter, Grid, List, Search, X } from 'lucide-react';
import { movieAPI } from '../services/api';
import MovieGrid from '../components/movies/MovieGrid';
import MovieModal from '../components/movies/MovieModal';

const Movies = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [page, setPage] = useState(0);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [expandedMovie, setExpandedMovie] = useState(null);

  // Fetch genres
  const { data: genresData, error: genresError } = useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      console.log('Fetching genres...');
      try {
        const result = await movieAPI.getGenres();
        console.log('Genres API result:', result);
        return result;
      } catch (error) {
        console.error('Error fetching genres:', error);
        throw error;
      }
    },
  });

  // Check if genres data is wrapped in .data or directly available
  const genres = genresData?.data || genresData || [];
  
  // Debug genres data
  console.log('Raw genresData:', genresData);
  console.log('Processed genres:', genres);
  console.log('Selected genre:', selectedGenre);

  // Fetch movies
  const { data: moviesData, isLoading, error, refetch } = useQuery({
    queryKey: ['movies', 'paginated', page, sortBy, searchQuery, selectedGenre?.id],
    queryFn: async () => {
      console.log('QueryFn called with:', { 
        page, 
        sortBy, 
        searchQuery, 
        selectedGenre: selectedGenre?.name,
        genreId: selectedGenre?.id 
      });

      if (searchQuery.trim()) {
        console.log('Searching movies with title:', searchQuery.trim());
        return movieAPI.searchMovies({ title: searchQuery.trim() });
      }
      
      const params = { 
        page, 
        size: 24, 
        sort: `${sortBy},asc` 
      };
      
      // Add genre filter if selected
      if (selectedGenre) {
        params.genreId = selectedGenre.id;
        console.log('Filtering by genre:', selectedGenre.name, 'ID:', selectedGenre.id);
      }
      
      console.log('API params before call:', params);
      const result = await movieAPI.getAllMoviesPaginated(params);
      console.log('API result:', result);
      return result;
    },
    enabled: true, // Always enabled
    refetchOnWindowFocus: false,
  });

  const movies = searchQuery.trim() 
    ? moviesData?.data || [] 
    : moviesData?.data?.content || [];

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0); // Reset to first page when searching
    setSelectedGenre(null); // Clear genre filter when searching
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
          <h1 className="text-4xl font-bold text-white mb-2">Movies</h1>
          <p className="text-netflix-lightGray">Discover amazing movies from our collection</p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          className="mb-8 space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-netflix-lightGray" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies by title..."
                className="w-full bg-netflix-darkGray border border-netflix-gray rounded-lg py-3 pl-12 pr-4 text-white placeholder-netflix-lightGray focus:outline-none focus:border-netflix-red transition-colors"
              />
            </div>
          </form>

          {/* Genre Filter */}
          {genres.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-netflix-lightGray" />
                <span className="text-netflix-lightGray text-sm">Filter by genre:</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {/* All Genres Button */}
                <button
                  onClick={() => {
                    console.log('Clicked All Genres button');
                    setSelectedGenre(null);
                    setPage(0);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    !selectedGenre
                      ? 'bg-netflix-red text-white'
                      : 'bg-netflix-darkGray text-netflix-lightGray hover:text-white hover:bg-netflix-gray'
                  }`}
                >
                  All Genres
                </button>
                
                {/* Individual Genre Buttons */}
                {genres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => {
                      console.log('Clicked genre button:', genre.name, 'ID:', genre.id);
                      setSelectedGenre(genre);
                      setPage(0);
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedGenre?.id === genre.id
                        ? 'bg-netflix-red text-white'
                        : 'bg-netflix-darkGray text-netflix-lightGray hover:text-white hover:bg-netflix-gray'
                    }`}
                  >
                    {genre.name}
                  </button>
                ))}
                
                {/* Clear Filter Button */}
                {selectedGenre && (
                  <button
                    onClick={() => {
                      setSelectedGenre(null);
                      setPage(0);
                    }}
                    className="px-3 py-2 rounded-full text-sm font-medium bg-netflix-gray text-white hover:bg-netflix-lightGray transition-colors flex items-center space-x-1"
                    title="Clear genre filter"
                  >
                    <X className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Filters and View Options */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-netflix-lightGray" />
                <span className="text-netflix-lightGray text-sm">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-netflix-darkGray border border-netflix-gray rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-netflix-red"
                >
                  <option value="title">Title</option>
                  <option value="releaseDate">Release Date</option>
                  <option value="rating">Rating</option>
                  <option value="createdAt">Recently Added</option>
                </select>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-netflix-darkGray rounded-lg border border-netflix-gray">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-l-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-netflix-red text-white'
                    : 'text-netflix-lightGray hover:text-white'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-r-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-netflix-red text-white'
                    : 'text-netflix-lightGray hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        {!isLoading && movies.length > 0 && (
          <motion.div
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <p className="text-netflix-lightGray">
              {searchQuery.trim() 
                ? `Found ${movies.length} movie${movies.length !== 1 ? 's' : ''} for "${searchQuery}"`
                : selectedGenre 
                ? `Showing ${movies.length} ${selectedGenre.name} movie${movies.length !== 1 ? 's' : ''}`
                : `Showing ${movies.length} movies`
              }
            </p>
          </motion.div>
        )}

        {/* Movies Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <MovieGrid
            movies={movies}
            loading={isLoading}
            error={error?.message}
            onMovieExpand={handleMovieExpand}
            emptyMessage={searchQuery.trim() 
              ? `No movies found for "${searchQuery}". Try a different search term.`
              : selectedGenre
              ? `No ${selectedGenre.name} movies available. Try selecting a different genre.`
              : "No movies available at the moment."
            }
          />
        </motion.div>

        {/* Pagination for non-search results */}
        {!searchQuery.trim() && moviesData?.data?.totalPages > 1 && (
          <motion.div
            className="flex justify-center items-center space-x-4 mt-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0 || isLoading}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <span className="text-netflix-lightGray">
              Page {page + 1} of {moviesData.data.totalPages}
            </span>
            
            <button
              onClick={() => setPage(Math.min(moviesData.data.totalPages - 1, page + 1))}
              disabled={page >= moviesData.data.totalPages - 1 || isLoading}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </motion.div>
        )}
      </div>

      {/* Movie Modal */}
      <MovieModal
        movie={expandedMovie}
        isOpen={!!expandedMovie}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default Movies;