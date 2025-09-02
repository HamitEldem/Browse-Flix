package com.hamiteldem.browseflix.document;

import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@Document(collection = "quiz_attempts")
public class QuizAttemptDocument {
    
    @Id
    private String id;
    
    @Indexed
    @Field("quiz_id")
    private String quizId;
    
    @Indexed
    @Field("user_id")
    private Long userId;
    
    @Field("user_answers")
    private Map<String, String> userAnswers; // questionId -> answer
    
    private Integer score;
    
    @Field("max_score")
    private Integer maxScore;
    
    private Double percentage;
    
    @Indexed
    @Field("start_time")
    private LocalDateTime startTime;
    
    @Field("end_time")
    private LocalDateTime endTime;
    
    @Field("time_spent_seconds")
    private Integer timeSpentSeconds;
    
    @Indexed
    @Builder.Default
    private Boolean completed = false;
    
    // Denormalized quiz data for fast retrieval
    @Field("quiz_title")
    private String quizTitle;
    
    @Field("quiz_difficulty")
    private String quizDifficulty;
    
    // Question details for results without additional queries
    @Field("question_results")
    private List<QuestionResult> questionResults;
    
    @Data
    @Builder
    public static class QuestionResult {
        @Field("question_id")
        private String questionId;
        
        private String question;
        
        @Field("user_answer")
        private String userAnswer;
        
        @Field("correct_answer")
        private String correctAnswer;
        
        @Field("is_correct")
        private Boolean isCorrect;
        
        private String explanation;
        
        @Field("movie_title")
        private String movieTitle;
        
        private List<String> options;
    }
}