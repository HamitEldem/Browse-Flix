package com.hamiteldem.browseflix.dto;

import lombok.Data;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovieRecommendationRequest {
    
    @NotBlank(message = "Prompt cannot be blank")
    private String prompt;
    
    @NotNull(message = "User ID cannot be null")
    private Long userId;
    
    @Builder.Default
    private Integer maxRecommendations = 5;
}