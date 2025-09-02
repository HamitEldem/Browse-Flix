package com.hamiteldem.browseflix.service;

import com.hamiteldem.browseflix.dto.*;

import java.util.List;

public interface MovieQuizService {
    
    MovieQuizDto generateQuizFromFavorites(QuizGenerationRequest request);
    
    MovieQuizDto getQuizById(Long quizId);
    
    List<MovieQuizDto> getUserQuizzes(Long userId);
    
    QuizAttemptDto startQuizAttempt(Long quizId, Long userId);
    
    QuizAttemptDto submitQuizAttempt(Long attemptId, QuizAttemptDto attemptDto);
    
    List<QuizAttemptDto> getUserAttempts(Long userId);
    
    List<QuizAttemptDto> getQuizLeaderboard(Long quizId, int limit);
    
    void deleteQuiz(Long quizId);
}