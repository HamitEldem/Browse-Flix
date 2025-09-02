package com.hamiteldem.browseflix.document;

import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@Document(collection = "movie_quizzes")
public class QuizDocument {
    
    @Id
    private String id;
    
    private String title;
    private String description;
    
    @Field("user_id")
    private Long userId;
    
    @Field("time_limit")
    private Integer timeLimit;
    
    @Field("max_score")
    private Integer maxScore;
    
    private String difficulty; // EASY, MEDIUM, HARD
    
    @Field("created_at")
    private LocalDateTime createdAt;
    
    private List<QuizQuestionDocument> questions;
    
    // Metadata for analytics
    @Field("total_attempts")
    @Builder.Default
    private Long totalAttempts = 0L;
    
    @Field("average_score")
    @Builder.Default
    private Double averageScore = 0.0;
    
    @Data
    @Builder
    public static class QuizQuestionDocument {
        private String id;
        private String question;
        private List<String> options;
        
        @Field("correct_answer")
        private String correctAnswer;
        
        private String explanation;
        
        @Field("question_type")
        private String questionType;
        
        @Field("movie_id")
        private Long movieId;
        
        @Field("movie_title")
        private String movieTitle;
        
        @Field("question_order")
        private Integer questionOrder;
    }
}