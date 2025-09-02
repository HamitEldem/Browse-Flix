import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search as SearchIcon, Filter, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { movieAPI } from '../services/api';
import MovieGrid from '../components/movies/MovieGrid';
import MovieModal from '../components/movies/MovieModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useDebounce } from '../hooks/useDebounce';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [expandedMovie, setExpandedMovie] = useState(null);
  const [filters, setFilters] = useState({
    genre: '',
    year: '',
    director: '',
    sortBy: 'title',
    sortOrder: 'asc'
  });
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Update URL when search query changes
  useEffect(() => {
    if (searchQuery) {
      setSearchParams({ q: searchQuery });
    } else {
      setSearchParams({});
    }
  }, [debouncedSearchQuery, setSearchParams]);

  // Handle URL parameter changes
  useEffect(() => {
    const queryFromUrl = searchParams.get('q');
    if (queryFromUrl && queryFromUrl !== searchQuery) {
      setSearchQuery(queryFromUrl);
    }
  }, [searchParams]);

  // Search movies
  const { data: searchData, isLoading: searchLoading, error: searchError } = useQuery({
    queryKey: ['movies', 'search', debouncedSearchQuery, filters],
    queryFn: () => movieAPI.searchMovies({
      title: debouncedSearchQuery,
      genre: filters.genre || undefined,
      year: filters.year || undefined,
      director: filters.director || undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder
    }),
    enabled: debouncedSearchQuery.length >= 2,
  });

  // Get genres for filter dropdown
  const { data: genresData } = useQuery({
    queryKey: ['genres'],
    queryFn: () => movieAPI.getGenres(),
  });

  // Get directors for filter dropdown
  const { data: directorsData } = useQuery({
    queryKey: ['directors'],
    queryFn: () => movieAPI.getDirectors(),
  });

  const movies = searchData?.data || [];
  const genres = genresData?.data || [];
  const directors = directorsData?.data || [];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      genre: '',
      year: '',
      director: '',
      sortBy: 'title',
      sortOrder: 'asc'
    });
  };

  const hasActiveFilters = filters.genre || filters.year || filters.director;

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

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
          <div className="flex items-center space-x-3 mb-6">
            <SearchIcon className="h-8 w-8 text-netflix-red" />
            <h1 className="text-4xl font-bold text-white">Search Movies</h1>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-2xl">
            <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-netflix-lightGray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for movies, directors, genres..."
              className="w-full pl-12 pr-4 py-4 bg-netflix-darkGray border border-netflix-gray rounded-lg text-white placeholder-netflix-lightGray focus:outline-none focus:border-netflix-red focus:ring-1 focus:ring-netflix-red transition-colors"
            />
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 text-netflix-lightGray hover:text-white transition-colors"
            >
              <Filter className="h-5 w-5" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="bg-netflix-red text-white text-xs px-2 py-1 rounded-full">
                  Active
                </span>
              )}
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center space-x-2 text-netflix-lightGray hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          {showFilters && (
            <motion.div
              className="bg-netflix-darkGray rounded-lg p-6 space-y-4"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Genre Filter */}
                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Genre
                  </label>
                  <select
                    value={filters.genre}
                    onChange={(e) => handleFilterChange('genre', e.target.value)}
                    className="w-full bg-netflix-gray border border-netflix-lightGray rounded-lg px-3 py-2 text-white focus:outline-none focus:border-netflix-red"
                  >
                    <option value="">All Genres</option>
                    {genres.map((genre) => (
                      <option key={genre.id} value={genre.id}>
                        {genre.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Filter */}
                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Year
                  </label>
                  <select
                    value={filters.year}
                    onChange={(e) => handleFilterChange('year', e.target.value)}
                    className="w-full bg-netflix-gray border border-netflix-lightGray rounded-lg px-3 py-2 text-white focus:outline-none focus:border-netflix-red"
                  >
                    <option value="">All Years</option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Director Filter */}
                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Director
                  </label>
                  <select
                    value={filters.director}
                    onChange={(e) => handleFilterChange('director', e.target.value)}
                    className="w-full bg-netflix-gray border border-netflix-lightGray rounded-lg px-3 py-2 text-white focus:outline-none focus:border-netflix-red"
                  >
                    <option value="">All Directors</option>
                    {directors.map((director) => (
                      <option key={director.id} value={director.id}>
                        {director.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort Options */}
                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Sort By
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                      className="flex-1 bg-netflix-gray border border-netflix-lightGray rounded-lg px-3 py-2 text-white focus:outline-none focus:border-netflix-red"
                    >
                      <option value="title">Title</option>
                      <option value="releaseDate">Release Date</option>
                      <option value="rating">Rating</option>
                      <option value="runtime">Runtime</option>
                    </select>
                    <select
                      value={filters.sortOrder}
                      onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                      className="bg-netflix-gray border border-netflix-lightGray rounded-lg px-3 py-2 text-white focus:outline-none focus:border-netflix-red"
                    >
                      <option value="asc">↑</option>
                      <option value="desc">↓</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Search Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {!searchQuery || searchQuery.length < 2 ? (
            <div className="text-center py-20">
              <SearchIcon className="h-20 w-20 text-netflix-lightGray mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-white mb-4">Search for Movies</h2>
              <p className="text-netflix-lightGray max-w-md mx-auto">
                Enter at least 2 characters to start searching for movies. 
                Use filters to narrow down your results.
              </p>
            </div>
          ) : searchLoading ? (
            <div className="flex justify-center items-center py-20">
              <LoadingSpinner size="large" text="Searching movies..." />
            </div>
          ) : searchError ? (
            <div className="text-center py-20">
              <div className="bg-netflix-darkGray rounded-lg p-8 inline-block">
                <p className="text-netflix-red text-lg font-medium mb-2">Search failed</p>
                <p className="text-netflix-lightGray">{searchError.message}</p>
              </div>
            </div>
          ) : (
            <MovieGrid
              movies={movies}
              onMoviePlay={handleMoviePlay}
              onMovieExpand={handleMovieExpand}
              title={`Search Results for "${searchQuery}"`}
              emptyMessage={`No movies found for "${searchQuery}". Try different keywords or adjust your filters.`}
            />
          )}
        </motion.div>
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

export default Search;