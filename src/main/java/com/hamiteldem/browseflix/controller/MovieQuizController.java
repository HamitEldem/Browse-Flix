package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.*;
import com.hamiteldem.browseflix.service.MovieQuizService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "Movie Quizzes", description = "AI-powered movie quiz generation and management")
@Slf4j
@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MovieQuizController {

    private final MovieQuizService quizService;

    @Operation(
        summary = "Generate AI quiz",
        description = "Generate an AI-powered quiz based on user's favorite movies",
        security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Quiz generated successfully",
                    content = @Content(schema = @Schema(implementation = MovieQuizDto.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content)
    })
    @PostMapping("/generate")
    public ResponseEntity<MovieQuizDto> generateQuiz(
            @Parameter(description = "Quiz generation parameters", required = true)
            @Valid @RequestBody QuizGenerationRequest request) {
        try {
            log.info("Generating quiz for user: {} with {} questions", 
                    request.getUserId(), request.getNumberOfQuestions());
            
            MovieQuizDto quiz = quizService.generateQuizFromFavorites(request);
            
            log.info("Successfully generated quiz with ID: {} for user: {}", 
                    quiz.getId(), request.getUserId());
            
            return ResponseEntity.ok(quiz);
        } catch (Exception e) {
            log.error("Error generating quiz for user: {}", request.getUserId(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{quizId}")
    public ResponseEntity<MovieQuizDto> getQuiz(@PathVariable Long quizId) {
        try {
            MovieQuizDto quiz = quizService.getQuizById(quizId);
            return ResponseEntity.ok(quiz);
        } catch (Exception e) {
            log.error("Error getting quiz: {}", quizId, e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<MovieQuizDto>> getUserQuizzes(@PathVariable Long userId) {
        try {
            List<MovieQuizDto> quizzes = quizService.getUserQuizzes(userId);
            return ResponseEntity.ok(quizzes);
        } catch (Exception e) {
            log.error("Error getting quizzes for user: {}", userId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Operation(
        summary = "Start quiz attempt",
        description = "Start a new quiz attempt for a user",
        security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Quiz attempt started successfully",
                    content = @Content(schema = @Schema(implementation = QuizAttemptDto.class))),
        @ApiResponse(responseCode = "404", description = "Quiz not found",
                    content = @Content),
        @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content)
    })
    @PostMapping("/{quizId}/attempts")
    public ResponseEntity<QuizAttemptDto> startQuizAttempt(
            @Parameter(description = "Quiz ID", required = true) @PathVariable Long quizId,
            @Parameter(description = "User ID", required = true) @RequestParam Long userId) {
        try {
            log.info("Starting quiz attempt for quiz: {} by user: {}", quizId, userId);
            
            QuizAttemptDto attempt = quizService.startQuizAttempt(quizId, userId);
            
            log.info("Started quiz attempt with ID: {} for user: {}", attempt.getId(), userId);
            
            return ResponseEntity.ok(attempt);
        } catch (Exception e) {
            log.error("Error starting quiz attempt for quiz: {} by user: {}", quizId, userId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Operation(
        summary = "Submit quiz attempt",
        description = "Submit a completed quiz attempt with user answers",
        security = @SecurityRequirement(name = "Bearer Authentication")
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Quiz attempt submitted successfully",
                    content = @Content(schema = @Schema(implementation = QuizAttemptDto.class))),
        @ApiResponse(responseCode = "404", description = "Quiz attempt not found",
                    content = @Content),
        @ApiResponse(responseCode = "500", description = "Internal server error",
                    content = @Content)
    })
    @PutMapping("/attempts/{attemptId}/submit")
    public ResponseEntity<QuizAttemptDto> submitQuizAttempt(
            @Parameter(description = "Quiz attempt ID", required = true) @PathVariable Long attemptId,
            @Parameter(description = "Quiz attempt data with user answers", required = true) @RequestBody QuizAttemptDto attemptDto) {
        try {
            log.info("Submitting quiz attempt: {}", attemptId);
            
            QuizAttemptDto completedAttempt = quizService.submitQuizAttempt(attemptId, attemptDto);
            
            log.info("Successfully submitted quiz attempt: {} with score: {}/{}",
                    attemptId, completedAttempt.getScore(), completedAttempt.getMaxScore());
            
            return ResponseEntity.ok(completedAttempt);
        } catch (Exception e) {
            log.error("Error submitting quiz attempt: {}", attemptId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/attempts/user/{userId}")
    public ResponseEntity<List<QuizAttemptDto>> getUserAttempts(@PathVariable Long userId) {
        try {
            List<QuizAttemptDto> attempts = quizService.getUserAttempts(userId);
            return ResponseEntity.ok(attempts);
        } catch (Exception e) {
            log.error("Error getting quiz attempts for user: {}", userId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{quizId}/leaderboard")
    public ResponseEntity<List<QuizAttemptDto>> getQuizLeaderboard(
            @PathVariable Long quizId,
            @RequestParam(defaultValue = "10") int limit) {
        try {
            List<QuizAttemptDto> leaderboard = quizService.getQuizLeaderboard(quizId, limit);
            return ResponseEntity.ok(leaderboard);
        } catch (Exception e) {
            log.error("Error getting leaderboard for quiz: {}", quizId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{quizId}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long quizId) {
        try {
            quizService.deleteQuiz(quizId);
            log.info("Successfully deleted quiz: {}", quizId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Error deleting quiz: {}", quizId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

}