package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.WatchList;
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
public interface WatchListRepository extends JpaRepository<WatchList, Long> {
    
    List<WatchList> findByUser(User user);
    
    List<WatchList> findByUserId(Long userId);
    
    Page<WatchList> findByUserId(Long userId, Pageable pageable);
    
    List<WatchList> findByMovie(Movie movie);
    
    List<WatchList> findByMovieId(Long movieId);
    
    Optional<WatchList> findByUserAndMovie(User user, Movie movie);
    
    boolean existsByUserAndMovie(User user, Movie movie);
    
    @Query("SELECT wl FROM WatchList wl WHERE wl.user.id = :userId ORDER BY wl.priority DESC, wl.addedAt ASC")
    List<WatchList> findByUserIdOrderByPriorityDesc(@Param("userId") Long userId);
    
    @Query("SELECT wl FROM WatchList wl WHERE wl.user.id = :userId AND wl.priority >= :minPriority")
    List<WatchList> findByUserIdAndPriorityGreaterThanEqual(@Param("userId") Long userId, 
                                                           @Param("minPriority") Integer minPriority);
    
    @Query("SELECT COUNT(wl) FROM WatchList wl WHERE wl.movie.id = :movieId")
    Long countWatchListsByMovieId(@Param("movieId") Long movieId);
    
    void deleteByUserAndMovie(User user, Movie movie);
}