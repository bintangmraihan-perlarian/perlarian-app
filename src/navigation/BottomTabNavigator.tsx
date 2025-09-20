import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Colors } from '../constants/Colors';
import { HomeIcon, CalendarIcon, ExploreIcon, SettingsIcon } from '../components/TabIcons';
import HomeScreen from '../screens/HomeScreen';
import TrainingScreen from '../screens/TrainingScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { DarkModeContext } from '../contexts/DarkModeContext';
import { useLocalizedString } from '../utils/languageUtils';

const Tab = createBottomTabNavigator();

interface BottomTabNavigatorProps {
  onLogout: () => void;
}

export default function BottomTabNavigator({ onLogout }: BottomTabNavigatorProps) {
  const darkModeContext = useContext(DarkModeContext);
  const isDarkMode = darkModeContext?.isDarkMode || false;
  const { getLocalizedString } = useLocalizedString();
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.tabActive,
        tabBarInactiveTintColor: Colors.tabInactive,
        tabBarStyle: {
          backgroundColor: isDarkMode ? Colors.dark.tabBackground : Colors.background,
          borderTopWidth: 0,
          borderTopColor: isDarkMode ? Colors.dark.border : Colors.border,
          paddingTop: 8, // Increased padding at the top
          paddingBottom: 8,
          height: 85, // Increased height to accommodate more spacing
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 8, // Add margin to create space between icon and label
        },
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen
        name={getLocalizedString('home_title')}
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <HomeIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name={getLocalizedString('training_title')}
        component={TrainingScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <CalendarIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name={getLocalizedString('progress_title')}
        component={ProgressScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <ExploreIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name={getLocalizedString('profile_title')}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <SettingsIcon color={color} focused={focused} />
          ),
        }}
      >
        {() => <ProfileScreen onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
