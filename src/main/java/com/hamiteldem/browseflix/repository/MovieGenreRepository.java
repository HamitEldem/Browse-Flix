package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.MovieGenre;
import com.hamiteldem.browseflix.entity.MovieGenreId;
import com.hamiteldem.browseflix.entity.Movie;
import com.hamiteldem.browseflix.entity.Genre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovieGenreRepository extends JpaRepository<MovieGenre, MovieGenreId> {
    
    List<MovieGenre> findByMovie(Movie movie);
    
    List<MovieGenre> findByGenre(Genre genre);
    
    List<MovieGenre> findByMovieId(Long movieId);
    
    List<MovieGenre> findByGenreId(Long genreId);
    
    @Query("SELECT mg.genre FROM MovieGenre mg WHERE mg.movie.id = :movieId")
    List<Genre> findGenresByMovieId(@Param("movieId") Long movieId);
    
    @Query("SELECT mg.movie FROM MovieGenre mg WHERE mg.genre.id = :genreId")
    List<Movie> findMoviesByGenreId(@Param("genreId") Long genreId);
    
    void deleteByMovie(Movie movie);
    
    void deleteByGenre(Genre genre);
    
    void deleteByMovieIdAndGenreId(Long movieId, Long genreId);
}