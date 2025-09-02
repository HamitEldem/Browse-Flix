package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.MovieReviewDto;
import com.hamiteldem.browseflix.entity.MovieReview;
import com.hamiteldem.browseflix.mapper.MovieReviewMapper;
import com.hamiteldem.browseflix.repository.MovieRepository;
import com.hamiteldem.browseflix.repository.MovieReviewRepository;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.service.CrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MovieReviewServiceImpl implements CrudService<MovieReviewDto, Long> {

    private final MovieReviewRepository movieReviewRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<MovieReviewDto> findById(Long id) {
        log.debug("Finding movie review by id: {}", id);
        return movieReviewRepository.findById(id)
                .map(MovieReviewMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MovieReviewDto> findAll() {
        log.debug("Finding all movie reviews");
        return movieReviewRepository.findAll().stream()
                .map(MovieReviewMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if movie review exists by id: {}", id);
        return movieReviewRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all movie reviews");
        return movieReviewRepository.count();
    }

    @Override
    public MovieReviewDto create(MovieReviewDto reviewDto) {
        log.debug("Creating new movie review for user: {} and movie: {}", 
                 reviewDto.getUser().getId(), reviewDto.getMovie().getId());
        
        MovieReview review = MovieReviewMapper.toEntity(reviewDto);
        
        if (review.getUser() != null && review.getUser().getId() != null) {
            review.setUser(userRepository.findById(review.getUser().getId())
                    .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + review.getUser().getId())));
        }
        
        if (review.getMovie() != null && review.getMovie().getId() != null) {
            review.setMovie(movieRepository.findById(review.getMovie().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Movie not found with id: " + review.getMovie().getId())));
        }
        
        review.setCreatedAt(Instant.now());
        review.setUpdatedAt(Instant.now());

        MovieReview savedReview = movieReviewRepository.save(review);
        log.debug("Created movie review with id: {}", savedReview.getId());
        
        return MovieReviewMapper.toDto(savedReview);
    }

    @Override
    public Optional<MovieReviewDto> update(Long id, MovieReviewDto reviewDto) {
        log.debug("Updating movie review with id: {}", id);
        
        return movieReviewRepository.findById(id)
                .map(existingReview -> {
                    existingReview.setRating(reviewDto.getRating());
                    existingReview.setReviewText(reviewDto.getReviewText());
                    existingReview.setUpdatedAt(Instant.now());

                    MovieReview savedReview = movieReviewRepository.save(existingReview);
                    log.debug("Updated movie review with id: {}", savedReview.getId());
                    
                    return MovieReviewMapper.toDto(savedReview);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting movie review with id: {}", id);
        
        if (movieReviewRepository.existsById(id)) {
            movieReviewRepository.deleteById(id);
            log.debug("Deleted movie review with id: {}", id);
            return true;
        }
        
        log.debug("Movie review with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all movie reviews");
        movieReviewRepository.deleteAll();
    }

    @Transactional(readOnly = true)
    public List<MovieReviewDto> findByMovieId(Long movieId) {
        log.debug("Finding reviews by movie id: {}", movieId);
        return movieReviewRepository.findByMovieId(movieId).stream()
                .map(MovieReviewMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<MovieReviewDto> findByMovieId(Long movieId, Pageable pageable) {
        log.debug("Finding reviews by movie id: {} with pagination", movieId);
        return movieReviewRepository.findByMovieId(movieId, pageable)
                .map(MovieReviewMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<MovieReviewDto> findByUserId(Long userId) {
        log.debug("Finding reviews by user id: {}", userId);
        return movieReviewRepository.findByUserId(userId).stream()
                .map(MovieReviewMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<MovieReviewDto> findByUserId(Long userId, Pageable pageable) {
        log.debug("Finding reviews by user id: {} with pagination", userId);
        return movieReviewRepository.findByUserId(userId, pageable)
                .map(MovieReviewMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<MovieReviewDto> findByRatingGreaterThanEqual(Integer minRating) {
        log.debug("Finding reviews with rating >= {}", minRating);
        return movieReviewRepository.findByRatingGreaterThanEqual(minRating).stream()
                .map(MovieReviewMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Double getAverageRatingByMovieId(Long movieId) {
        log.debug("Getting average rating for movie id: {}", movieId);
        return movieReviewRepository.findAverageRatingByMovieId(movieId);
    }

    @Transactional(readOnly = true)
    public Long getReviewCountByMovieId(Long movieId) {
        log.debug("Getting review count for movie id: {}", movieId);
        return movieReviewRepository.countReviewsByMovieId(movieId);
    }
}