import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { recommendationAPI } from '../../services/api';

const AIProviderStatus = () => {
  const [providers, setProviders] = useState([]);
  const [currentProvider, setCurrentProvider] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await recommendationAPI.getProviders();
      setProviders(response.data.availableProviders);
      setCurrentProvider(response.data.currentProvider);
    } catch (err) {
      setError('Failed to load provider status');
      console.error('Error fetching providers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  if (loading) {
    return (
      <div className="bg-netflix-darkGray rounded-lg p-4 mb-6 border border-netflix-gray">
        <div className="flex items-center">
          <RefreshCw className="h-4 w-4 animate-spin text-netflix-red mr-2" />
          <span className="text-netflix-lightGray">Checking AI provider status...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-netflix-darkGray rounded-lg p-4 mb-6 border border-red-600">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
            <span className="text-red-400">{error}</span>
          </div>
          <button
            onClick={fetchProviders}
            className="text-sm px-3 py-1 bg-netflix-red text-white rounded hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-netflix-darkGray rounded-lg p-4 mb-6 border border-netflix-gray">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Activity className="h-4 w-4 text-netflix-red mr-2" />
          <span className="text-netflix-lightGray font-medium">AI Service Status:</span>
        </div>
        <button
          onClick={fetchProviders}
          className="text-sm text-netflix-lightGray hover:text-white transition-colors"
          title="Refresh status"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>
      
      <div className="mt-3 flex items-center space-x-6">
        <div className="flex items-center">
          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
          <span className="text-white font-medium">{currentProvider}</span>
          <span className="text-netflix-lightGray ml-1">(Active)</span>
        </div>
        
        {providers.length > 1 && (
          <div className="text-sm text-netflix-lightGray">
            {providers.length} providers available
          </div>
        )}
      </div>
    </div>
  );
};

export default AIProviderStatus;