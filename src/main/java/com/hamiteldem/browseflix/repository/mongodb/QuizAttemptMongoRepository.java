package com.hamiteldem.browseflix.repository.mongodb;

import com.hamiteldem.browseflix.document.QuizAttemptDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptMongoRepository extends MongoRepository<QuizAttemptDocument, String> {

    @Query("{ 'userId': ?0 }")
    List<QuizAttemptDocument> findByUserIdOrderByStartTimeDesc(Long userId);

    @Query("{ 'userId': ?0 }")
    Page<QuizAttemptDocument> findByUserIdOrderByStartTimeDesc(Long userId, Pageable pageable);

    @Query("{ 'quizId': ?0, 'completed': true }")
    List<QuizAttemptDocument> findByQuizIdAndCompletedTrueOrderByPercentageDescTimeSpentSecondsAsc(String quizId);

    @Query("{ 'userId': ?0, 'quizId': ?1, 'completed': false }")
    Optional<QuizAttemptDocument> findByUserIdAndQuizIdAndCompletedFalse(Long userId, String quizId);

    // MongoDB Aggregation for user statistics - much faster than SQL
    @Aggregation(pipeline = {
        "{ $match: { 'userId': ?0, 'completed': true } }",
        "{ $group: { '_id': '$userId', 'avgScore': { $avg: '$percentage' }, 'totalAttempts': { $sum: 1 }, 'bestScore': { $max: '$percentage' } } }"
    })
    Optional<UserStats> getUserStatistics(Long userId);

    // MongoDB Aggregation for leaderboard - single query, very fast
    @Aggregation(pipeline = {
        "{ $match: { 'quizId': ?0, 'completed': true } }",
        "{ $sort: { 'percentage': -1, 'timeSpentSeconds': 1 } }",
        "{ $limit: ?1 }"
    })
    List<QuizAttemptDocument> getLeaderboard(String quizId, int limit);

    // Global leaderboard across all quizzes
    @Aggregation(pipeline = {
        "{ $match: { 'completed': true } }",
        "{ $group: { '_id': '$userId', 'avgScore': { $avg: '$percentage' }, 'totalQuizzes': { $sum: 1 }, 'bestScore': { $max: '$percentage' } } }",
        "{ $sort: { 'avgScore': -1 } }",
        "{ $limit: ?0 }"
    })
    List<GlobalUserStats> getGlobalLeaderboard(int limit);

    // Quiz performance analytics
    @Aggregation(pipeline = {
        "{ $match: { 'quizId': ?0, 'completed': true } }",
        "{ $group: { '_id': '$quizId', 'totalAttempts': { $sum: 1 }, 'avgScore': { $avg: '$percentage' }, 'avgTime': { $avg: '$timeSpentSeconds' } } }"
    })
    Optional<QuizStats> getQuizStatistics(String quizId);

    // Interfaces for aggregation results
    interface UserStats {
        Double getAvgScore();
        Long getTotalAttempts();
        Double getBestScore();
    }

    interface GlobalUserStats {
        Long getUserId();
        Double getAvgScore();
        Long getTotalQuizzes();
        Double getBestScore();
    }

    interface QuizStats {
        Long getTotalAttempts();
        Double getAvgScore();
        Double getAvgTime();
    }
}