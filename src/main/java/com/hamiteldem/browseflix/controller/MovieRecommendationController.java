package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.MovieRecommendationRequest;
import com.hamiteldem.browseflix.dto.MovieRecommendationResponse;
import com.hamiteldem.browseflix.service.MovieRecommendationService;
import com.hamiteldem.browseflix.service.strategy.AIRecommendationStrategyContext;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MovieRecommendationController {
    
    private final MovieRecommendationService movieRecommendationService;
    private final AIRecommendationStrategyContext strategyContext;
    
    @PostMapping("/movies")
    public ResponseEntity<MovieRecommendationResponse> getMovieRecommendations(
            @Valid @RequestBody MovieRecommendationRequest request) {
        try {
            log.info("Generating movie recommendations for user: {} with prompt: {}", 
                    request.getUserId(), request.getPrompt());
            
            MovieRecommendationResponse response = movieRecommendationService.getRecommendations(request);
            
            log.info("Successfully generated {} movie recommendations for user: {}", 
                    response.getRecommendedMovies().size(), request.getUserId());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error generating movie recommendations for user: {}", request.getUserId(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MovieRecommendationResponse.builder()
                            .recommendationText("Error: " + e.getMessage())
                            .recommendedMovies(new ArrayList<>())
                            .prompt(request.getPrompt())
                            .userId(request.getUserId())
                            .build());
        }
    }
    
    @GetMapping("/simple-test")
    public ResponseEntity<MovieRecommendationResponse> simpleTest() {
        try {
            log.info("Simple test endpoint called");
            MovieRecommendationResponse response = MovieRecommendationResponse.builder()
                .recommendationText("This is a simple test without any dependencies!")
                .recommendedMovies(new ArrayList<>())
                .prompt("Simple test")
                .userId(999L)
                .build();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Simple test failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(MovieRecommendationResponse.builder()
                    .recommendationText("Simple test failed: " + e.getMessage())
                    .recommendedMovies(new ArrayList<>())
                    .prompt("Error test")
                    .userId(999L)
                    .build());
        }
    }
    
    @PostMapping("/test")
    public ResponseEntity<MovieRecommendationResponse> testRecommendations(@RequestBody MovieRecommendationRequest request) {
        try {
            log.info("Test endpoint called for user: {} with prompt: {}", request.getUserId(), request.getPrompt());
            
            // Create a simple mock response without calling AI
            MovieRecommendationResponse mockResponse = MovieRecommendationResponse.builder()
                .recommendationText("This is a test response. Based on your request for '" + request.getPrompt() + "', here are some great movie suggestions!")
                .recommendedMovies(new ArrayList<>())
                .prompt(request.getPrompt())
                .userId(request.getUserId())
                .build();
                
            return ResponseEntity.ok(mockResponse);
        } catch (Exception e) {
            log.error("Test endpoint error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(MovieRecommendationResponse.builder()
                    .recommendationText("Test failed: " + e.getMessage())
                    .recommendedMovies(new ArrayList<>())
                    .prompt(request.getPrompt())
                    .userId(request.getUserId())
                    .build());
        }
    }
    
    @GetMapping("/providers")
    public ResponseEntity<Map<String, Object>> getAIProviders() {
        try {
            List<String> availableProviders = strategyContext.getAvailableProviders();
            String currentProvider = strategyContext.getPreferredProvider();
            
            Map<String, Object> response = Map.of(
                "availableProviders", availableProviders,
                "currentProvider", currentProvider
            );
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting AI providers", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", e.getMessage()));
        }
    }
    
    @PostMapping("/providers/{providerName}")
    public ResponseEntity<Map<String, String>> setAIProvider(@PathVariable String providerName) {
        try {
            strategyContext.setPreferredProvider(providerName);
            return ResponseEntity.ok(Map.of(
                "message", "AI provider changed to: " + providerName,
                "currentProvider", providerName
            ));
        } catch (Exception e) {
            log.error("Error setting AI provider", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", e.getMessage()));
        }
    }
    
}