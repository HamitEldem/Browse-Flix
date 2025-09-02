package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.MovieDto;
import com.hamiteldem.browseflix.entity.Movie;
import com.hamiteldem.browseflix.entity.MovieGenre;
import com.hamiteldem.browseflix.entity.MovieGenreId;
import com.hamiteldem.browseflix.entity.Genre;
import com.hamiteldem.browseflix.entity.Director;
import com.hamiteldem.browseflix.mapper.DirectorMapper;
import com.hamiteldem.browseflix.mapper.MovieMapper;
import com.hamiteldem.browseflix.repository.DirectorRepository;
import com.hamiteldem.browseflix.repository.MovieRepository;
import com.hamiteldem.browseflix.repository.MovieGenreRepository;
import com.hamiteldem.browseflix.repository.GenreRepository;
import com.hamiteldem.browseflix.service.SearchableCrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MovieServiceImpl implements SearchableCrudService<MovieDto, Long> {

    private final MovieRepository movieRepository;
    private final DirectorRepository directorRepository;
    private final MovieGenreRepository movieGenreRepository;
    private final GenreRepository genreRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<MovieDto> findById(Long id) {
        log.debug("Finding movie by id: {}", id);
        return movieRepository.findById(id)
                .map(movie -> {
                    List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(id);
                    return MovieMapper.toDtoWithGenres(movie, movieGenres);
                });
    }

    @Override
    @Transactional(readOnly = true)
    public List<MovieDto> findAll() {
        log.debug("Finding all movies");
        return movieRepository.findAll().stream()
                .map(MovieMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if movie exists by id: {}", id);
        return movieRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all movies");
        return movieRepository.count();
    }

    @Override
    public MovieDto create(MovieDto movieDto) {
        log.debug("Creating new movie: {}", movieDto.getTitle());
        
        Movie movie = MovieMapper.toEntity(movieDto);
        
        // Handle director assignment - either existing director by ID or create new one by name
        movie.setDirector(resolveDirector(movieDto));
        
        movie.setCreatedAt(Instant.now());
        movie.setUpdatedAt(Instant.now());

        Movie savedMovie = movieRepository.save(movie);
        log.debug("Created movie with id: {}", savedMovie.getId());
        
        // Handle genre relationships for admin operations
        if (movieDto.getGenreIds() != null && !movieDto.getGenreIds().isEmpty()) {
            createMovieGenreRelationships(savedMovie, movieDto.getGenreIds());
        }
        
        // Return the movie with genres included
        List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(savedMovie.getId());
        return MovieMapper.toDtoWithGenres(savedMovie, movieGenres);
    }

    @Override
    public Optional<MovieDto> update(Long id, MovieDto movieDto) {
        log.debug("Updating movie with id: {}", id);
        
        return movieRepository.findById(id)
                .map(existingMovie -> {
                    // Update basic movie properties
                    existingMovie.setTitle(movieDto.getTitle());
                    existingMovie.setDescription(movieDto.getDescription());
                    existingMovie.setReleaseDate(movieDto.getReleaseDate());
                    existingMovie.setRuntime(movieDto.getRuntime());
                    existingMovie.setRating(movieDto.getRating());
                    existingMovie.setPosterUrl(movieDto.getPosterUrl());
                    if (movieDto.getTrailerUrl() != null) {
                        existingMovie.setTrailerUrl(movieDto.getTrailerUrl());
                    }
                    
                    // Handle director assignment - either existing director by ID or create new one by name
                    Director resolvedDirector = resolveDirector(movieDto);
                    if (resolvedDirector != null) {
                        existingMovie.setDirector(resolvedDirector);
                    }
                    
                    existingMovie.setUpdatedAt(Instant.now());

                    Movie savedMovie = movieRepository.save(existingMovie);
                    log.debug("Updated movie with id: {}", savedMovie.getId());
                    
                    // Handle genre relationship updates for admin operations
                    if (movieDto.getGenreIds() != null) {
                        updateMovieGenreRelationships(savedMovie, movieDto.getGenreIds());
                    }
                    
                    // Return the movie with genres included
                    List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(savedMovie.getId());
                    return MovieMapper.toDtoWithGenres(savedMovie, movieGenres);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting movie with id: {}", id);
        
        if (movieRepository.existsById(id)) {
            movieRepository.deleteById(id);
            log.debug("Deleted movie with id: {}", id);
            return true;
        }
        
        log.debug("Movie with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all movies");
        movieRepository.deleteAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<MovieDto> findByName(String name) {
        log.debug("Finding movies by title containing: {}", name);
        return movieRepository.findByTitleContainingIgnoreCase(name).stream()
                .map(MovieMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MovieDto> findAll(Pageable pageable) {
        log.debug("Finding movies with pagination: {}", pageable);
        return movieRepository.findAll(pageable)
                .map(movie -> {
                    List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(movie.getId());
                    return MovieMapper.toDtoWithGenres(movie, movieGenres);
                });
    }


    @Transactional(readOnly = true)
    public Page<MovieDto> findByTitleContaining(String title, Pageable pageable) {
        log.debug("Finding movies by title containing: {} with pagination", title);
        return movieRepository.findByTitleContainingIgnoreCase(title, pageable)
                .map(MovieMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<MovieDto> findByDirectorId(Long directorId) {
        log.debug("Finding movies by director id: {}", directorId);
        return movieRepository.findByDirectorId(directorId).stream()
                .map(MovieMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MovieDto> findByRatingGreaterThanEqual(BigDecimal rating) {
        log.debug("Finding movies by rating >= {}", rating);
        return movieRepository.findByRatingGreaterThanEqual(rating).stream()
                .map(MovieMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<MovieDto> findByRatingBetween(BigDecimal minRating, BigDecimal maxRating, Pageable pageable) {
        log.debug("Finding movies by rating between {} and {}", minRating, maxRating);
        return movieRepository.findByRatingBetween(minRating, maxRating, pageable)
                .map(MovieMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<MovieDto> findByReleaseDateBetween(LocalDate startDate, LocalDate endDate) {
        log.debug("Finding movies by release date between {} and {}", startDate, endDate);
        return movieRepository.findByReleaseDateBetween(startDate, endDate).stream()
                .map(MovieMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<MovieDto> findTopRatedMovies(Pageable pageable) {
        log.debug("Finding top rated movies");
        return movieRepository.findTopRatedMovies(pageable)
                .map(MovieMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<MovieDto> findByDirectorNameContaining(String directorName) {
        log.debug("Finding movies by director name containing: {}", directorName);
        return movieRepository.findByDirectorNameContaining(directorName).stream()
                .map(MovieMapper::toDto)
                .collect(Collectors.toList());
    }
    
    /**
     * Creates MovieGenre relationships for a new movie
     */
    private void createMovieGenreRelationships(Movie movie, List<Long> genreIds) {
        log.debug("Creating genre relationships for movie id: {} with genres: {}", movie.getId(), genreIds);
        
        for (Long genreId : genreIds) {
            Genre genre = genreRepository.findById(genreId)
                    .orElseThrow(() -> new IllegalArgumentException("Genre not found with id: " + genreId));
            
            MovieGenreId movieGenreId = MovieGenreId.builder()
                    .movieId(movie.getId())
                    .genreId(genreId)
                    .build();
                    
            MovieGenre movieGenre = MovieGenre.builder()
                    .id(movieGenreId)
                    .movie(movie)
                    .genre(genre)
                    .build();
                    
            movieGenreRepository.save(movieGenre);
        }
        
        log.debug("Created {} genre relationships for movie id: {}", genreIds.size(), movie.getId());
    }
    
    /**
     * Updates MovieGenre relationships for an existing movie
     * This method removes all existing relationships and creates new ones
     */
    private void updateMovieGenreRelationships(Movie movie, List<Long> genreIds) {
        log.debug("Updating genre relationships for movie id: {} with genres: {}", movie.getId(), genreIds);
        
        // Remove existing genre relationships
        movieGenreRepository.deleteByMovie(movie);
        
        // Create new relationships if genreIds is not empty
        if (genreIds != null && !genreIds.isEmpty()) {
            createMovieGenreRelationships(movie, genreIds);
        }
        
        log.debug("Updated genre relationships for movie id: {}", movie.getId());
    }
    
    /**
     * Find movies by genre ID - useful for filtering movies by genre
     */
    @Transactional(readOnly = true)
    public List<MovieDto> findByGenreId(Long genreId) {
        log.debug("Finding movies by genre id: {}", genreId);
        List<MovieGenre> movieGenres = movieGenreRepository.findByGenreId(genreId);
        
        return movieGenres.stream()
                .map(mg -> {
                    List<MovieGenre> allMovieGenres = movieGenreRepository.findByMovieId(mg.getMovie().getId());
                    return MovieMapper.toDtoWithGenres(mg.getMovie(), allMovieGenres);
                })
                .collect(Collectors.toList());
    }
    
    /**
     * Find movies by genre ID with pagination
     */
    @Transactional(readOnly = true)
    public Page<MovieDto> findByGenreId(Long genreId, Pageable pageable) {
        log.debug("Finding movies by genre id: {} with pagination", genreId);
        // This would require a custom repository method for pagination
        // For now, implementing as a simple list conversion
        List<MovieDto> movies = findByGenreId(genreId);
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), movies.size());
        
        List<MovieDto> pagedMovies = movies.subList(start, end);
        return new org.springframework.data.domain.PageImpl<>(pagedMovies, pageable, movies.size());
    }
    
    /**
     * Resolves director from MovieDto - either finds existing director by ID or creates new one by name
     */
    private Director resolveDirector(MovieDto movieDto) {
        // If directorId is provided, use existing director
        if (movieDto.getDirectorId() != null) {
            log.debug("Using existing director with id: {}", movieDto.getDirectorId());
            return directorRepository.findById(movieDto.getDirectorId())
                    .orElseThrow(() -> new IllegalArgumentException("Director not found with id: " + movieDto.getDirectorId()));
        }
        
        // If directorName is provided but no directorId, create new director
        if (movieDto.getDirectorName() != null && !movieDto.getDirectorName().trim().isEmpty()) {
            String directorName = movieDto.getDirectorName().trim();
            log.debug("Creating new director with name: {}", directorName);
            
            Director newDirector = Director.builder()
                    .name(directorName)
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
                    
            Director savedDirector = directorRepository.save(newDirector);
            log.debug("Created new director with id: {} and name: {}", savedDirector.getId(), savedDirector.getName());
            return savedDirector;
        }
        
        // If neither directorId nor directorName is provided, check if MovieDto has director object
        if (movieDto.getDirector() != null && movieDto.getDirector().getId() != null) {
            log.debug("Using director from MovieDto object with id: {}", movieDto.getDirector().getId());
            return directorRepository.findById(movieDto.getDirector().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Director not found with id: " + movieDto.getDirector().getId()));
        }
        
        // No director information provided
        log.debug("No director information provided in MovieDto");
        return null;
    }
}