package com.hamiteldem.browseflix.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class QuizQuestionDto {
    private Long id;
    private String question;
    private List<String> options;
    private String correctAnswer;
    private String explanation;
    private String questionType; // MULTIPLE_CHOICE, TRUE_FALSE, FILL_IN_BLANK
    private MovieDto movie;
}