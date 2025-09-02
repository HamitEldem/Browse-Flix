package com.hamiteldem.browseflix.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class MovieQuizDto {
    private Long id;
    private String title;
    private String description;
    private List<QuizQuestionDto> questions;
    private Integer timeLimit; // in minutes
    private Integer maxScore;
    private String difficulty; // EASY, MEDIUM, HARD
    private LocalDateTime createdAt;
    private UserDto createdBy;
}