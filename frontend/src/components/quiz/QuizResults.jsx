import React, { useState, useEffect } from 'react';
import { Trophy, Clock, Target, BookOpen, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

const QuizResults = ({ quizAttempt, onClose }) => {
  const [expandedQuestions, setExpandedQuestions] = useState(new Set());

  const toggleQuestionExpansion = (questionId) => {
    setExpandedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 90) return 'text-green-400';
    if (percentage >= 70) return 'text-yellow-400';
    if (percentage >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  };

  const formatTime = (seconds) => {
    if (!seconds && seconds !== 0) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (!quizAttempt || !quizAttempt.quiz) {
    return null;
  }

  const { quiz, score, maxScore, percentage, timeSpentSeconds, userAnswers } = quizAttempt;

  return (
    <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Quiz Results</h2>
          <p className="text-netflix-lightGray">{quiz.title}</p>
        </div>
        <button
          onClick={onClose}
          className="text-netflix-lightGray hover:text-white transition-colors"
        >
          ×
        </button>
      </div>

      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-netflix-black rounded-lg p-6 text-center">
          <Trophy className="h-8 w-8 text-netflix-red mx-auto mb-3" />
          <div className="text-2xl font-bold text-white mb-1">
            {score}/{maxScore}
          </div>
          <div className="text-netflix-lightGray">Score</div>
        </div>

        <div className="bg-netflix-black rounded-lg p-6 text-center">
          <Target className={`h-8 w-8 mx-auto mb-3 ${getScoreColor(percentage)}`} />
          <div className={`text-2xl font-bold mb-1 ${getScoreColor(percentage)}`}>
            {percentage?.toFixed(1)}%
          </div>
          <div className="text-netflix-lightGray">Accuracy</div>
        </div>

        <div className="bg-netflix-black rounded-lg p-6 text-center">
          <Clock className="h-8 w-8 text-blue-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white mb-1">
            {formatTime(timeSpentSeconds)}
          </div>
          <div className="text-netflix-lightGray">Time</div>
        </div>

        <div className="bg-netflix-black rounded-lg p-6 text-center">
          <BookOpen className="h-8 w-8 text-purple-400 mx-auto mb-3" />
          <div className={`text-2xl font-bold mb-1 ${getScoreColor(percentage)}`}>
            {getScoreGrade(percentage)}
          </div>
          <div className="text-netflix-lightGray">Grade</div>
        </div>
      </div>

      {/* Performance Message */}
      <div className={`p-4 rounded-lg mb-6 ${
        percentage >= 90 ? 'bg-green-900 bg-opacity-20 border border-green-600' :
        percentage >= 70 ? 'bg-yellow-900 bg-opacity-20 border border-yellow-600' :
        percentage >= 50 ? 'bg-orange-900 bg-opacity-20 border border-orange-600' :
        'bg-red-900 bg-opacity-20 border border-red-600'
      }`}>
        <p className={`font-medium ${getScoreColor(percentage)}`}>
          {percentage >= 90 ? '🎉 Excellent! You\'re a true movie expert!' :
           percentage >= 70 ? '👍 Great job! You know your movies well!' :
           percentage >= 50 ? '👌 Not bad! Room for improvement though.' :
           '🤔 Keep watching and try again!'}
        </p>
      </div>

      {/* Question Review */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-white mb-4">Question Review</h3>
        <div className="space-y-4">
          {quiz.questions?.map((question, index) => {
            const userAnswer = userAnswers?.[question.id];
            const isCorrect = userAnswer === question.correctAnswer;
            const isExpanded = expandedQuestions.has(question.id);

            return (
              <div
                key={question.id}
                className={`border rounded-lg overflow-hidden ${
                  isCorrect ? 'border-green-600' : 'border-red-600'
                }`}
              >
                <div
                  className="p-4 cursor-pointer hover:bg-netflix-black transition-colors"
                  onClick={() => toggleQuestionExpansion(question.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="text-sm text-netflix-lightGray mr-3">
                          Question {index + 1}
                        </span>
                        {question.movie && (
                          <span className="text-xs bg-netflix-black px-2 py-1 rounded text-netflix-lightGray">
                            {question.movie.title}
                          </span>
                        )}
                        {isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-500 ml-auto" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 ml-auto" />
                        )}
                      </div>
                      <p className="text-white font-medium mb-2">{question.question}</p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className={`${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                          Your answer: {userAnswer || 'No answer'}
                        </span>
                        {!isCorrect && (
                          <span className="text-green-400">
                            Correct: {question.correctAnswer}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ml-4">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-netflix-lightGray" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-netflix-lightGray" />
                      )}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-netflix-gray">
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-white mb-2">All Options:</h4>
                      <div className="space-y-2">
                        {question.options?.map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className={`p-3 rounded border text-sm ${
                              option === question.correctAnswer
                                ? 'border-green-600 bg-green-900 bg-opacity-20 text-green-400'
                                : option === userAnswer && option !== question.correctAnswer
                                ? 'border-red-600 bg-red-900 bg-opacity-20 text-red-400'
                                : 'border-netflix-gray text-netflix-lightGray'
                            }`}
                          >
                            <span className="font-medium mr-2">
                              {String.fromCharCode(65 + optIndex)}.
                            </span>
                            {option}
                            {option === question.correctAnswer && (
                              <CheckCircle className="h-4 w-4 text-green-500 inline ml-2" />
                            )}
                            {option === userAnswer && option !== question.correctAnswer && (
                              <XCircle className="h-4 w-4 text-red-500 inline ml-2" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {question.explanation && (
                      <div className="mt-4 p-3 bg-netflix-black rounded border border-netflix-gray">
                        <h4 className="text-sm font-medium text-white mb-2">Explanation:</h4>
                        <p className="text-netflix-lightGray text-sm">{question.explanation}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center">
        <button
          onClick={onClose}
          className="px-6 py-3 bg-netflix-red text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Close Results
        </button>
      </div>
    </div>
  );
};

export default QuizResults;