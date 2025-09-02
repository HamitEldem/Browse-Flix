package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.MovieDto;
import com.hamiteldem.browseflix.service.impl.MovieServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Tag(name = "Movies", description = "Movie catalog management and search")
@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
public class MovieController {

    private final MovieServiceImpl movieService;

    @GetMapping
    public ResponseEntity<List<MovieDto>> getAllMovies() {
        List<MovieDto> movies = movieService.findAll();
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/paginated")
    public ResponseEntity<Page<MovieDto>> getAllMovies(
            @RequestParam(required = false) Long genreId,
            Pageable pageable) {
        Page<MovieDto> movies;
        if (genreId != null) {
            movies = movieService.findByGenreId(genreId, pageable);
        } else {
            movies = movieService.findAll(pageable);
        }
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovieDto> getMovieById(@PathVariable Long id) {
        return movieService.findById(id)
                .map(movie -> ResponseEntity.ok(movie))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<MovieDto>> searchMoviesByTitle(@RequestParam String title) {
        List<MovieDto> movies = movieService.findByName(title);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/search/paginated")
    public ResponseEntity<Page<MovieDto>> searchMoviesByTitle(
            @RequestParam String title,
            Pageable pageable) {
        Page<MovieDto> movies = movieService.findByTitleContaining(title, pageable);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/director/{directorId}")
    public ResponseEntity<List<MovieDto>> getMoviesByDirector(@PathVariable Long directorId) {
        List<MovieDto> movies = movieService.findByDirectorId(directorId);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/director/name")
    public ResponseEntity<List<MovieDto>> getMoviesByDirectorName(@RequestParam String directorName) {
        List<MovieDto> movies = movieService.findByDirectorNameContaining(directorName);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/rating/min/{minRating}")
    public ResponseEntity<List<MovieDto>> getMoviesByMinRating(@PathVariable BigDecimal minRating) {
        List<MovieDto> movies = movieService.findByRatingGreaterThanEqual(minRating);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/rating/range")
    public ResponseEntity<Page<MovieDto>> getMoviesByRatingRange(
            @RequestParam BigDecimal minRating,
            @RequestParam BigDecimal maxRating,
            Pageable pageable) {
        Page<MovieDto> movies = movieService.findByRatingBetween(minRating, maxRating, pageable);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/release-date/range")
    public ResponseEntity<List<MovieDto>> getMoviesByReleaseDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<MovieDto> movies = movieService.findByReleaseDateBetween(startDate, endDate);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/top-rated")
    public ResponseEntity<Page<MovieDto>> getTopRatedMovies(Pageable pageable) {
        Page<MovieDto> movies = movieService.findTopRatedMovies(pageable);
        return ResponseEntity.ok(movies);
    }

    @PostMapping
    public ResponseEntity<MovieDto> createMovie(@Valid @RequestBody MovieDto movieDto) {
        MovieDto createdMovie = movieService.create(movieDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdMovie);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MovieDto> updateMovie(
            @PathVariable Long id,
            @Valid @RequestBody MovieDto movieDto) {
        return movieService.update(id, movieDto)
                .map(movie -> ResponseEntity.ok(movie))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id) {
        boolean deleted = movieService.deleteById(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getMovieCount() {
        long count = movieService.count();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/exists/{id}")
    public ResponseEntity<Boolean> movieExists(@PathVariable Long id) {
        boolean exists = movieService.existsById(id);
        return ResponseEntity.ok(exists);
    }
}