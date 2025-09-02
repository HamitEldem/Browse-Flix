package com.hamiteldem.browseflix.dto;

import lombok.Data;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovieRecommendationResponse {
    
    private String recommendationText;
    private List<MovieDto> recommendedMovies;
    private String prompt;
    private Long userId;
}