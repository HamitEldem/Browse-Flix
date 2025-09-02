import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout Components
import Header from './components/layout/Header';

// Page Components
import Home from './pages/Home';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Movies from './pages/Movies';
import Favorites from './pages/Favorites';
import WatchList from './pages/WatchList';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Recommendations from './pages/Recommendations';
import Quizzes from './pages/Quizzes';
import AdminPanel from './pages/admin/AdminPanel';

// Common Components
import ProtectedRoute from './components/common/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

function App() {
  const { loading, isAuthenticated } = useAuth();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-netflix-black flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading BrowseFlix..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black">
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            !isAuthenticated ? (
              <Login />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/register"
          element={
            !isAuthenticated ? (
              <Register />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Routes with Header */}
        <Route
          path="/*"
          element={
            <>
              <Header />
              <div className="pt-16">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/movies" element={<Movies />} />
                  <Route path="/search" element={<Search />} />

                  {/* Protected Routes */}
                  <Route
                    path="/favorites"
                    element={
                      <ProtectedRoute>
                        <Favorites />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/watchlist"
                    element={
                      <ProtectedRoute>
                        <WatchList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/recommendations"
                    element={
                      <ProtectedRoute>
                        <Recommendations />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/quizzes"
                    element={
                      <ProtectedRoute>
                        <Quizzes />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Routes */}
                  <Route
                    path="/admin/*"
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminPanel />
                      </ProtectedRoute>
                    }
                  />

                  {/* 404 Route */}
                  <Route
                    path="*"
                    element={
                      <div className="min-h-screen flex items-center justify-center">
                        <div className="text-center">
                          <h1 className="text-6xl font-bold text-netflix-red mb-4">404</h1>
                          <p className="text-netflix-lightGray text-xl mb-4">Page Not Found</p>
                          <button
                            onClick={() => window.history.back()}
                            className="btn-primary"
                          >
                            Go Back
                          </button>
                        </div>
                      </div>
                    }
                  />
                </Routes>
              </div>
            </>
          }
        />
      </Routes>
    </div>
  );
}

export default App;