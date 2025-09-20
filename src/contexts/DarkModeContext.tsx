import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DarkModeContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const DarkModeContext = createContext<DarkModeContextType | undefined>(undefined);

interface DarkModeProviderProps {
  children: React.ReactNode;
}

const DarkModeProvider: React.FC<DarkModeProviderProps> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const loadDarkModePreference = async () => {
      try {
        // Check if user has a preference stored
        const savedDarkMode = await AsyncStorage.getItem('darkMode');
        if (savedDarkMode !== null) {
          setIsDarkMode(savedDarkMode === 'true');
        } else {
          // Default to false (light mode) if no preference is saved
          setIsDarkMode(false);
        }
      } catch (error) {
        console.error('Error loading dark mode preference:', error);
        // Default to false (light mode) if there's an error
        setIsDarkMode(false);
      }
    };

    loadDarkModePreference();
  }, []);

  useEffect(() => {
    const saveDarkModePreference = async () => {
      try {
        // Save preference to AsyncStorage
        await AsyncStorage.setItem('darkMode', isDarkMode.toString());
      } catch (error) {
        console.error('Error saving dark mode preference:', error);
      }
    };

    saveDarkModePreference();
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <DarkModeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
};

export { DarkModeContext, DarkModeProvider };
