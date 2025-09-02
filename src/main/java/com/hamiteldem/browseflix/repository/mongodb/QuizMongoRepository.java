package com.hamiteldem.browseflix.repository.mongodb;

import com.hamiteldem.browseflix.document.QuizDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizMongoRepository extends MongoRepository<QuizDocument, String> {

    @Query("{ 'userId': ?0 }")
    List<QuizDocument> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("{ 'userId': ?0 }")
    Page<QuizDocument> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @Query("{ 'difficulty': ?0 }")
    List<QuizDocument> findByDifficultyOrderByCreatedAtDesc(String difficulty);

    @Query("{ 'questions.movieId': { $in: ?0 } }")
    List<QuizDocument> findQuizzesContainingMovies(List<Long> movieIds);

    // Efficient count using MongoDB
    @Query(value = "{ 'userId': ?0 }", count = true)
    Long countByUserId(Long userId);

    // Find popular quizzes (high attempt count)
    @Query("{ 'totalAttempts': { $gte: ?0 } }")
    List<QuizDocument> findPopularQuizzes(Long minAttempts, Pageable pageable);
}