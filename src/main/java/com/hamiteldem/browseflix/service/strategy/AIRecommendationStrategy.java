package com.hamiteldem.browseflix.service.strategy;

public interface AIRecommendationStrategy {
    
    String getProviderName();
    
    boolean isAvailable();
    
    String generateAIResponse(String prompt);
}