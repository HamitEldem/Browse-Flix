package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.FavoriteListDto;
import com.hamiteldem.browseflix.service.impl.FavoriteListServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.hamiteldem.browseflix.security.UserPrincipal;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteListController {

    private final FavoriteListServiceImpl favoriteService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FavoriteListDto>> getAllFavorites() {
        List<FavoriteListDto> favorites = favoriteService.findAll();
        return ResponseEntity.ok(favorites);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FavoriteListDto> getFavoriteById(@PathVariable Long id) {
        return favoriteService.findById(id)
                .map(favorite -> ResponseEntity.ok(favorite))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or authentication.principal.id == #userId")
    public ResponseEntity<List<FavoriteListDto>> getFavoritesByUser(@PathVariable Long userId) {
        List<FavoriteListDto> favorites = favoriteService.findByUserId(userId);
        return ResponseEntity.ok(favorites);
    }

    @GetMapping("/user/{userId}/paginated")
    @PreAuthorize("hasRole('ADMIN') or authentication.principal.id == #userId")
    public ResponseEntity<Page<FavoriteListDto>> getFavoritesByUser(
            @PathVariable Long userId,
            Pageable pageable) {
        Page<FavoriteListDto> favorites = favoriteService.findByUserId(userId, pageable);
        return ResponseEntity.ok(favorites);
    }

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<List<FavoriteListDto>> getFavoritesByMovie(@PathVariable Long movieId) {
        List<FavoriteListDto> favorites = favoriteService.findByMovieId(movieId);
        return ResponseEntity.ok(favorites);
    }

    @GetMapping("/user/{userId}/rating/{minRating}")
    public ResponseEntity<List<FavoriteListDto>> getFavoritesByUserAndMinRating(
            @PathVariable Long userId,
            @PathVariable Integer minRating) {
        List<FavoriteListDto> favorites = favoriteService.findByUserIdAndRatingGreaterThanEqual(userId, minRating);
        return ResponseEntity.ok(favorites);
    }

    @GetMapping("/movie/{movieId}/count")
    public ResponseEntity<Long> getFavoriteCountByMovie(@PathVariable Long movieId) {
        Long count = favoriteService.getFavoriteCountByMovieId(movieId);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/user/{userId}/movie/{movieId}/exists")
    public ResponseEntity<Boolean> isFavorite(
            @PathVariable Long userId,
            @PathVariable Long movieId) {
        boolean isFavorite = favoriteService.isFavoriteByUserAndMovie(userId, movieId);
        return ResponseEntity.ok(isFavorite);
    }

    @PostMapping
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<FavoriteListDto> addToFavorites(
            @Valid @RequestBody FavoriteListDto favoriteDto,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        // Ensure user can only add to their own favorites
        favoriteDto.getUser().setId(userPrincipal.getId());
        FavoriteListDto createdFavorite = favoriteService.create(favoriteDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdFavorite);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<FavoriteListDto> updateFavorite(
            @PathVariable Long id,
            @Valid @RequestBody FavoriteListDto favoriteDto) {
        return favoriteService.update(id, favoriteDto)
                .map(favorite -> ResponseEntity.ok(favorite))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Void> removeFavorite(@PathVariable Long id) {
        boolean deleted = favoriteService.deleteById(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/user/{userId}/movie/{movieId}")
    @PreAuthorize("hasRole('ADMIN') or authentication.principal.id == #userId")
    public ResponseEntity<Void> removeFavoriteByUserAndMovie(
            @PathVariable Long userId,
            @PathVariable Long movieId) {
        boolean removed = favoriteService.removeFromFavorites(userId, movieId);
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getFavoriteCount() {
        long count = favoriteService.count();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/exists/{id}")
    public ResponseEntity<Boolean> favoriteExists(@PathVariable Long id) {
        boolean exists = favoriteService.existsById(id);
        return ResponseEntity.ok(exists);
    }
}