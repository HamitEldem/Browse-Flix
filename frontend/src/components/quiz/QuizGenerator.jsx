import React, { useState } from 'react';
import { Brain, Settings, Play, Clock, Trophy } from 'lucide-react';
import { quizAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const QuizGenerator = ({ onQuizGenerated }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [quizSettings, setQuizSettings] = useState({
    numberOfQuestions: 10,
    difficulty: 'MEDIUM',
    questionTypes: ['MULTIPLE_CHOICE'],
    focusArea: 'PLOT'
  });

  const difficulties = [
    { value: 'EASY', label: 'Easy', description: 'Basic questions about main plot points' },
    { value: 'MEDIUM', label: 'Medium', description: 'Moderate questions about characters and details' },
    { value: 'HARD', label: 'Hard', description: 'Challenging questions about trivia and specifics' }
  ];

  const questionTypes = [
    { value: 'MULTIPLE_CHOICE', label: 'Multiple Choice', description: '4 options to choose from' },
    { value: 'TRUE_FALSE', label: 'True/False', description: 'Simple true or false questions' },
    { value: 'FILL_IN_BLANK', label: 'Fill in the Blank', description: 'Complete the sentence' }
  ];

  const focusAreas = [
    { value: 'PLOT', label: 'Plot & Story', description: 'Main storyline and events' },
    { value: 'CHARACTERS', label: 'Characters', description: 'Character names, relationships' },
    { value: 'QUOTES', label: 'Quotes & Dialogue', description: 'Memorable lines and conversations' },
    { value: 'TRIVIA', label: 'Trivia & Facts', description: 'Behind-the-scenes and fun facts' },
    { value: 'PRODUCTION', label: 'Production', description: 'Directors, cast, release info' }
  ];

  const handleGenerateQuiz = async () => {
    if (!user?.id) {
      toast.error('Please log in to generate quizzes');
      return;
    }

    if (quizSettings.questionTypes.length === 0) {
      toast.error('Please select at least one question type');
      return;
    }

    setLoading(true);
    try {
      const quizRequest = {
        userId: user.id,
        numberOfQuestions: quizSettings.numberOfQuestions,
        difficulty: quizSettings.difficulty,
        questionTypes: quizSettings.questionTypes,
        focusArea: quizSettings.focusArea
      };

      const response = await quizAPI.generateQuiz(quizRequest);
      const questionsCount = response?.data?.questions?.length || 0;
      toast.success(`Quiz generated with ${questionsCount} questions!`);
      
      if (onQuizGenerated) {
        onQuizGenerated(response.data);
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
      if (error.response?.status === 400) {
        toast.error('Please make sure you have favorite movies to generate a quiz from');
      } else if (error.response?.status === 500) {
        toast.error('AI service is currently unavailable. Please try again later.');
      } else {
        toast.error('Failed to generate quiz. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionTypeChange = (type) => {
    setQuizSettings(prev => ({
      ...prev,
      questionTypes: prev.questionTypes.includes(type)
        ? prev.questionTypes.filter(t => t !== type)
        : [...prev.questionTypes, type]
    }));
  };

  return (
    <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6">
      <div className="flex items-center mb-6">
        <Brain className="h-8 w-8 text-netflix-red mr-3" />
        <div>
          <h2 className="text-2xl font-bold text-white">AI Quiz Generator</h2>
          <p className="text-netflix-lightGray">Create a personalized quiz based on your favorite movies</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Number of Questions */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">
            <Settings className="h-4 w-4 inline mr-2" />
            Number of Questions
          </label>
          <div className="flex space-x-4">
            {[5, 10, 15, 20].map(num => (
              <button
                key={num}
                onClick={() => setQuizSettings(prev => ({ ...prev, numberOfQuestions: num }))}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  quizSettings.numberOfQuestions === num
                    ? 'border-netflix-red bg-netflix-red text-white'
                    : 'border-netflix-gray text-netflix-lightGray hover:border-netflix-red'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">
            <Trophy className="h-4 w-4 inline mr-2" />
            Difficulty Level
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {difficulties.map(diff => (
              <button
                key={diff.value}
                onClick={() => setQuizSettings(prev => ({ ...prev, difficulty: diff.value }))}
                className={`p-4 rounded-lg border text-left transition-colors ${
                  quizSettings.difficulty === diff.value
                    ? 'border-netflix-red bg-netflix-red bg-opacity-10'
                    : 'border-netflix-gray hover:border-netflix-red'
                }`}
              >
                <div className="font-medium text-white">{diff.label}</div>
                <div className="text-sm text-netflix-lightGray mt-1">{diff.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Question Types */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">
            Question Types (Select multiple)
          </label>
          <div className="space-y-3">
            {questionTypes.map(type => (
              <label
                key={type.value}
                className="flex items-start p-3 rounded-lg border border-netflix-gray hover:border-netflix-red cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={quizSettings.questionTypes.includes(type.value)}
                  onChange={() => handleQuestionTypeChange(type.value)}
                  className="mt-1 mr-3"
                />
                <div>
                  <div className="font-medium text-white">{type.label}</div>
                  <div className="text-sm text-netflix-lightGray">{type.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Focus Area */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">
            Focus Area
          </label>
          <select
            value={quizSettings.focusArea}
            onChange={(e) => setQuizSettings(prev => ({ ...prev, focusArea: e.target.value }))}
            className="w-full p-3 bg-netflix-black border border-netflix-gray rounded-lg focus:ring-2 focus:ring-netflix-red focus:border-netflix-red text-white"
          >
            {focusAreas.map(area => (
              <option key={area.value} value={area.value}>
                {area.label} - {area.description}
              </option>
            ))}
          </select>
        </div>

        {/* Generate Button */}
        <div className="pt-4">
          <button
            onClick={handleGenerateQuiz}
            disabled={loading || quizSettings.questionTypes.length === 0}
            className="w-full flex items-center justify-center px-6 py-4 bg-netflix-red text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-netflix-red disabled:bg-netflix-gray disabled:cursor-not-allowed transition-colors font-semibold text-lg"
          >
            {loading ? (
              <>
                <LoadingSpinner />
                <span className="ml-3">Generating Quiz...</span>
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-3" />
                Generate My Quiz
              </>
            )}
          </button>
          
          <div className="flex items-center justify-center mt-3 text-sm text-netflix-lightGray">
            <Clock className="h-4 w-4 mr-2" />
            Estimated time: {Math.ceil(quizSettings.numberOfQuestions * 1.5)} minutes
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizGenerator;