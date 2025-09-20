import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleUser } from './googleAuthService';

export interface StoredAuthData {
  jwtToken: string;
  refreshToken: string;
  user: GoogleUser;
  expiresAt?: number;
}

class AuthStorage {
  private static readonly JWT_TOKEN_KEY = 'jwt_token';
  private static readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private static readonly USER_DATA_KEY = 'user_data';
  private static readonly EXPIRES_AT_KEY = 'token_expires_at';

  static async storeAuthData(jwtToken: string, refreshToken: string, user: GoogleUser, expiresAt?: number): Promise<void> {
    try {
      await AsyncStorage.multiSet([
        [this.JWT_TOKEN_KEY, jwtToken],
        [this.REFRESH_TOKEN_KEY, refreshToken],
        [this.USER_DATA_KEY, JSON.stringify(user)],
        [this.EXPIRES_AT_KEY, expiresAt ? expiresAt.toString() : '']
      ]);
      console.log('✅ Auth data stored successfully');
    } catch (error) {
      console.error('❌ Error storing auth data:', error);
      throw error;
    }
  }

  static async getAuthData(): Promise<StoredAuthData | null> {
    try {
      const [[, jwtToken], [, refreshToken], [, userDataString], [, expiresAtString]] = await AsyncStorage.multiGet([
        this.JWT_TOKEN_KEY,
        this.REFRESH_TOKEN_KEY,
        this.USER_DATA_KEY,
        this.EXPIRES_AT_KEY
      ]);

      if (!jwtToken || !refreshToken || !userDataString) {
        return null;
      }

      const user = JSON.parse(userDataString);
      const expiresAt = expiresAtString ? parseInt(expiresAtString) : undefined;

      // Check if token is expired
      if (expiresAt && Date.now() > expiresAt) {
        await this.clearAuthData();
        return null;
      }

      return {
        jwtToken,
        refreshToken,
        user,
        expiresAt
      };
    } catch (error) {
      console.error('❌ Error getting auth data:', error);
      return null;
    }
  }

  static async getJwtToken(): Promise<string | null> {
    try {
      const authData = await this.getAuthData();
      return authData?.jwtToken || null;
    } catch (error) {
      console.error('❌ Error getting JWT token:', error);
      return null;
    }
  }

  static async getRefreshToken(): Promise<string | null> {
    try {
      const authData = await this.getAuthData();
      return authData?.refreshToken || null;
    } catch (error) {
      console.error('❌ Error getting refresh token:', error);
      return null;
    }
  }

  static async isAuthenticated(): Promise<boolean> {
    const authData = await this.getAuthData();
    return authData !== null;
  }

  static async clearAuthData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        this.JWT_TOKEN_KEY,
        this.REFRESH_TOKEN_KEY,
        this.USER_DATA_KEY,
        this.EXPIRES_AT_KEY
      ]);
      console.log('✅ Auth data cleared successfully');
    } catch (error) {
      console.error('❌ Error clearing auth data:', error);
      throw error;
    }
  }
}

export default AuthStorage;
