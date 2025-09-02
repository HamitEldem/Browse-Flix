package com.hamiteldem.browseflix.dto;

import lombok.Builder;
import lombok.Data;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.List;

@Data
@Builder
public class QuizGenerationRequest {
    
    @NotNull
    private Long userId;
    
    @Min(5)
    @Max(50)
    @Builder.Default
    private Integer numberOfQuestions = 10;
    
    @Builder.Default
    private String difficulty = "MEDIUM"; // EASY, MEDIUM, HARD
    
    private List<String> questionTypes; // MULTIPLE_CHOICE, TRUE_FALSE, FILL_IN_BLANK
    
    private List<Long> specificMovieIds; // If empty, use all favorites
    
    private String focusArea; // PLOT, CHARACTERS, QUOTES, TRIVIA, PRODUCTION
}