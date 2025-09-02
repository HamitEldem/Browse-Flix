import axios from 'axios';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

const API_BASE_URL = 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      Cookies.remove('auth-token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/signin', credentials),
  register: (userData) => api.post('/auth/signup', userData),
  refreshToken: () => api.post('/auth/refresh'),
};

// Movies API
export const movieAPI = {
  getAllMovies: (params) => api.get('/movies', { params }),
  getAllMoviesPaginated: (params) => api.get('/movies/paginated', { params }),
  getMovieById: (id) => api.get(`/movies/${id}`),
  searchMovies: (params) => api.get('/movies/search', { params }),
  getTopRatedMovies: (params) => api.get('/movies/top-rated', { params }),
  createMovie: (movieData) => api.post('/movies', movieData),
  updateMovie: (id, movieData) => api.put(`/movies/${id}`, movieData),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  getGenres: () => api.get('/genres'),
  createGenre: (genreData) => api.post('/genres', genreData),
  updateGenre: (id, genreData) => api.put(`/genres/${id}`, genreData),
  deleteGenre: (id) => api.delete(`/genres/${id}`),
  getDirectors: () => api.get('/directors'),
  createDirector: (directorData) => api.post('/directors', directorData),
  updateDirector: (id, directorData) => api.put(`/directors/${id}`, directorData),
  deleteDirector: (id) => api.delete(`/directors/${id}`),
};

// Users API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (id, userData) => api.put(`/users/${id}`, userData),
  changePassword: (id, passwordData) => api.put(`/users/${id}/password`, passwordData),
  getAllUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  createUser: (userData) => api.post('/users', userData),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  updateUserRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  toggleUserStatus: (id, action) => api.put(`/users/${id}/${action}`),
};

// Favorites API
export const favoritesAPI = {
  getUserFavorites: (userId, params) => api.get(`/favorites/user/${userId}`, { params }),
  addToFavorites: (favoriteData) => api.post('/favorites', favoriteData),
  updateFavorite: (id, favoriteData) => api.put(`/favorites/${id}`, favoriteData),
  removeFromFavorites: (id) => api.delete(`/favorites/${id}`),
  checkIfFavorite: (userId, movieId) => api.get(`/favorites/user/${userId}/movie/${movieId}/exists`),
};

// Watchlist API
export const watchlistAPI = {
  getUserWatchlist: (userId, params) => api.get(`/watchlist/user/${userId}`, { params }),
  addToWatchlist: (watchlistData) => api.post('/watchlist', watchlistData),
  updateWatchlistItem: (id, watchlistData) => api.put(`/watchlist/${id}`, watchlistData),
  removeFromWatchlist: (id) => api.delete(`/watchlist/${id}`),
  checkIfInWatchlist: (userId, movieId) => api.get(`/watchlist/user/${userId}/movie/${movieId}/exists`),
};

// Reviews API
export const reviewsAPI = {
  getMovieReviews: (movieId, params) => api.get(`/reviews/movie/${movieId}`, { params }),
  getUserReviews: (userId, params) => api.get(`/reviews/user/${userId}`, { params }),
  createReview: (reviewData) => api.post('/reviews', reviewData),
  updateReview: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  getAverageRating: (movieId) => api.get(`/reviews/movie/${movieId}/average-rating`),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/stats'),
  getSystemHealth: () => api.get('/admin/health'),
};

// AI Recommendations API
export const recommendationAPI = {
  getMovieRecommendations: (recommendationData) => api.post('/recommendations/movies', recommendationData),
  healthCheck: () => api.get('/recommendations/health'),
  getProviders: () => api.get('/recommendations/providers'),
  setProvider: (providerName) => api.post(`/recommendations/providers/${providerName}`),
};

// Quiz API
export const quizAPI = {
  generateQuiz: (quizRequest) => api.post('/quizzes/generate', quizRequest),
  getQuiz: (quizId) => api.get(`/quizzes/${quizId}`),
  getUserQuizzes: (userId) => api.get(`/quizzes/user/${userId}`),
  startQuizAttempt: (quizId, userId) => api.post(`/quizzes/${quizId}/attempts`, null, { params: { userId } }),
  submitQuizAttempt: (attemptId, attemptData) => api.put(`/quizzes/attempts/${attemptId}/submit`, attemptData),
  getUserAttempts: (userId) => api.get(`/quizzes/attempts/user/${userId}`),
  getQuizLeaderboard: (quizId, limit = 10) => api.get(`/quizzes/${quizId}/leaderboard`, { params: { limit } }),
  deleteQuiz: (quizId) => api.delete(`/quizzes/${quizId}`),
  healthCheck: () => api.get('/quizzes/health'),
};

export default api;