package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.FavoriteList;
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
public interface FavoriteListRepository extends JpaRepository<FavoriteList, Long> {
    
    List<FavoriteList> findByUser(User user);
    
    List<FavoriteList> findByUserId(Long userId);
    
    Page<FavoriteList> findByUserId(Long userId, Pageable pageable);
    
    List<FavoriteList> findByMovie(Movie movie);
    
    List<FavoriteList> findByMovieId(Long movieId);
    
    Optional<FavoriteList> findByUserAndMovie(User user, Movie movie);
    
    boolean existsByUserAndMovie(User user, Movie movie);
    
    @Query("SELECT fl FROM FavoriteList fl WHERE fl.user.id = :userId AND fl.rating >= :minRating")
    List<FavoriteList> findByUserIdAndRatingGreaterThanEqual(@Param("userId") Long userId, 
                                                            @Param("minRating") Integer minRating);
    
    @Query("SELECT COUNT(fl) FROM FavoriteList fl WHERE fl.movie.id = :movieId")
    Long countFavoritesByMovieId(@Param("movieId") Long movieId);
    
    @Query("SELECT DISTINCT fl FROM FavoriteList fl " +
           "JOIN FETCH fl.movie m " +
           "LEFT JOIN FETCH m.director " +
           "WHERE fl.user.id = :userId")
    List<FavoriteList> findByUserIdWithMovieDetails(@Param("userId") Long userId);
    
    void deleteByUserAndMovie(User user, Movie movie);
}