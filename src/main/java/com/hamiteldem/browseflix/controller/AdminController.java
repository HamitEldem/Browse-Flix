package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.repository.MovieRepository;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.repository.FavoriteListRepository;
import com.hamiteldem.browseflix.repository.WatchListRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final FavoriteListRepository favoriteListRepository;
    private final WatchListRepository watchListRepository;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // Get basic counts
        long totalUsers = userRepository.count();
        long totalMovies = movieRepository.count();
        long totalFavorites = favoriteListRepository.count();
        long totalWatchlistItems = watchListRepository.count();
        
        stats.put("totalUsers", totalUsers);
        stats.put("totalMovies", totalMovies);
        stats.put("totalFavorites", totalFavorites);
        stats.put("totalWatchlistItems", totalWatchlistItems);
        
        // Calculate some additional metrics
        double avgFavoritesPerUser = totalUsers > 0 ? (double) totalFavorites / totalUsers : 0;
        double avgWatchlistPerUser = totalUsers > 0 ? (double) totalWatchlistItems / totalUsers : 0;
        
        stats.put("avgFavoritesPerUser", Math.round(avgFavoritesPerUser * 100.0) / 100.0);
        stats.put("avgWatchlistPerUser", Math.round(avgWatchlistPerUser * 100.0) / 100.0);
        
        return ResponseEntity.ok(stats);
    }

}