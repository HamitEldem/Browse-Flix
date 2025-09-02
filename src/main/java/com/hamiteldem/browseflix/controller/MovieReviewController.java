package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.MovieReviewDto;
import com.hamiteldem.browseflix.service.impl.MovieReviewServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class MovieReviewController {

    private final MovieReviewServiceImpl reviewService;

    @GetMapping
    public ResponseEntity<List<MovieReviewDto>> getAllReviews() {
        List<MovieReviewDto> reviews = reviewService.findAll();
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovieReviewDto> getReviewById(@PathVariable Long id) {
        return reviewService.findById(id)
                .map(review -> ResponseEntity.ok(review))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<List<MovieReviewDto>> getReviewsByMovie(@PathVariable Long movieId) {
        List<MovieReviewDto> reviews = reviewService.findByMovieId(movieId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/movie/{movieId}/paginated")
    public ResponseEntity<Page<MovieReviewDto>> getReviewsByMovie(
            @PathVariable Long movieId,
            Pageable pageable) {
        Page<MovieReviewDto> reviews = reviewService.findByMovieId(movieId, pageable);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<MovieReviewDto>> getReviewsByUser(@PathVariable Long userId) {
        List<MovieReviewDto> reviews = reviewService.findByUserId(userId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/user/{userId}/paginated")
    public ResponseEntity<Page<MovieReviewDto>> getReviewsByUser(
            @PathVariable Long userId,
            Pageable pageable) {
        Page<MovieReviewDto> reviews = reviewService.findByUserId(userId, pageable);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/rating/min/{minRating}")
    public ResponseEntity<List<MovieReviewDto>> getReviewsByMinRating(@PathVariable Integer minRating) {
        List<MovieReviewDto> reviews = reviewService.findByRatingGreaterThanEqual(minRating);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/movie/{movieId}/average-rating")
    public ResponseEntity<Double> getAverageRatingByMovie(@PathVariable Long movieId) {
        Double averageRating = reviewService.getAverageRatingByMovieId(movieId);
        return averageRating != null ? ResponseEntity.ok(averageRating) : ResponseEntity.ok(0.0);
    }

    @GetMapping("/movie/{movieId}/count")
    public ResponseEntity<Long> getReviewCountByMovie(@PathVariable Long movieId) {
        Long count = reviewService.getReviewCountByMovieId(movieId);
        return ResponseEntity.ok(count);
    }

    @PostMapping
    public ResponseEntity<MovieReviewDto> createReview(@Valid @RequestBody MovieReviewDto reviewDto) {
        MovieReviewDto createdReview = reviewService.create(reviewDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdReview);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MovieReviewDto> updateReview(
            @PathVariable Long id,
            @Valid @RequestBody MovieReviewDto reviewDto) {
        return reviewService.update(id, reviewDto)
                .map(review -> ResponseEntity.ok(review))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        boolean deleted = reviewService.deleteById(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getReviewCount() {
        long count = reviewService.count();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/exists/{id}")
    public ResponseEntity<Boolean> reviewExists(@PathVariable Long id) {
        boolean exists = reviewService.existsById(id);
        return ResponseEntity.ok(exists);
    }
}