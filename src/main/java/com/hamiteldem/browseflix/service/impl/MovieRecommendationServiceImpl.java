package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.MovieDto;
import com.hamiteldem.browseflix.dto.MovieRecommendationRequest;
import com.hamiteldem.browseflix.dto.MovieRecommendationResponse;
import com.hamiteldem.browseflix.mapper.MovieMapper;
import com.hamiteldem.browseflix.entity.Movie;
import com.hamiteldem.browseflix.entity.FavoriteList;
import com.hamiteldem.browseflix.entity.MovieGenre;
import com.hamiteldem.browseflix.repository.MovieRepository;
import com.hamiteldem.browseflix.repository.FavoriteListRepository;
import com.hamiteldem.browseflix.repository.MovieGenreRepository;
import com.hamiteldem.browseflix.service.MovieRecommendationService;
import com.hamiteldem.browseflix.service.strategy.AIRecommendationStrategy;
import com.hamiteldem.browseflix.service.strategy.AIRecommendationStrategyContext;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MovieRecommendationServiceImpl implements MovieRecommendationService {
    
    private final MovieRepository movieRepository;
    private final FavoriteListRepository favoriteListRepository;
    private final MovieGenreRepository movieGenreRepository;
    private final AIRecommendationStrategyContext strategyContext;

    public MovieRecommendationResponse getRecommendations(MovieRecommendationRequest request) {
        try {
            log.info("Starting intelligent recommendation generation for user: {}", request.getUserId());
            
            // Get user's favorites for context
            List<Movie> favoriteMovies = getFavoriteMovies(request.getUserId());
            
            // Get all movies with full details
            List<Movie> allMovies = movieRepository.findAll();
            
            // Build intelligent prompt with all movie data
            String intelligentPrompt = buildIntelligentPrompt(request.getPrompt(), favoriteMovies, allMovies, request.getMaxRecommendations());
            
            // Get AI strategy and generate AI response
            AIRecommendationStrategy strategy = strategyContext.getStrategy();
            log.info("Using AI provider: {}", strategy.getProviderName());
            
            String aiResponse = strategy.generateAIResponse(intelligentPrompt);
            
            // Extract recommended movies from AI response
            List<MovieDto> recommendedMovies = extractMoviesFromResponse(aiResponse, allMovies, request.getMaxRecommendations());
            
            log.info("Generated {} intelligent recommendations for user {} using {}", 
                    recommendedMovies.size(), request.getUserId(), strategy.getProviderName());
            
            return MovieRecommendationResponse.builder()
                    .recommendationText(aiResponse)
                    .recommendedMovies(recommendedMovies)
                    .prompt(request.getPrompt())
                    .userId(request.getUserId())
                    .build();
                    
        } catch (Exception e) {
            log.error("Error generating intelligent movie recommendations", e);
            throw new RuntimeException("Failed to generate movie recommendations: " + e.getMessage());
        }
    }
    
    private String buildIntelligentPrompt(String userPrompt, List<Movie> favoriteMovies, List<Movie> allMovies, int maxRecommendations) {
        StringBuilder prompt = new StringBuilder();
        
        prompt.append("You are an intelligent movie recommendation expert. Your PRIMARY JOB is to understand EXACTLY what the user is asking for and find movies that match.\n\n");
        
        prompt.append("USER'S SPECIFIC REQUEST: \"").append(userPrompt).append("\"\n\n");
        prompt.append("CRITICAL: Your entire response must focus on answering this specific request. If they ask for comedy, ONLY recommend comedies. If they ask for action, ONLY recommend action movies.\n\n");
        
        if (!favoriteMovies.isEmpty()) {
            prompt.append("User's Favorite Movies (for personalization):\n");
            for (Movie movie : favoriteMovies) {
                prompt.append("- ").append(movie.getTitle());
                if (movie.getReleaseDate() != null) {
                    prompt.append(" (").append(movie.getReleaseDate().getYear()).append(")");
                }
                prompt.append("\n");
            }
            prompt.append("\n");
        }
        
        prompt.append("AVAILABLE MOVIES IN OUR DATABASE:\n");
        for (Movie movie : allMovies) {
            // Get genres for this movie
            List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(movie.getId());
            String genres = movieGenres.stream()
                .map(mg -> mg.getGenre().getName())
                .collect(Collectors.joining(", "));
            
            prompt.append("- ").append(movie.getTitle());
            if (movie.getReleaseDate() != null) {
                prompt.append(" (").append(movie.getReleaseDate().getYear()).append(")");
            }
            if (!genres.isEmpty()) {
                prompt.append(" [Genres: ").append(genres).append("]");
            }
            if (movie.getRating() != null) {
                prompt.append(" [Rating: ").append(movie.getRating()).append("/10]");
            }
            if (movie.getDescription() != null && !movie.getDescription().isEmpty()) {
                String shortDesc = movie.getDescription().length() > 100 ? 
                    movie.getDescription().substring(0, 100) + "..." : movie.getDescription();
                prompt.append(" - ").append(shortDesc);
            }
            prompt.append("\n");
        }
        prompt.append("\n");
        
        prompt.append("CRITICAL INSTRUCTIONS - FOLLOW EXACTLY:\n");
        prompt.append("1. READ THE USER'S REQUEST AGAIN: \"").append(userPrompt).append("\"\n");
        prompt.append("2. IDENTIFY THE GENRE/TYPE they want (comedy, action, horror, romance, etc.)\n");
        prompt.append("3. ONLY recommend movies that have that genre in their [Genres: ...] field\n");
        prompt.append("4. If they ask for 'comedy' → ONLY movies with Comedy genre\n");
        prompt.append("5. If they ask for 'action' → ONLY movies with Action genre\n");
        prompt.append("6. If they ask for 'horror/scary' → ONLY movies with Horror genre\n");
        prompt.append("7. If they ask for 'romantic' → ONLY movies with Romance genre\n");
        prompt.append("8. Use EXACT movie titles from the database list above\n");
        prompt.append("9. Select ").append(maxRecommendations).append(" movies that TRULY match their genre request\n");
        prompt.append("10. Explain WHY each movie matches their specific request\n\n");
        
        prompt.append("REMEMBER: The user asked for \"").append(userPrompt).append("\" - make sure every recommendation directly answers this!\n\n");
        
        prompt.append("Provide your recommendations now:");
        
        return prompt.toString();
    }
    
    private List<MovieDto> extractMoviesFromResponse(String aiResponse, List<Movie> allMovies, int maxRecommendations) {
        List<MovieDto> recommendedMovies = new ArrayList<>();
        
        for (Movie movie : allMovies) {
            if (aiResponse.toLowerCase().contains(movie.getTitle().toLowerCase()) && 
                recommendedMovies.size() < maxRecommendations) {
                
                try {
                    List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(movie.getId());
                    MovieDto movieDto = MovieMapper.toDtoWithGenres(movie, movieGenres);
                    recommendedMovies.add(movieDto);
                } catch (Exception e) {
                    log.error("Error extracting movie from response for title: {}", movie.getTitle(), e);
                }
            }
        }
        
        return recommendedMovies;
    }

    
    private List<Movie> getFavoriteMovies(Long userId) {
        List<FavoriteList> favoriteListItems = favoriteListRepository.findByUserId(userId);
        return favoriteListItems.stream()
                .map(FavoriteList::getMovie)
                .collect(Collectors.toList());
    }
}