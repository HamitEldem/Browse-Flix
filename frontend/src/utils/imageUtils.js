// Utility functions for handling image URLs

const API_BASE_URL = 'http://localhost:8080';

/**
 * Converts a relative image URL to an absolute URL
 * @param {string} imageUrl - The image URL (could be relative or absolute)
 * @returns {string} - The absolute image URL
 */
export const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null;
  
  // If it's already an absolute URL, return as is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // If it's a relative URL starting with /uploads, prepend the backend base URL
  if (imageUrl.startsWith('/uploads/')) {
    return `${API_BASE_URL}${imageUrl}`;
  }
  
  // For any other relative URLs, prepend the backend base URL
  if (imageUrl.startsWith('/')) {
    return `${API_BASE_URL}${imageUrl}`;
  }
  
  // If it doesn't start with /, assume it's relative and add /uploads/
  return `${API_BASE_URL}/uploads/${imageUrl}`;
};

/**
 * Gets the poster URL for a movie
 * @param {Object} movie - The movie object
 * @returns {string|null} - The absolute poster URL or null
 */
export const getMoviePosterUrl = (movie) => {
  return movie?.posterUrl ? getImageUrl(movie.posterUrl) : null;
};