import React from 'react';
import AIRecommendations from '../components/recommendations/AIRecommendations';
import AIProviderStatus from '../components/recommendations/AIProviderStatus';

const Recommendations = () => {
  return (
    <div className="min-h-screen bg-netflix-black py-8">
      <div className="max-w-6xl mx-auto p-6">
        <AIProviderStatus />
        <AIRecommendations />
      </div>
    </div>
  );
};

export default Recommendations;