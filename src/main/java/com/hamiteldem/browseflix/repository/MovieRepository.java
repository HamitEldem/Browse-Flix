package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.Movie;
import com.hamiteldem.browseflix.entity.Director;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
    
    List<Movie> findByTitleContainingIgnoreCase(String title);
    
    Page<Movie> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    
    List<Movie> findByDirector(Director director);
    
    List<Movie> findByDirectorId(Long directorId);
    
    List<Movie> findByRatingGreaterThanEqual(BigDecimal rating);
    
    List<Movie> findByReleaseDateBetween(LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT m FROM Movie m WHERE m.rating >= :minRating AND m.rating <= :maxRating")
    Page<Movie> findByRatingBetween(@Param("minRating") BigDecimal minRating, 
                                   @Param("maxRating") BigDecimal maxRating, 
                                   Pageable pageable);
    
    @Query("SELECT m FROM Movie m JOIN m.director d WHERE d.name LIKE %:directorName%")
    List<Movie> findByDirectorNameContaining(@Param("directorName") String directorName);
    
    @Query("SELECT m FROM Movie m ORDER BY m.rating DESC")
    Page<Movie> findTopRatedMovies(Pageable pageable);
}