import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import BottomTabNavigator from './BottomTabNavigator';
import AuthStorage from '../services/authStorage';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      // Check if user has valid stored authentication data
      const isAuthenticated = await AuthStorage.isAuthenticated();
      
      if (isAuthenticated) {
        setIsLoggedIn(true);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      // Always hide splash screen after check
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    try {
      // Clear stored auth data on logout
      await AuthStorage.clearAuthData();
      setIsLoggedIn(false);
    } catch (error) {
      console.error('Error during logout:', error);
      setIsLoggedIn(false); // Force logout even if clear fails
    }
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isLoggedIn ? (
          <Stack.Screen name="MainTabs">
            {() => <BottomTabNavigator onLogout={handleLogout} />}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Onboarding">
            {() => <OnboardingScreen onContinue={handleLogin} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
