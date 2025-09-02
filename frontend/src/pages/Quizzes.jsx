import React, { useState, useEffect } from 'react';
import { Brain, Play, Trophy, Clock, User } from 'lucide-react';
import { quizAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import QuizGenerator from '../components/quiz/QuizGenerator';
import QuizPlayer from '../components/quiz/QuizPlayer';
import QuizResults from '../components/quiz/QuizResults';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Quizzes = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('generate');
  const [userQuizzes, setUserQuizzes] = useState([]);
  const [userAttempts, setUserAttempts] = useState([]);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [currentAttempt, setCurrentAttempt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list', 'playing', 'results'

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user?.id) {
      console.error('No user ID available');
      return;
    }

    setLoading(true);
    try {
      const [quizzesResponse, attemptsResponse] = await Promise.all([
        quizAPI.getUserQuizzes(user.id),
        quizAPI.getUserAttempts(user.id)
      ]);
      
      setUserQuizzes(quizzesResponse?.data || []);
      setUserAttempts(attemptsResponse?.data || []);
    } catch (error) {
      console.error('Error loading user data:', error);
      if (error.response?.status === 404) {
        setUserQuizzes([]);
        setUserAttempts([]);
      } else {
        toast.error('Failed to load quiz data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuizGenerated = (quiz) => {
    setUserQuizzes(prev => [quiz, ...prev]);
    setCurrentQuiz(quiz);
    setViewMode('playing');
    setActiveTab('my-quizzes');
  };

  const handlePlayQuiz = (quiz) => {
    setCurrentQuiz(quiz);
    setViewMode('playing');
  };

  const handleQuizComplete = (attemptResult) => {
    if (attemptResult) {
      setCurrentAttempt(attemptResult);
      setViewMode('results');
      setUserAttempts(prev => [attemptResult, ...prev]);
    } else {
      // Back to list
      setViewMode('list');
      setCurrentQuiz(null);
      setCurrentAttempt(null);
    }
  };

  const handleViewResults = (attempt) => {
    setCurrentAttempt(attempt);
    setViewMode('results');
  };

  const handleCloseResults = () => {
    setViewMode('list');
    setCurrentAttempt(null);
  };

  const tabs = [
    { id: 'generate', label: 'Generate Quiz', icon: Brain },
    { id: 'my-quizzes', label: 'My Quizzes', icon: Play },
    { id: 'history', label: 'Quiz History', icon: Trophy }
  ];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (viewMode === 'playing' && currentQuiz) {
    return (
      <div className="min-h-screen bg-netflix-black py-8">
        <div className="max-w-4xl mx-auto p-6">
          <QuizPlayer quiz={currentQuiz} onQuizComplete={handleQuizComplete} />
        </div>
      </div>
    );
  }

  if (viewMode === 'results' && currentAttempt) {
    return (
      <div className="min-h-screen bg-netflix-black py-8">
        <div className="max-w-6xl mx-auto p-6">
          <QuizResults quizAttempt={currentAttempt} onClose={handleCloseResults} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black py-8">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Movie Quizzes</h1>
          <p className="text-netflix-lightGray">
            Test your knowledge about your favorite movies with AI-generated quizzes
          </p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-8 bg-netflix-darkGray p-1 rounded-lg">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-3 rounded-lg transition-colors flex-1 justify-center ${
                  activeTab === tab.id
                    ? 'bg-netflix-red text-white'
                    : 'text-netflix-lightGray hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : (
          <div>
            {activeTab === 'generate' && (
              <QuizGenerator onQuizGenerated={handleQuizGenerated} />
            )}

            {activeTab === 'my-quizzes' && (
              <div className="space-y-6">
                {userQuizzes.length === 0 ? (
                  <div className="text-center py-12 bg-netflix-darkGray rounded-lg border border-netflix-gray">
                    <Brain className="h-16 w-16 text-netflix-gray mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Quizzes Yet</h3>
                    <p className="text-netflix-lightGray mb-6">
                      Generate your first quiz to get started!
                    </p>
                    <button
                      onClick={() => setActiveTab('generate')}
                      className="px-6 py-3 bg-netflix-red text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Generate Quiz
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {userQuizzes.map(quiz => (
                      <div
                        key={quiz.id}
                        className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6 hover:border-netflix-red transition-colors"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <h3 className="text-lg font-semibold text-white">{quiz.title}</h3>
                          <span className={`px-2 py-1 rounded text-xs ${
                            quiz.difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                            quiz.difficulty === 'MEDIUM' ? 'bg-yellow-900 text-yellow-300' :
                            'bg-red-900 text-red-300'
                          }`}>
                            {quiz.difficulty}
                          </span>
                        </div>
                        
                        <p className="text-netflix-lightGray text-sm mb-4 line-clamp-2">
                          {quiz.description}
                        </p>
                        
                        <div className="flex items-center justify-between text-sm text-netflix-lightGray mb-4">
                          <span className="flex items-center">
                            <Play className="h-4 w-4 mr-1" />
                            {quiz.questions?.length || 0} questions
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {quiz.timeLimit || 'No'} min
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-netflix-gray">
                            Created {formatDate(quiz.createdAt)}
                          </span>
                          <button
                            onClick={() => handlePlayQuiz(quiz)}
                            className="px-4 py-2 bg-netflix-red text-white rounded hover:bg-red-700 transition-colors text-sm"
                          >
                            Play Quiz
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-6">
                {userAttempts.length === 0 ? (
                  <div className="text-center py-12 bg-netflix-darkGray rounded-lg border border-netflix-gray">
                    <Trophy className="h-16 w-16 text-netflix-gray mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Quiz History</h3>
                    <p className="text-netflix-lightGray">
                      Complete a quiz to see your results here!
                    </p>
                  </div>
                ) : (
                  <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray overflow-hidden">
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-white mb-4">Your Quiz History</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-netflix-black">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                              Quiz
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                              Score
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                              Time
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                              Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-netflix-gray">
                          {userAttempts.map(attempt => (
                            <tr key={attempt.id} className="hover:bg-netflix-black">
                              <td className="px-6 py-4">
                                <div className="text-white font-medium">
                                  {attempt.quiz?.title}
                                </div>
                                <div className="text-netflix-lightGray text-sm">
                                  {attempt.quiz?.difficulty}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center">
                                  <span className="text-white font-medium mr-2">
                                    {attempt.score}/{attempt.maxScore}
                                  </span>
                                  <span className={`text-sm ${
                                    attempt.percentage >= 90 ? 'text-green-400' :
                                    attempt.percentage >= 70 ? 'text-yellow-400' :
                                    attempt.percentage >= 50 ? 'text-orange-400' :
                                    'text-red-400'
                                  }`}>
                                    ({attempt.percentage?.toFixed(1)}%)
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-netflix-lightGray">
                                {attempt.timeSpentSeconds && attempt.timeSpentSeconds > 0 ? 
                                  `${Math.floor(attempt.timeSpentSeconds / 60)}m ${attempt.timeSpentSeconds % 60}s` :
                                  'N/A'
                                }
                              </td>
                              <td className="px-6 py-4 text-netflix-lightGray">
                                {formatDate(attempt.endTime || attempt.startTime)}
                              </td>
                              <td className="px-6 py-4">
                                <button
                                  onClick={() => handleViewResults(attempt)}
                                  className="text-netflix-red hover:text-red-400 transition-colors text-sm"
                                >
                                  View Results
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Quizzes;