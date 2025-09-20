import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

interface IconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

export const HomeIcon = ({ color, focused = false, size = 24 }: IconProps) => (
  <View style={{ 
    backgroundColor: focused ? Colors.primary : 'transparent',
    borderRadius: focused ? 12 : 0,
    padding: focused ? 8 : 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 40,
    minHeight: 40,
  }}>
    <Ionicons 
      name="home" 
      size={size} 
      color={focused ? Colors.text : color} 
    />
  </View>
);

export const CalendarIcon = ({ color, focused = false, size = 24 }: IconProps) => (
  <View style={{ 
    backgroundColor: focused ? Colors.primary : 'transparent',
    borderRadius: focused ? 12 : 0,
    padding: focused ? 8 : 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 40,
    minHeight: 40,
  }}>
    <Ionicons 
      name="calendar" 
      size={size} 
      color={focused ? Colors.text : color} 
    />
  </View>
);

export const ExploreIcon = ({ color, focused = false, size = 24 }: IconProps) => (
  <View style={{ 
    backgroundColor: focused ? Colors.primary : 'transparent',
    borderRadius: focused ? 12 : 0,
    padding: focused ? 8 : 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 40,
    minHeight: 40,
  }}>
    <Ionicons 
      name="compass" 
      size={size} 
      color={focused ? Colors.text : color} 
    />
  </View>
);

export const SettingsIcon = ({ color, focused = false, size = 24 }: IconProps) => (
  <View style={{ 
    backgroundColor: focused ? Colors.primary : 'transparent',
    borderRadius: focused ? 12 : 0,
    padding: focused ? 8 : 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 40,
    minHeight: 40,
  }}>
    <Ionicons 
      name="settings" 
      size={size} 
      color={focused ? Colors.text : color} 
    />
  </View>
);
