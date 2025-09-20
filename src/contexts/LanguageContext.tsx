import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDeviceLanguage, SupportedLanguage } from '../utils/languageUtils';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: React.ReactNode;
}

const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>('Indonesia');

  useEffect(() => {
    const loadLanguagePreference = async () => {
      try {
        // Check if user has a preference stored
        const savedLanguage = await AsyncStorage.getItem('appLanguage');
        if (savedLanguage !== null && (savedLanguage === 'Indonesia' || savedLanguage === 'English')) {
          setLanguageState(savedLanguage as SupportedLanguage);
        } else {
          // Default to device language if no preference is saved
          const deviceLanguage = getDeviceLanguage();
          setLanguageState(deviceLanguage);
        }
      } catch (error) {
        console.error('Error loading language preference:', error);
        // Default to device language if there's an error
        const deviceLanguage = getDeviceLanguage();
        setLanguageState(deviceLanguage);
      }
    };

    loadLanguagePreference();
  }, []);

  useEffect(() => {
    const saveLanguagePreference = async () => {
      try {
        // Save preference to AsyncStorage
        await AsyncStorage.setItem('appLanguage', language);
      } catch (error) {
        console.error('Error saving language preference:', error);
      }
    };

    saveLanguagePreference();
  }, [language]);

  const setLanguage = (newLanguage: SupportedLanguage) => {
    setLanguageState(newLanguage);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export { LanguageContext, LanguageProvider };
