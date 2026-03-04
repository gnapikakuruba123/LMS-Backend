const API_BASE_URL = 'http://localhost:5000/api';

// API utility functions
class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth token from localStorage
  getAuthToken() {
    return localStorage.getItem('lms_token');
  }

  // Set auth token in localStorage
  setAuthToken(token) {
    localStorage.setItem('lms_token', token);
  }

  // Remove auth token from localStorage
  removeAuthToken() {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
  }

  // Get user data from localStorage
  getCurrentUser() {
    const userStr = localStorage.getItem('lms_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Set user data in localStorage
  setCurrentUser(user) {
    localStorage.setItem('lms_user', JSON.stringify(user));
  }

  // Make HTTP request with auth header
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getAuthToken();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Authentication methods
  async adminSignup(signupData) {
    const response = await this.makeRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(signupData)
    });

    // DO NOT auto-login after admin signup - just return the response with credentials
    return response;
  }

  async createUser(userData) {
    const response = await this.makeRequest('/admin/create-user', {
      method: 'POST',
      body: JSON.stringify(userData)
    });

    return response;
  }

  async login(credentials) {
    // TEMPORARY: Use test endpoint while MongoDB is being fixed
    const response = await this.makeRequest('/auth/test-login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });

    if (response.success) {
      this.setAuthToken(response.data.token);
      this.setCurrentUser(response.data.user);
    }

    return response;
  }

  async logout() {
    try {
      await this.makeRequest('/auth/logout', {
        method: 'POST'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.removeAuthToken();
    }
  }

  async getProfile() {
    return await this.makeRequest('/auth/profile');
  }

  async changePassword(passwordData) {
    return await this.makeRequest('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    });
  }

  // User management methods (Admin only)
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/users${queryString ? `?${queryString}` : ''}`;
    return await this.makeRequest(endpoint);
  }

  async createUser(userData) {
    return await this.makeRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async getUserById(userId) {
    return await this.makeRequest(`/users/${userId}`);
  }

  async updateUser(userId, userData) {
    return await this.makeRequest(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  async resetUserPassword(userId) {
    return await this.makeRequest(`/users/${userId}/reset-password`, {
      method: 'PUT'
    });
  }

  async deleteUser(userId) {
    return await this.makeRequest(`/users/${userId}`, {
      method: 'DELETE'
    });
  }

  // Health check
  async healthCheck() {
    return await this.makeRequest('/health');
  }

  // Quiz methods
  async getQuizzes(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/quizzes${queryString ? `?${queryString}` : ''}`;
    return await this.makeRequest(endpoint);
  }

  async getQuizById(quizId) {
    return await this.makeRequest(`/quizzes/${quizId}`);
  }

  async createQuiz(quizData) {
    return await this.makeRequest('/quizzes', {
      method: 'POST',
      body: JSON.stringify(quizData)
    });
  }

  async updateQuiz(quizId, quizData) {
    return await this.makeRequest(`/quizzes/${quizId}`, {
      method: 'PUT',
      body: JSON.stringify(quizData)
    });
  }

  async deleteQuiz(quizId) {
    return await this.makeRequest(`/quizzes/${quizId}`, {
      method: 'DELETE'
    });
  }

  async getQuizStatistics(quizId) {
    return await this.makeRequest(`/quizzes/${quizId}/statistics`);
  }

  // Quiz attempt methods
  async startQuizAttempt(quizId) {
    return await this.makeRequest(`/quiz-attempts/${quizId}/start`, {
      method: 'POST'
    });
  }

  async getQuizQuestions(attemptId) {
    return await this.makeRequest(`/quiz-attempts/${attemptId}/questions`);
  }

  async submitAnswer(attemptId, answerData) {
    return await this.makeRequest(`/quiz-attempts/${attemptId}/answer`, {
      method: 'POST',
      body: JSON.stringify(answerData)
    });
  }

  async submitQuizAttempt(attemptId) {
    return await this.makeRequest(`/quiz-attempts/${attemptId}/submit`, {
      method: 'POST'
    });
  }

  async getMyAttempts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/quiz-attempts/my-attempts${queryString ? `?${queryString}` : ''}`;
    return await this.makeRequest(endpoint);
  }

  async getAttemptResults(attemptId) {
    return await this.makeRequest(`/quiz-attempts/${attemptId}/results`);
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = this.getAuthToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Check if user has specific role
  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }

  // PDF methods
  async uploadPDF(formData) {
    const token = this.getAuthToken();
    const url = `${this.baseURL}/pdf/upload`;

    const config = {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` })
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'PDF upload failed');
      }

      return data;
    } catch (error) {
      console.error('PDF Upload Error:', error);
      throw error;
    }
  }

  async getRecommendations(quizId) {
    return await this.makeRequest(`/pdf/recommendations/${quizId}`);
  }

  async regenerateQuizFromPDF(originalFileName) {
    return await this.makeRequest('/pdf/regenerate', {
      method: 'POST',
      body: JSON.stringify({ originalFileName })
    });
  }
}

// Create and export singleton instance
const apiService = new ApiService();
export default apiService;