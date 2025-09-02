# 🎬 BrowseFlix

A comprehensive movie browsing and quiz generation platform with AI-powered recommendations built with Spring Boot and React.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Security Implementation](#security-implementation)
- [Usage Examples](#usage-examples)
- [AI Features](#ai-features)
- [Frontend Setup](#frontend-setup)
- [Database Schema](#database-schema)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

BrowseFlix is a modern movie browsing platform that combines traditional movie catalog functionality with cutting-edge AI features. Users can browse movies, manage their favorites and watchlists, write reviews, and get personalized AI-powered recommendations. The platform also features an innovative AI quiz generation system that creates custom movie quizzes based on users' preferences.

## ✨ Features

### 🎭 Movie Management
- Browse extensive movie catalog with search and filtering
- Detailed movie information (cast, crew, ratings, reviews)
- Director and genre management
- High-quality movie poster uploads

### 👤 User Experience
- User registration and authentication with JWT
- Personal profile management
- Favorites and watchlist functionality
- Movie reviews and ratings system
- Role-based access control (USER/ADMIN)

### 🤖 AI-Powered Features
- **Smart Recommendations**: Get personalized movie suggestions using AI
- **Quiz Generation**: AI creates custom movie quizzes based on your favorites
- **Multiple AI Providers**: Support for ChatGPT and Ollama
- **Intelligent Analysis**: AI analyzes user preferences for better recommendations

### 👑 Administrative Tools
- Complete user management system
- Movie catalog management
- System analytics and statistics
- Role and permission management

## 🛠 Tech Stack

### Backend
- **Java 21** - Modern Java runtime
- **Spring Boot 3.5.4** - Application framework
- **Spring Security** - Authentication & authorization
- **Spring Data JPA** - Database operations
- **Spring Data MongoDB** - NoSQL document storage for quizzes
- **Hibernate** - ORM for relational data
- **JWT** - Token-based authentication
- **SpringDoc OpenAPI** - API documentation
- **Maven** - Dependency management

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client

### Database
- **MySQL** - Primary relational database
- **MongoDB Atlas** - Cloud document database for quiz data

### AI Integration
- **Spring AI** - AI integration framework
- **OpenAI ChatGPT** - Advanced AI recommendations
- **Ollama** - Local AI model support

## 📋 Prerequisites

- **Java 21** or higher
- **Node.js 18+** and npm
- **MySQL 8.0+**
- **MongoDB Atlas account** (or local MongoDB)
- **Maven 3.6+**
- **OpenAI API Key** (optional, for ChatGPT features)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/efehamitokmak/BrowseFlix.git
cd BrowseFlix
```

### 2. Database Setup

#### MySQL Setup
```sql
CREATE DATABASE browseflix;
CREATE USER 'browseflix_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON browseflix.* TO 'browseflix_user'@'localhost';
FLUSH PRIVILEGES;
```

#### MongoDB Atlas Setup
1. Create a MongoDB Atlas account at [mongodb.com](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Create a database named `browseflix_quizzes`

### 3. Backend Configuration

Update `src/main/resources/application.properties`:

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/browseflix
spring.datasource.username=browseflix_user
spring.datasource.password=your_password

# MongoDB Configuration
spring.data.mongodb.uri=mongodb+srv://username:password@cluster.mongodb.net/browseflix_quizzes

# AI Configuration (Optional)
app.ai.chatgpt.api-key=your_openai_api_key
app.ai.preferred-provider=chatgpt

# File Upload Configuration
app.upload.dir=uploads
```

### 4. Run the Backend
```bash
./mvnw spring-boot:run
```

The backend will start on `http://localhost:8080`

### 5. Frontend Setup
```bash
cd frontend
npm install
npm start
```

The frontend will start on `http://localhost:3000`

## ⚙️ Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=browseflix
DB_USERNAME=browseflix_user
DB_PASSWORD=your_password

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/browseflix_quizzes

# AI Configuration
OPENAI_API_KEY=your_openai_api_key
OLLAMA_BASE_URL=http://localhost:11434

# Application
SERVER_PORT=8080
JWT_SECRET=your_jwt_secret_key
```

### AI Provider Configuration
BrowseFlix supports multiple AI providers:

#### ChatGPT Configuration
```properties
app.ai.preferred-provider=chatgpt
app.ai.chatgpt.api-key=sk-proj-your-api-key
app.ai.chatgpt.model=gpt-3.5-turbo
```

#### Ollama Configuration (Local AI)
```properties
app.ai.preferred-provider=ollama
spring.ai.ollama.base-url=http://localhost:11434
spring.ai.ollama.chat.model=gemma2:2b
```

## 📚 API Documentation

### Interactive API Docs
Once the application is running, access the interactive Swagger UI at:
- **Swagger UI**: http://localhost:8080/swagger-ui/index.html
- **OpenAPI JSON**: http://localhost:8080/api-docs

### Key Endpoints

#### Authentication
```http
POST /api/auth/signup          # User registration
POST /api/auth/signin          # User login
POST /api/auth/refresh         # Refresh JWT token
```

#### Movies
```http
GET    /api/movies             # Get all movies
GET    /api/movies/{id}        # Get movie by ID
POST   /api/movies             # Create movie (Admin only)
PUT    /api/movies/{id}        # Update movie (Admin only)
DELETE /api/movies/{id}        # Delete movie (Admin only)
```

#### User Management
```http
GET    /api/users/profile      # Get current user profile
PUT    /api/users/profile      # Update current user profile
GET    /api/favorites          # Get user's favorites
POST   /api/favorites          # Add to favorites
GET    /api/watchlist          # Get user's watchlist
POST   /api/watchlist          # Add to watchlist
```

#### AI Features
```http
POST /api/recommendations/movies     # Get AI movie recommendations
POST /api/quizzes/generate          # Generate AI quiz
GET  /api/quizzes/{id}/leaderboard  # Get quiz leaderboard
```

## 🔒 Security Implementation

### Authentication & Authorization
- **JWT-based authentication** with secure token generation
- **Role-based access control** (ADMIN/USER roles)
- **BCrypt password encryption** with salt rounds
- **Stateless session management** for scalability

### Security Features
- **CORS protection** with configurable policies
- **Input validation** using Bean Validation
- **SQL injection protection** via JPA/Hibernate
- **XSS protection** with proper data sanitization
- **Secure error handling** without sensitive information exposure

### Role Permissions

#### ADMIN Role
- Complete system management
- User account management
- Movie/director/genre management
- System analytics access

#### USER Role
- Profile management
- Movie browsing and searching
- Personal favorites and watchlist
- Review creation and management
- AI quiz participation

## 🎯 Usage Examples

### User Registration & Authentication
```bash
# Register new user
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Login
curl -X POST http://localhost:8080/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "securePassword123"
  }'
```

### Movie Management
```bash
# Get all movies
curl http://localhost:8080/api/movies

# Get movie by ID
curl http://localhost:8080/api/movies/1

# Add to favorites (requires authentication)
curl -X POST http://localhost:8080/api/favorites \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "movieId": 5,
    "rating": 9
  }'
```

### AI Features
```bash
# Get AI movie recommendations
curl -X POST http://localhost:8080/api/recommendations/movies \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "prompt": "I love sci-fi and thriller movies",
    "preferences": ["action", "adventure"]
  }'

# Generate AI quiz
curl -X POST http://localhost:8080/api/quizzes/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "difficulty": "MEDIUM",
    "numberOfQuestions": 10
  }'
```

## 🤖 AI Features

### Smart Movie Recommendations
- Analyzes user's favorite movies and viewing history
- Considers genre preferences and ratings
- Provides personalized suggestions with reasoning
- Supports both ChatGPT and local Ollama models

### AI Quiz Generation
- Creates custom movie quizzes based on user preferences
- Generates questions about plot, characters, directors, and trivia
- Multiple difficulty levels (Easy, Medium, Hard)
- Real-time scoring and leaderboards
- MongoDB storage for optimal performance

### Provider Switching
```bash
# Switch to ChatGPT
curl -X POST http://localhost:8080/api/recommendations/providers/chatgpt

# Switch to Ollama
curl -X POST http://localhost:8080/api/recommendations/providers/ollama

# Get available providers
curl http://localhost:8080/api/recommendations/providers
```

## 🎨 Frontend Setup

### Development Server
```bash
cd frontend
npm install
npm start
```

### Build for Production
```bash
npm run build
```

### Key Frontend Features
- **Responsive Design** with Tailwind CSS
- **Component-based Architecture** with React
- **Type Safety** with TypeScript
- **State Management** with React Context
- **API Integration** with Axios
- **Routing** with React Router
- **Form Validation** with custom hooks

### Frontend Structure
```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components
│   ├── services/      # API service functions
│   ├── hooks/         # Custom React hooks
│   ├── types/         # TypeScript type definitions
│   └── utils/         # Utility functions
├── public/            # Static assets
└── package.json       # Dependencies
```

## 🗄️ Database Schema

### Core Entities
- **Users** - User accounts and profiles
- **Movies** - Movie catalog with details
- **Directors** - Movie directors information
- **Genres** - Movie genre categories
- **Reviews** - User movie reviews and ratings
- **Favorites** - User's favorite movies
- **WatchList** - User's movies to watch
- **Roles** - User role definitions

### Quiz Entities (MongoDB)
- **MovieQuiz** - Quiz definitions and questions
- **QuizAttempt** - User quiz attempts and scores
- **QuizQuestion** - Individual quiz questions

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow Java coding conventions
- Write unit tests for new features
- Update documentation for API changes
- Use meaningful commit messages
- Test both backend and frontend changes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


---

**BrowseFlix** - Discover movies with the power of AI! 🎬✨