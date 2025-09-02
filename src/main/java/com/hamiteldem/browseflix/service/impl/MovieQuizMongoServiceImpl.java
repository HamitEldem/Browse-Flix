package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.document.QuizAttemptDocument;
import com.hamiteldem.browseflix.document.QuizDocument;
import com.hamiteldem.browseflix.dto.*;
import com.hamiteldem.browseflix.entity.*;
import com.hamiteldem.browseflix.repository.*;
import com.hamiteldem.browseflix.repository.mongodb.QuizAttemptMongoRepository;
import com.hamiteldem.browseflix.repository.mongodb.QuizMongoRepository;
import com.hamiteldem.browseflix.service.MovieQuizService;
import com.hamiteldem.browseflix.service.strategy.AIRecommendationStrategy;
import com.hamiteldem.browseflix.service.strategy.AIRecommendationStrategyContext;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MovieQuizMongoServiceImpl implements MovieQuizService {

    private final QuizMongoRepository quizMongoRepository;
    private final QuizAttemptMongoRepository attemptMongoRepository;
    private final FavoriteListRepository favoriteListRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final MovieGenreRepository movieGenreRepository;
    private final AIRecommendationStrategyContext strategyContext;
    private final ObjectMapper objectMapper;
    
    // Store mapping between hashed Long IDs and MongoDB ObjectId strings
    private final Map<Long, String> idMapping = new HashMap<>();

    @Override
    public MovieQuizDto generateQuizFromFavorites(QuizGenerationRequest request) {
        try {
            log.info("Generating quiz for user: {} with {} questions", request.getUserId(), request.getNumberOfQuestions());

            // Get user's favorite movies
            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            List<Movie> favoriteMovies = getFavoriteMovies(request.getUserId(), request.getSpecificMovieIds());
            
            if (favoriteMovies.isEmpty()) {
                throw new RuntimeException("User has no favorite movies to generate quiz from");
            }

            // Build AI prompt for quiz generation
            String quizPrompt = buildQuizGenerationPrompt(favoriteMovies, request);
            
            // Get AI strategy and generate quiz
            AIRecommendationStrategy strategy = strategyContext.getStrategy();
            log.info("Using AI provider: {} for quiz generation", strategy.getProviderName());
            
            String aiResponse = strategy.generateAIResponse(quizPrompt);
            
            // Parse AI response into quiz questions
            List<QuizDocument.QuizQuestionDocument> questions = parseQuizQuestionsFromAI(aiResponse, favoriteMovies);
            
            // Create and save quiz document - single MongoDB operation!
            QuizDocument quiz = QuizDocument.builder()
                    .title(generateQuizTitle(favoriteMovies))
                    .description("AI-generated quiz based on your favorite movies")
                    .userId(user.getId())
                    .difficulty(request.getDifficulty())
                    .timeLimit(calculateTimeLimit(request.getNumberOfQuestions()))
                    .maxScore(questions.size())
                    .createdAt(LocalDateTime.now())
                    .questions(questions)
                    .totalAttempts(0L)
                    .averageScore(0.0)
                    .build();
            
            quiz = quizMongoRepository.save(quiz);
            
            log.info("Generated quiz with {} questions for user {}", questions.size(), request.getUserId());
            
            return convertToDto(quiz);
            
        } catch (Exception e) {
            log.error("Error generating quiz", e);
            throw new RuntimeException("Failed to generate quiz: " + e.getMessage());
        }
    }

    private String buildQuizGenerationPrompt(List<Movie> favoriteMovies, QuizGenerationRequest request) {
        StringBuilder prompt = new StringBuilder();
        
        prompt.append("You are an expert movie quiz generator. Create a JSON quiz with ").append(request.getNumberOfQuestions())
                .append(" questions based on the following favorite movies.\n\n");
        
        prompt.append("MOVIES TO CREATE QUIZ ABOUT:\n");
        for (Movie movie : favoriteMovies) {
            List<MovieGenre> movieGenres = movieGenreRepository.findByMovieId(movie.getId());
            String genres = movieGenres.stream()
                    .map(mg -> mg.getGenre().getName())
                    .collect(Collectors.joining(", "));
            
            prompt.append("- ").append(movie.getTitle());
            if (movie.getReleaseDate() != null) {
                prompt.append(" (").append(movie.getReleaseDate().getYear()).append(")");
            }
            if (!genres.isEmpty()) {
                prompt.append(" [").append(genres).append("]");
            }
            if (movie.getDescription() != null) {
                prompt.append(" - ").append(movie.getDescription().length() > 200 ? 
                    movie.getDescription().substring(0, 200) + "..." : movie.getDescription());
            }
            prompt.append("\n");
        }
        
        prompt.append("\nReturn ONLY a JSON object with this exact structure:\n");
        prompt.append("{\n");
        prompt.append("  \"questions\": [\n");
        prompt.append("    {\n");
        prompt.append("      \"question\": \"What is the main character's name in The Matrix?\",\n");
        prompt.append("      \"options\": [\"Neo\", \"John\", \"Smith\", \"Morpheus\"],\n");
        prompt.append("      \"correctAnswer\": \"Neo\",\n");
        prompt.append("      \"explanation\": \"Neo is the protagonist played by Keanu Reeves\",\n");
        prompt.append("      \"questionType\": \"MULTIPLE_CHOICE\",\n");
        prompt.append("      \"movieTitle\": \"The Matrix\"\n");
        prompt.append("    }\n");
        prompt.append("  ]\n");
        prompt.append("}\n");
        
        return prompt.toString();
    }

    private List<QuizDocument.QuizQuestionDocument> parseQuizQuestionsFromAI(String aiResponse, List<Movie> movies) {
        List<QuizDocument.QuizQuestionDocument> questions = new ArrayList<>();
        Map<String, Movie> movieMap = movies.stream()
                .collect(Collectors.toMap(Movie::getTitle, movie -> movie, (existing, replacement) -> existing));
        
        try {
            String jsonString = extractJsonFromResponse(aiResponse);
            JsonNode rootNode = objectMapper.readTree(jsonString);
            JsonNode questionsNode = rootNode.get("questions");
            
            if (questionsNode != null && questionsNode.isArray()) {
                int order = 1;
                for (JsonNode questionNode : questionsNode) {
                    List<String> options = new ArrayList<>();
                    JsonNode optionsNode = questionNode.get("options");
                    if (optionsNode != null && optionsNode.isArray()) {
                        for (JsonNode option : optionsNode) {
                            options.add(option.asText());
                        }
                    }
                    
                    String movieTitle = questionNode.has("movieTitle") ? questionNode.get("movieTitle").asText() : "";
                    Movie associatedMovie = movieMap.get(movieTitle);
                    
                    QuizDocument.QuizQuestionDocument question = QuizDocument.QuizQuestionDocument.builder()
                            .id(UUID.randomUUID().toString())
                            .question(questionNode.get("question").asText())
                            .options(options)
                            .correctAnswer(questionNode.get("correctAnswer").asText())
                            .explanation(questionNode.has("explanation") ? questionNode.get("explanation").asText() : "")
                            .questionType(questionNode.has("questionType") ? questionNode.get("questionType").asText() : "MULTIPLE_CHOICE")
                            .questionOrder(order++)
                            .movieId(associatedMovie != null ? associatedMovie.getId() : null)
                            .movieTitle(movieTitle)
                            .build();
                    
                    questions.add(question);
                }
            }
            
        } catch (JsonProcessingException e) {
            log.error("Error parsing quiz JSON from AI response", e);
            throw new RuntimeException("Failed to parse quiz questions from AI response");
        }
        
        return questions;
    }

    @Override
    public MovieQuizDto getQuizById(Long quizId) {
        // Use the stored mapping to get the original MongoDB ObjectId
        String mongoId = idMapping.get(quizId);
        if (mongoId == null) {
            // Fallback: try to find quiz and populate mapping
            log.warn("Quiz ID {} not found in mapping, attempting fallback search", quizId);
            throw new RuntimeException("Quiz not found");
        }
        
        QuizDocument quiz = quizMongoRepository.findById(mongoId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        return convertToDto(quiz);
    }

    @Override
    public List<MovieQuizDto> getUserQuizzes(Long userId) {
        // Single MongoDB query - much faster than SQL joins
        List<QuizDocument> quizzes = quizMongoRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return quizzes.stream().map(this::convertToDto).collect(Collectors.toList());
    }

    @Override
    public QuizAttemptDto startQuizAttempt(Long quizId, Long userId) {
        // Use the stored mapping to get the original MongoDB ObjectId
        String mongoQuizId = idMapping.get(quizId);
        if (mongoQuizId == null) {
            log.error("Quiz ID {} not found in mapping. Available mappings: {}", quizId, idMapping.keySet());
            throw new RuntimeException("Quiz not found");
        }
        
        // Check for existing incomplete attempt
        Optional<QuizAttemptDocument> existingAttempt = attemptMongoRepository.findByUserIdAndQuizIdAndCompletedFalse(userId, mongoQuizId);
        if (existingAttempt.isPresent()) {
            return convertToDto(existingAttempt.get());
        }

        // Get quiz for metadata
        QuizDocument quiz = quizMongoRepository.findById(mongoQuizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        // Create new attempt - single document insert
        QuizAttemptDocument attempt = QuizAttemptDocument.builder()
                .id(UUID.randomUUID().toString())
                .quizId(mongoQuizId)
                .userId(userId)
                .userAnswers(new HashMap<>())
                .startTime(LocalDateTime.now())
                .completed(false)
                .quizTitle(quiz.getTitle())
                .quizDifficulty(quiz.getDifficulty())
                .build();

        attempt = attemptMongoRepository.save(attempt);
        return convertToDto(attempt);
    }

    @Override
    public QuizAttemptDto submitQuizAttempt(Long attemptId, QuizAttemptDto attemptDto) {
        // Use the stored mapping to get the original MongoDB ObjectId for the attempt
        String mongoAttemptId = idMapping.get(attemptId);
        if (mongoAttemptId == null) {
            log.error("Attempt ID {} not found in mapping. Available mappings: {}", attemptId, idMapping.keySet());
            throw new RuntimeException("Quiz attempt not found");
        }
        
        QuizAttemptDocument attempt = attemptMongoRepository.findById(mongoAttemptId)
                .orElseThrow(() -> new RuntimeException("Quiz attempt not found"));

        // Get quiz for scoring
        QuizDocument quiz = quizMongoRepository.findById(attempt.getQuizId())
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        // Calculate score and build question results
        int score = 0;
        List<QuizAttemptDocument.QuestionResult> questionResults = new ArrayList<>();
        
        // Convert user answers for easier lookup
        Map<String, String> userAnswersMap = convertUserAnswersToMongo(attemptDto.getUserAnswers());
        
        for (QuizDocument.QuizQuestionDocument question : quiz.getQuestions()) {
            String userAnswer = userAnswersMap.get(question.getId());
            boolean isCorrect = Objects.equals(userAnswer, question.getCorrectAnswer());
            
            if (isCorrect) score++;
            
            questionResults.add(QuizAttemptDocument.QuestionResult.builder()
                    .questionId(question.getId())
                    .question(question.getQuestion())
                    .userAnswer(userAnswer)
                    .correctAnswer(question.getCorrectAnswer())
                    .isCorrect(isCorrect)
                    .explanation(question.getExplanation())
                    .movieTitle(question.getMovieTitle())
                    .options(question.getOptions())
                    .build());
        }

        // Convert and update attempt with results
        attempt.setUserAnswers(convertUserAnswersToMongo(attemptDto.getUserAnswers()));
        attempt.setEndTime(LocalDateTime.now());
        attempt.setCompleted(true);
        attempt.setScore(score);
        attempt.setMaxScore(quiz.getQuestions().size());
        attempt.setPercentage(quiz.getQuestions().size() > 0 ? (double) score / quiz.getQuestions().size() * 100 : 0.0);
        attempt.setQuestionResults(questionResults);
        
        if (attempt.getStartTime() != null && attempt.getEndTime() != null) {
            long seconds = java.time.Duration.between(attempt.getStartTime(), attempt.getEndTime()).getSeconds();
            attempt.setTimeSpentSeconds((int) seconds);
        }

        // Update quiz statistics atomically
        updateQuizStatistics(quiz.getId());

        attempt = attemptMongoRepository.save(attempt);
        return convertToDto(attempt);
    }

    private void updateQuizStatistics(String quizId) {
        // Use MongoDB aggregation to update quiz stats efficiently
        var stats = attemptMongoRepository.getQuizStatistics(quizId);
        if (stats.isPresent()) {
            QuizDocument quiz = quizMongoRepository.findById(quizId).orElse(null);
            if (quiz != null) {
                quiz.setTotalAttempts(stats.get().getTotalAttempts());
                quiz.setAverageScore(stats.get().getAvgScore());
                quizMongoRepository.save(quiz);
            }
        }
    }

    @Override
    public List<QuizAttemptDto> getUserAttempts(Long userId) {
        // Single query to get all user attempts with denormalized data
        List<QuizAttemptDocument> attempts = attemptMongoRepository.findByUserIdOrderByStartTimeDesc(userId);
        return attempts.stream().map(this::convertToDto).collect(Collectors.toList());
    }

    @Override
    public List<QuizAttemptDto> getQuizLeaderboard(Long quizId, int limit) {
        // Use the stored mapping to get the original MongoDB ObjectId
        String mongoQuizId = idMapping.get(quizId);
        if (mongoQuizId == null) {
            log.warn("Quiz ID {} not found in mapping for leaderboard", quizId);
            return new ArrayList<>();
        }
        
        // MongoDB aggregation - much faster than SQL
        List<QuizAttemptDocument> attempts = attemptMongoRepository.getLeaderboard(mongoQuizId, limit);
        return attempts.stream().map(this::convertToDto).collect(Collectors.toList());
    }

    @Override
    public void deleteQuiz(Long quizId) {
        // Use the stored mapping to get the original MongoDB ObjectId
        String mongoQuizId = idMapping.get(quizId);
        if (mongoQuizId != null) {
            quizMongoRepository.deleteById(mongoQuizId);
            // Remove from mapping
            idMapping.remove(quizId);
        }
        // TODO: Also delete related attempts or handle cascading
    }

    // Helper methods
    private String extractJsonFromResponse(String response) {
        int startIndex = response.indexOf('{');
        int endIndex = response.lastIndexOf('}');
        
        if (startIndex != -1 && endIndex != -1 && endIndex > startIndex) {
            return response.substring(startIndex, endIndex + 1);
        }
        
        return response;
    }

    private List<Movie> getFavoriteMovies(Long userId, List<Long> specificMovieIds) {
        if (specificMovieIds != null && !specificMovieIds.isEmpty()) {
            return movieRepository.findAllById(specificMovieIds);
        }
        
        // TODO: Use optimized query later
        List<FavoriteList> favoriteListItems = favoriteListRepository.findByUserId(userId);
        return favoriteListItems.stream()
                .map(FavoriteList::getMovie)
                .collect(Collectors.toList());
    }

    private String generateQuizTitle(List<Movie> movies) {
        if (movies.size() == 1) {
            return movies.get(0).getTitle() + " Quiz";
        }
        return "Your Favorite Movies Quiz (" + movies.size() + " movies)";
    }

    private Integer calculateTimeLimit(int numberOfQuestions) {
        return (int) Math.ceil(numberOfQuestions * 1.5);
    }

    // DTO Conversion methods
    private MovieQuizDto convertToDto(QuizDocument quiz) {
        Long hashedId = (long) quiz.getId().hashCode();
        // Store the mapping for future lookups
        idMapping.put(hashedId, quiz.getId());
        
        return MovieQuizDto.builder()
                .id(hashedId) // Convert MongoDB ObjectId string to Long
                .title(quiz.getTitle())
                .description(quiz.getDescription())
                .questions(quiz.getQuestions() != null ? 
                          quiz.getQuestions().stream().map(this::convertToDto).collect(Collectors.toList()) : null)
                .timeLimit(quiz.getTimeLimit())
                .maxScore(quiz.getMaxScore())
                .difficulty(quiz.getDifficulty())
                .createdAt(quiz.getCreatedAt())
                .build();
    }

    private QuizQuestionDto convertToDto(QuizDocument.QuizQuestionDocument question) {
        return QuizQuestionDto.builder()
                .id((long) question.getId().hashCode()) // Convert String ID to Long
                .question(question.getQuestion())
                .options(question.getOptions())
                .correctAnswer(question.getCorrectAnswer())
                .explanation(question.getExplanation())
                .questionType(question.getQuestionType())
                .build();
    }

    private QuizAttemptDto convertToDto(QuizAttemptDocument attempt) {
        // Store mapping for attempt ID as well
        Long hashedAttemptId = (long) attempt.getId().hashCode();
        idMapping.put(hashedAttemptId, attempt.getId());
        
        // Fetch the associated quiz if needed
        MovieQuizDto quizDto = null;
        if (attempt.getQuizId() != null) {
            Optional<QuizDocument> quizOpt = quizMongoRepository.findById(attempt.getQuizId());
            if (quizOpt.isPresent()) {
                quizDto = convertToDto(quizOpt.get());
            }
        }
        
        return QuizAttemptDto.builder()
                .id(hashedAttemptId) // Convert String ID to Long
                .quiz(quizDto)
                .userAnswers(convertUserAnswersToDto(attempt.getUserAnswers()))
                .score(attempt.getScore())
                .maxScore(attempt.getMaxScore())
                .percentage(attempt.getPercentage())
                .startTime(attempt.getStartTime())
                .endTime(attempt.getEndTime())
                .timeSpentSeconds(attempt.getTimeSpentSeconds())
                .completed(attempt.getCompleted())
                .build();
    }
    
    // Conversion utility methods
    private Map<String, String> convertUserAnswersToMongo(Map<Long, String> dtoAnswers) {
        if (dtoAnswers == null) return new HashMap<>();
        
        Map<String, String> mongoAnswers = new HashMap<>();
        dtoAnswers.forEach((questionId, answer) -> 
            mongoAnswers.put(questionId.toString(), answer));
        return mongoAnswers;
    }
    
    private Map<Long, String> convertUserAnswersToDto(Map<String, String> mongoAnswers) {
        if (mongoAnswers == null) return new HashMap<>();
        
        Map<Long, String> dtoAnswers = new HashMap<>();
        mongoAnswers.forEach((questionId, answer) -> {
            try {
                dtoAnswers.put(Long.parseLong(questionId), answer);
            } catch (NumberFormatException e) {
                // Handle string IDs by using hashCode
                dtoAnswers.put((long) questionId.hashCode(), answer);
            }
        });
        return dtoAnswers;
    }
}