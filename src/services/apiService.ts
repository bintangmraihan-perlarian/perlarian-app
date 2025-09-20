import AuthStorage from './authStorage';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
}

interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
}

class ApiService {
  private static readonly BASE_URL = 'https://api.perlarian.id';
  private static isRefreshing = false;
  private static failedQueue: Array<{
    resolve: (value: string) => void;
    reject: (reason?: any) => void;
  }> = [];

  private static processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else if (token) {
        // Resolve with the token so the caller can retry the request
        resolve(token);
      }
    });
    
    this.failedQueue = [];
  }

  private static async retryRequest(token: string): Promise<ApiResponse<any>> {
    // This method is called when we want to retry a request with a new token
    // For now, we'll return a special response that indicates the request should be retried
    // The actual retry logic is handled in makeAuthenticatedRequest
    return {
      success: false,
      error: 'Request needs to be retried with new token',
      status: 401
    };
  }

  private static async refreshAccessToken(): Promise<string | null> {
    try {
      const refreshToken = await AuthStorage.getRefreshToken();
      
      if (!refreshToken) {
        console.error('❌ No refresh token found');
        return null;
      }

      console.log('🔄 Attempting to refresh access token...');
      
      const response = await fetch(`${this.BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      const data: RefreshTokenResponse = await response.json();

      if (response.ok) {
        // Store the new tokens
        const authData = await AuthStorage.getAuthData();
        if (authData) {
          await AuthStorage.storeAuthData(
            data.token,
            data.refreshToken,
            authData.user
          );
          console.log('✅ Token refresh successful');
          return data.token;
        }
      } else {
        console.error('❌ Token refresh failed:', data);
        await AuthStorage.clearAuthData();
      }
    } catch (error) {
      console.error('💥 Token refresh error:', error);
      await AuthStorage.clearAuthData();
    }
    
    return null;
  }

  static async makeAuthenticatedRequest<T = any>(
    endpoint: string,
    options: RequestInit = {},
    retryToken?: string
  ): Promise<ApiResponse<T>> {
    // If we're already refreshing and this isn't a retry, queue this request
    if (this.isRefreshing && !retryToken) {
      return new Promise((resolve, reject) => {
        this.failedQueue.push({ 
          resolve: (token: string) => {
            // When the token is refreshed, retry the request with the new token
            this.makeAuthenticatedRequest<T>(endpoint, options, token).then(resolve).catch(reject);
          }, 
          reject 
        });
      });
    }

    try {
      // Check if this is a retry request with a token from the queue
      let jwtToken: string | null = null;
      if (retryToken) {
        jwtToken = retryToken;
      } else {
        const result = await AuthStorage.getJwtToken();
        jwtToken = result;
      }
      
      if (!jwtToken) {
        return {
          success: false,
          error: 'No authentication token found',
          status: 401
        };
      }

      const url = `${this.BASE_URL}${endpoint}`;
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwtToken}`,
        ...options.headers,
      };

      console.log(`🌐 Making authenticated request to: ${url}`);

      const response = await fetch(url, {
        ...options,
        headers,
      });

      const responseData = await response.json();

      if (response.ok) {
        console.log(`✅ API request successful: ${endpoint}`);
        return {
          success: true,
          data: responseData,
          status: response.status
        };
      } else if (response.status === 401 && !retryToken) {
        console.log('🔄 Token expired, attempting to refresh...');
        
        // Set refreshing flag
        this.isRefreshing = true;
        
        // Try to refresh the token
        const newToken = await this.refreshAccessToken();
        
        // Reset refreshing flag
        this.isRefreshing = false;
        
        if (newToken) {
          // Retry the original request with new token
          const retryHeaders = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${newToken}`,
            ...options.headers,
          };
          
          console.log(`🔄 Retrying request to: ${url}`);
          
          const retryResponse = await fetch(url, {
            ...options,
            headers: retryHeaders,
          });
          
          const retryData = await retryResponse.json();
          
          if (retryResponse.ok) {
            console.log(`✅ Retry successful: ${endpoint}`);
            this.processQueue(null, newToken);
            return {
              success: true,
              data: retryData,
              status: retryResponse.status
            };
          } else {
            console.error(`❌ Retry failed: ${endpoint}`, retryData);
            this.processQueue(new Error('Retry failed'), null);
            await AuthStorage.clearAuthData();
            return {
              success: false,
              error: retryData.message || retryData.error || 'Request failed after token refresh',
              status: retryResponse.status
            };
          }
        } else {
          // Refresh failed, clear auth data and reject all queued requests
          console.error('❌ Token refresh failed, clearing auth data');
          await AuthStorage.clearAuthData();
          this.processQueue(new Error('Token refresh failed'), null);
          return {
            success: false,
            error: 'Authentication failed - please log in again',
            status: 401
          };
        }
      } else {
        console.error(`❌ API request failed: ${endpoint}`, responseData);
        return {
          success: false,
          error: responseData.message || responseData.error || 'Request failed',
          status: response.status
        };
      }
    } catch (error) {
      console.error(`💥 API request error: ${endpoint}`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
        status: 0
      };
    }
  }

  // Common API methods
  static async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.makeAuthenticatedRequest<T>(endpoint, {
      method: 'GET',
    });
  }

  static async post<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.makeAuthenticatedRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  static async put<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.makeAuthenticatedRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  static async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.makeAuthenticatedRequest<T>(endpoint, {
      method: 'DELETE',
    });
  }

  // Example usage methods for your app
  static async getCurrentUser() {
    return this.get('/api/auth/me');
  }

  static async getTrainingPlans() {
    return this.get('/api/training-plans');
  }

  static async createTrainingPlan(trainingData: any) {
    return this.post('/api/training-plans', trainingData);
  }

  static async updateTrainingPlans(trainingData: any) {
    return this.put('/api/training-plans', trainingData);
  }

  static async getUserProfile() {
    return this.get('/user/profile');
  }

  static async updateUserProfile(profileData: any) {
    return this.put('/user/profile', profileData);
  }

  static async getTrainingData() {
    return this.get('/training');
  }

  static async getProgressData() {
    return this.get('/progress');
  }

  static async getTrainingPlanByDate(date: string) {
    return this.get(`/api/training-plans/by-date?date=${date}`);
  }

  static async sendAIChatMessage(data: { maingoal: string | null, chathistory: string | null, usermessage: string }) {
    return this.post('/api/ai/chat', data);
  }

  static async createAIPlan(data: any) {
    return this.post('/api/ai/createplan', data);
  }

  static async startTrial() {
    return this.post('/api/subscriptions/start-trial');
  }
}

export default ApiService;
export type { ApiResponse };
