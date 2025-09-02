import React, { useState, useEffect, useCallback } from 'react';
import { Clock, CheckCircle, XCircle, ArrowRight, ArrowLeft, Flag } from 'lucide-react';
import { quizAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const QuizPlayer = ({ quiz, onQuizComplete }) => {
  const { user } = useAuth();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [quizAttempt, setQuizAttempt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = quiz?.questions?.[currentQuestionIndex];

  const handleSubmitQuiz = useCallback(async () => {
    if (!quizAttempt) return;

    setLoading(true);
    try {
      const attemptData = {
        userAnswers: userAnswers,
        completed: true
      };

      const response = await quizAPI.submitQuizAttempt(quizAttempt.id, attemptData);
      setShowResults(true);
      
      toast.success(`Quiz completed! You scored ${response.data.score}/${response.data.maxScore}`);
      
      if (onQuizComplete) {
        onQuizComplete(response.data);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      toast.error('Failed to submit quiz');
    } finally {
      setLoading(false);
    }
  }, [quizAttempt, userAnswers, onQuizComplete]);

  useEffect(() => {
    if (quiz && user) {
      startQuizAttempt();
    }
  }, [quiz, user]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      handleSubmitQuiz();
    }
  }, [timeLeft, handleSubmitQuiz]);

  const startQuizAttempt = async () => {
    if (!quiz?.id || !user?.id) {
      console.error('Missing quiz ID or user ID');
      toast.error('Unable to start quiz: missing required data');
      return;
    }

    try {
      const response = await quizAPI.startQuizAttempt(quiz.id, user.id);
      setQuizAttempt(response.data);
      
      // Set timer if quiz has time limit
      if (quiz.timeLimit) {
        setTimeLeft(quiz.timeLimit * 60); // Convert minutes to seconds
      }
    } catch (error) {
      console.error('Error starting quiz attempt:', error);
      toast.error('Failed to start quiz');
    }
  };

  const handleAnswerSelect = (answer) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answer
    }));
  };

  const handleNextQuestion = () => {
    if (quiz?.questions && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!quiz?.questions?.length) return 0;
    return ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  };

  const getAnsweredCount = () => {
    return Object.keys(userAnswers).length;
  };

  if (!quiz || !currentQuestion) {
    return <LoadingSpinner />;
  }

  if (showResults) {
    return (
      <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6 text-center">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-4">Quiz Completed!</h2>
        <p className="text-netflix-lightGray mb-6">
          Your results have been submitted. Check your quiz history to see detailed results.
        </p>
        <button
          onClick={() => onQuizComplete?.(null)}
          className="px-6 py-3 bg-netflix-red text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  return (
    <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">{quiz.title}</h2>
          <p className="text-netflix-lightGray">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </p>
        </div>
        
        {timeLeft !== null && (
          <div className="flex items-center text-white">
            <Clock className="h-5 w-5 mr-2" />
            <span className={`font-mono text-lg ${timeLeft < 300 ? 'text-red-400' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-netflix-lightGray mb-2">
          <span>Progress</span>
          <span>{getAnsweredCount()}/{quiz.questions.length} answered</span>
        </div>
        <div className="w-full bg-netflix-black rounded-full h-2">
          <div
            className="bg-netflix-red h-2 rounded-full transition-all duration-300"
            style={{ width: `${getProgressPercentage()}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mb-6">
        <div className="flex items-start mb-4">
          {currentQuestion.movie && (
            <div className="bg-netflix-black px-3 py-1 rounded-full text-sm text-netflix-lightGray mr-3">
              {currentQuestion.movie.title}
            </div>
          )}
          <div className="bg-netflix-red px-3 py-1 rounded-full text-sm text-white">
            {currentQuestion.questionType?.replace('_', ' ')}
          </div>
        </div>
        
        <h3 className="text-lg font-medium text-white mb-6 leading-relaxed">
          {currentQuestion.question}
        </h3>

        {/* Answer Options */}
        <div className="space-y-3">
          {currentQuestion.options?.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(option)}
              className={`w-full p-4 text-left rounded-lg border transition-colors ${
                userAnswers[currentQuestion.id] === option
                  ? 'border-netflix-red bg-netflix-red bg-opacity-10 text-white'
                  : 'border-netflix-gray text-netflix-lightGray hover:border-netflix-red hover:text-white'
              }`}
            >
              <span className="font-medium mr-3">
                {String.fromCharCode(65 + index)}.
              </span>
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevQuestion}
          disabled={currentQuestionIndex === 0}
          className="flex items-center px-4 py-2 text-netflix-lightGray hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </button>

        <div className="flex space-x-3">
          {currentQuestionIndex === quiz.questions.length - 1 ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={loading || Object.keys(userAnswers).length === 0}
              className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-netflix-gray disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {loading ? (
                <LoadingSpinner />
              ) : (
                <>
                  <Flag className="h-4 w-4 mr-2" />
                  Submit Quiz
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              disabled={!userAnswers[currentQuestion.id]}
              className="flex items-center px-6 py-3 bg-netflix-red text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-netflix-red disabled:bg-netflix-gray disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          )}
        </div>
      </div>

      {/* Quiz Info */}
      {currentQuestion.explanation && (
        <div className="mt-6 p-4 bg-netflix-black rounded-lg border border-netflix-gray">
          <p className="text-sm text-netflix-lightGray">
            <strong className="text-white">Note:</strong> Explanations will be shown after quiz completion
          </p>
        </div>
      )}
    </div>
  );
};

export default QuizPlayer;