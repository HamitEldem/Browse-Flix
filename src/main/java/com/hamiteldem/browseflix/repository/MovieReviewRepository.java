package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.MovieReview;
import com.hamiteldem.browseflix.entity.Movie;
import com.hamiteldem.browseflix.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MovieReviewRepository extends JpaRepository<MovieReview, Long> {
    
    List<MovieReview> findByMovie(Movie movie);
    
    List<MovieReview> findByUser(User user);
    
    List<MovieReview> findByMovieId(Long movieId);
    
    List<MovieReview> findByUserId(Long userId);
    
    Page<MovieReview> findByMovieId(Long movieId, Pageable pageable);
    
    Page<MovieReview> findByUserId(Long userId, Pageable pageable);
    
    Optional<MovieReview> findByUserAndMovie(User user, Movie movie);
    
    @Query("SELECT mr FROM MovieReview mr WHERE mr.rating >= :minRating")
    List<MovieReview> findByRatingGreaterThanEqual(@Param("minRating") Integer minRating);
    
    @Query("SELECT AVG(mr.rating) FROM MovieReview mr WHERE mr.movie.id = :movieId")
    Double findAverageRatingByMovieId(@Param("movieId") Long movieId);
    
    @Query("SELECT COUNT(mr) FROM MovieReview mr WHERE mr.movie.id = :movieId")
    Long countReviewsByMovieId(@Param("movieId") Long movieId);
}