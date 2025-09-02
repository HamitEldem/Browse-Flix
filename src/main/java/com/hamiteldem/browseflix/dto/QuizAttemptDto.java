package com.hamiteldem.browseflix.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
public class QuizAttemptDto {
    private Long id;
    private MovieQuizDto quiz;
    private UserDto user;
    private Map<Long, String> userAnswers; // questionId -> answer
    private Integer score;
    private Integer maxScore;
    private Double percentage;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer timeSpentSeconds;
    private boolean completed;
}