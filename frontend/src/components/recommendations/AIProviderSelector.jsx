import React, { useState, useEffect } from 'react';
import { Settings, CheckCircle, AlertCircle, Zap, Brain } from 'lucide-react';
import { recommendationAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AIProviderSelector = ({ onProviderChange, disabled }) => {
  const [providers, setProviders] = useState([]);
  const [currentProvider, setCurrentProvider] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSelector, setShowSelector] = useState(false);

  const providerIcons = {
    'Ollama': <Brain className="h-5 w-5" />,
    'ChatGPT': <Zap className="h-5 w-5" />
  };

  const providerDescriptions = {
    'Ollama': 'Local AI running on your machine (Private, Fast)',
    'ChatGPT': 'OpenAI ChatGPT API (Cloud-based, Advanced)'
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const response = await recommendationAPI.getProviders();
      setProviders(response.data.availableProviders);
      setCurrentProvider(response.data.currentProvider);
    } catch (error) {
      console.error('Error fetching providers:', error);
      toast.error('Failed to load AI providers');
    }
  };

  const handleProviderChange = async (providerName) => {
    if (providerName === currentProvider) return;

    setLoading(true);
    try {
      await recommendationAPI.setProvider(providerName);
      setCurrentProvider(providerName);
      setShowSelector(false);
      toast.success(`Switched to ${providerName}`);
      
      if (onProviderChange) {
        onProviderChange(providerName);
      }
    } catch (error) {
      console.error('Error changing provider:', error);
      toast.error(`Failed to switch to ${providerName}`);
    } finally {
      setLoading(false);
    }
  };

  if (providers.length === 0) {
    return (
      <div className="flex items-center text-netflix-lightGray">
        <AlertCircle className="h-4 w-4 mr-2" />
        <span className="text-sm">No AI providers available</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center space-x-4 mb-4 p-4 bg-netflix-black rounded-lg border border-netflix-gray">
        <div className="flex items-center text-netflix-lightGray">
          <Settings className="h-4 w-4 mr-2" />
          <span className="text-sm font-medium">AI Provider:</span>
        </div>
        
        <div className="flex items-center space-x-2">
          {providerIcons[currentProvider]}
          <span className="text-white font-medium">{currentProvider}</span>
          <CheckCircle className="h-4 w-4 text-green-500" />
        </div>

        {providers.length > 1 && (
          <button
            onClick={() => setShowSelector(!showSelector)}
            disabled={disabled || loading}
            className="px-3 py-1 text-sm bg-netflix-gray text-white rounded hover:bg-gray-600 disabled:opacity-50 transition-colors"
          >
            Change
          </button>
        )}
      </div>

      {showSelector && providers.length > 1 && (
        <div className="absolute top-full left-0 right-0 z-10 mt-2 bg-netflix-darkGray border border-netflix-gray rounded-lg shadow-lg">
          <div className="p-4">
            <h3 className="text-white font-medium mb-3">Select AI Provider</h3>
            <div className="space-y-2">
              {providers.map((provider) => (
                <button
                  key={provider}
                  onClick={() => handleProviderChange(provider)}
                  disabled={loading || provider === currentProvider}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    provider === currentProvider
                      ? 'border-netflix-red bg-netflix-red bg-opacity-10 text-white cursor-default'
                      : 'border-netflix-gray hover:border-netflix-red hover:bg-netflix-red hover:bg-opacity-5 text-netflix-lightGray hover:text-white'
                  } disabled:opacity-50`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {providerIcons[provider]}
                      <span className="ml-2 font-medium">{provider}</span>
                      {provider === currentProvider && (
                        <CheckCircle className="h-4 w-4 ml-2 text-netflix-red" />
                      )}
                    </div>
                  </div>
                  <div className="text-xs mt-1 opacity-75">
                    {providerDescriptions[provider]}
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-netflix-gray">
              <button
                onClick={() => setShowSelector(false)}
                className="text-sm text-netflix-lightGray hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIProviderSelector;