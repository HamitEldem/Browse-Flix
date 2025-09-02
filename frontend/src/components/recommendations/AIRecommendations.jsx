import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { recommendationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import MovieCard from '../movies/MovieCard';
import AIProviderSelector from './AIProviderSelector';
import toast from 'react-hot-toast';

const AIRecommendations = () => {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  
  const promptExamples = [
    "I want to watch action movies with good plot twists",
    "Recommend me something similar to The Dark Knight",
    "Looking for comedy movies from the 2000s",
    "I enjoyed Inception, suggest similar mind-bending films",
    "Find me romantic comedies with happy endings"
  ];
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [maxRecommendations, setMaxRecommendations] = useState(5);
  const [currentProvider, setCurrentProvider] = useState('');

  const handleGetRecommendations = async (e) => {
    e.preventDefault();
    
    if (!prompt.trim()) {
      toast.error('Please enter a recommendation prompt');
      return;
    }

    setLoading(true);
    try {
      const response = await recommendationAPI.getMovieRecommendations({
        prompt: prompt.trim(),
        userId: user.id,
        maxRecommendations: maxRecommendations
      });

      setRecommendations(response.data);
      toast.success('Recommendations generated successfully!');
    } catch (error) {
      console.error('Error getting recommendations:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      if (error.response?.status === 401) {
        toast.error('Authentication required. Please log in again.');
      } else if (error.response?.status === 500) {
        const errorMessage = error.response?.data?.message || error.message;
        if (errorMessage.includes('No AI recommendation providers are available')) {
          toast.error(`No AI providers are available. Please check:\n• ${currentProvider || 'Ollama'} service is running\n• API keys are configured (for ChatGPT)\n• Backend connectivity`);
        } else if (errorMessage.includes('Ollama')) {
          toast.error('Ollama service is unavailable. Please ensure Ollama is running on port 11434.');
        } else if (errorMessage.includes('ChatGPT')) {
          toast.error('ChatGPT API is unavailable. Please check your API key configuration.');
        } else {
          toast.error(`AI service error: ${errorMessage}`);
        }
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        toast.error('Cannot connect to the server. Please ensure the backend is running on port 8080.');
      } else {
        toast.error(`Failed to generate recommendations: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const clearRecommendations = () => {
    setRecommendations(null);
    setPrompt('');
  };

  const handleProviderChange = (providerName) => {
    setCurrentProvider(providerName);
    // Clear recommendations when provider changes
    if (recommendations) {
      setRecommendations(null);
      toast.info(`Switched to ${providerName}. Previous recommendations cleared.`);
    }
  };

  return (
    <div>
      <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6 mb-6">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Sparkles className="h-8 w-8 text-netflix-red mr-3" />
          AI Movie Recommendations
        </h2>
        <p className="text-netflix-lightGray mb-6">Get personalized movie suggestions powered by AI</p>
        
        <AIProviderSelector 
          onProviderChange={handleProviderChange}
          disabled={loading}
        />
        
        <form onSubmit={handleGetRecommendations} className="space-y-6">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-white mb-3">
              What kind of movies are you looking for?
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your mood, favorite genres, or movies you enjoyed..."
              className="w-full p-4 bg-netflix-black border border-netflix-gray rounded-lg focus:ring-2 focus:ring-netflix-red focus:border-netflix-red resize-none text-white placeholder-netflix-lightGray"
              rows={3}
              disabled={loading}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end space-y-4 sm:space-y-0 sm:space-x-6">
            <div>
              <label htmlFor="maxRecommendations" className="block text-sm font-medium text-white mb-2">
                Max Recommendations:
              </label>
              <select
                id="maxRecommendations"
                value={maxRecommendations}
                onChange={(e) => setMaxRecommendations(parseInt(e.target.value))}
                className="p-3 bg-netflix-black border border-netflix-gray rounded-lg focus:ring-2 focus:ring-netflix-red focus:border-netflix-red text-white"
                disabled={loading}
              >
                <option value={3}>3 movies</option>
                <option value={5}>5 movies</option>
                <option value={10}>10 movies</option>
              </select>
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="px-8 py-3 bg-netflix-red text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-netflix-red disabled:bg-netflix-gray disabled:cursor-not-allowed transition-colors font-semibold"
              >
                {loading ? 'Analyzing...' : 'Get Recommendations'}
              </button>

              {recommendations && (
                <button
                  type="button"
                  onClick={clearRecommendations}
                  className="px-6 py-3 bg-netflix-gray text-white rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="mt-6 p-4 bg-netflix-black rounded-lg border border-netflix-gray">
          <p className="text-sm font-medium text-netflix-lightGray mb-3">Need inspiration? Try these examples:</p>
          <div className="flex flex-wrap gap-2">
            {promptExamples.map((example, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setPrompt(example)}
                disabled={loading}
                className="text-xs px-4 py-2 bg-netflix-gray text-netflix-lightGray rounded-full hover:bg-netflix-red hover:text-white transition-colors disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-12 bg-netflix-darkGray rounded-lg border border-netflix-gray">
          <LoadingSpinner />
          <span className="ml-3 text-netflix-lightGray mt-4">AI is analyzing your preferences...</span>
          <p className="text-sm text-netflix-gray mt-2">This may take a few moments</p>
        </div>
      )}

      {recommendations && !loading && (
        <div className="space-y-6">
          <div className="bg-netflix-darkGray rounded-lg border border-netflix-gray p-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Sparkles className="h-5 w-5 text-netflix-red mr-2" />
              AI Analysis:
            </h3>
            <div className="text-netflix-lightGray whitespace-pre-wrap leading-relaxed mb-4">
              {recommendations.recommendationText}
            </div>
            <div className="text-sm text-netflix-gray border-t border-netflix-gray pt-3 flex justify-between items-center">
              <span>Based on your request: "{recommendations.prompt}"</span>
              {currentProvider && (
                <span className="flex items-center">
                  <span className="text-netflix-lightGray mr-2">Powered by:</span>
                  <span className="text-white font-medium">{currentProvider}</span>
                </span>
              )}
            </div>
          </div>

          {recommendations.recommendedMovies && recommendations.recommendedMovies.length > 0 && (
            <div>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Sparkles className="h-6 w-6 text-netflix-red mr-3" />
                Recommended for You ({recommendations.recommendedMovies.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {recommendations.recommendedMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </div>
          )}

          {recommendations.recommendedMovies && recommendations.recommendedMovies.length === 0 && (
            <div className="bg-netflix-darkGray border border-yellow-600 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <Sparkles className="h-5 w-5 text-yellow-500 mr-2" />
                <h3 className="text-lg font-semibold text-white">No Matching Movies Found</h3>
              </div>
              <p className="text-netflix-lightGray">
                The AI provided great recommendations, but we couldn't find matching movies in our current database. 
                Check the AI analysis above for detailed suggestions, or try a different prompt to find movies we have available.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;