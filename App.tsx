import { StatusBar } from 'expo-status-bar';
import RootNavigator from './src/navigation/RootNavigator';
import { DarkModeProvider } from './src/contexts/DarkModeContext';
import { LanguageProvider } from './src/contexts/LanguageContext';

export default function App() {
  return (
    <DarkModeProvider>
      <LanguageProvider>
        <RootNavigator />
        <StatusBar style="dark" />
      </LanguageProvider>
    </DarkModeProvider>
  );
}
