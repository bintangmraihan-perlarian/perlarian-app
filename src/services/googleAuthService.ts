import { Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

interface GoogleUser {
  id: string;
  name: string;
  email: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
}

interface GoogleAuthResponse {
  user: GoogleUser;
  jwtToken: string; // Your backend's JWT token, not Google's idToken
  refreshToken: string; // Refresh token for token refresh
}

interface WebViewAuthResult {
  success: boolean;
  token?: string;
  refreshToken?: string;
  user?: GoogleUser;
  error?: string;
}

class SystemBrowserAuthService {
  private static instance: SystemBrowserAuthService;
  
  private constructor() {}

  public static getInstance(): SystemBrowserAuthService {
    if (!SystemBrowserAuthService.instance) {
      SystemBrowserAuthService.instance = new SystemBrowserAuthService();
    }
    return SystemBrowserAuthService.instance;
  }

  private setupDeepLinkListener(): Promise<WebViewAuthResult> {
    return new Promise((resolve) => {
      let hasResolved = false;
      
      const handleDeepLink = (url: string) => {
        if (hasResolved) return;
        
        console.log('🔗 Received deep link:', url);
        
        // Parse the URL to extract token and user data - support both HTTPS and custom scheme
        if (url.startsWith('perlarianapp://auth-success') || url.includes('/mobile-auth-success')) {
          const urlObj = new URL(url);
          const token = urlObj.searchParams.get('token');
          const refreshToken = urlObj.searchParams.get('refreshToken');
          const userDataParam = urlObj.searchParams.get('user');
          
          if (token && refreshToken && userDataParam) {
            try {
              const user = JSON.parse(decodeURIComponent(userDataParam));
              hasResolved = true;
              resolve({
                success: true,
                token,
                refreshToken,
                user
              });
            } catch (error) {
              console.error('❌ Error parsing user data:', error);
              hasResolved = true;
              resolve({
                success: false,
                error: 'Failed to parse user data'
              });
            }
          } else {
            hasResolved = true;
            resolve({
              success: false,
              error: 'Missing token, refresh token, or user data'
            });
          }
        } else if (url.startsWith('perlarianapp://auth-error') || url.includes('/mobile-auth-error')) {
          const urlObj = new URL(url);
          const error = urlObj.searchParams.get('error') || 'Authentication failed';
          hasResolved = true;
          resolve({
            success: false,
            error
          });
        }
        
        // Remove the listener after handling
        if (hasResolved) {
          Linking.removeAllListeners('url');
        }
      };

      // Listen for deep link
      const subscription = Linking.addEventListener('url', ({ url }) => handleDeepLink(url));
      
      // Check if app was opened with a deep link
      Linking.getInitialURL().then((url) => {
        if (url && !hasResolved) {
          handleDeepLink(url);
        }
      });

      // Add timeout to handle cases where user closes browser without completing auth
      setTimeout(() => {
        if (!hasResolved) {
          hasResolved = true;
          subscription?.remove();
          resolve({
            success: false,
            error: 'Authentication timeout - user may have closed the browser'
          });
        }
      }, 300000); // 5 minutes timeout
    });
  }

  async signIn(): Promise<GoogleAuthResponse | null> {
    try {
      console.log('🌐 Starting System Browser authentication...');
      
      // Setup deep link listener first
      const authPromise = this.setupDeepLinkListener();
      
      // Open login page in system browser
      const loginUrl = 'https://perlarian.id/mobile-login';
      console.log('🔗 Opening system browser with:', loginUrl);
      
      const result = await WebBrowser.openBrowserAsync(loginUrl, {
        // On iOS, this allows the browser to access existing Google sessions
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
        // On Android, this uses Chrome Custom Tabs which preserves login sessions
        toolbarColor: '#000000',
        controlsColor: '#ffffff',
        showTitle: true,
        enableBarCollapsing: false,
        // Important: This returns control to the app when a deep link is triggered
        createTask: false,
        // Handle HTTPS redirects back to the app
        browserPackage: undefined, // Use default browser
      });

      console.log('🔗 Browser result:', result);

      // Wait for the deep link callback
      const authResult = await authPromise;
      
      if (authResult.success && authResult.token && authResult.refreshToken && authResult.user) {
        return {
          user: authResult.user,
          jwtToken: authResult.token, // Your backend's JWT token
          refreshToken: authResult.refreshToken // Refresh token for token refresh
        };
      } else {
        console.error('❌ System browser authentication failed:', authResult.error);
        return null;
      }
      
    } catch (error) {
      console.error('❌ System Browser Sign-In Error:', error);
      return null;
    }
  }

  async signOut(): Promise<boolean> {
    try {
      console.log('✅ WebView Sign-Out completed');
      return true;
    } catch (error) {
      console.error('❌ Error signing out:', error);
      return false;
    }
  }
}

export default SystemBrowserAuthService;
export type { GoogleUser, GoogleAuthResponse, WebViewAuthResult };
