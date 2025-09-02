package com.hamiteldem.browseflix.service;

import com.hamiteldem.browseflix.dto.MovieRecommendationRequest;
import com.hamiteldem.browseflix.dto.MovieRecommendationResponse;

public interface MovieRecommendationService {
    
    MovieRecommendationResponse getRecommendations(MovieRecommendationRequest request);
}