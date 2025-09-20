import { Colors } from '../constants/Colors';

// Map Tailwind CSS classes to actual colors
export const mapTailwindColor = (tailwindClass: string | undefined): string => {
  if (!tailwindClass) return Colors.primary;
  
  // Map common Tailwind color classes to actual colors
  const colorMap: { [key: string]: string } = {
    'bg-green-400': '#4ade80', // green-400
    'bg-blue-400': '#60a5fa',  // blue-400
    'bg-yellow-400': '#fbbf24', // yellow-400
    'bg-red-400': '#f87171',   // red-400
    'bg-purple-400': '#a78bfa', // purple-400
    'bg-pink-400': '#f472b6',  // pink-400
    'bg-indigo-400': '#818cf8', // indigo-400
    'bg-orange-400': '#FB923C',
    'bg-pink-700': '#BE185D',
  };
  
  return colorMap[tailwindClass] || Colors.primary;
};

// Determine if a color is light or dark to choose appropriate text color
export const getContrastColor = (hexColor: string): string => {
  // Remove # if present
  const color = hexColor.replace('#', '');
  
  // Convert hex to RGB
  const r = parseInt(color.substr(0, 2), 16);
  const g = parseInt(color.substr(2, 2), 16);
  const b = parseInt(color.substr(4, 2), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  // Return black for light colors, white for dark colors
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

// Function to lighten a color by adding opacity
export const lightenColor = (color: string | undefined, opacity: number = 0.2): string => {
  if (!color) return '#FFFFFF'; // Default to white if no color provided
  
  // Remove # if present
  const hex = color.replace('#', '');
  
  // If it's already in rgba format, return as is
  if (color.startsWith('rgba')) {
    return color;
  }
  
  // If it's a named color or other format, default to primary with opacity
  if (hex.length !== 6 && hex.length !== 3) {
    return `rgba(255, 118, 87, ${opacity})`; // Default to orange with opacity
  }
  
  // Convert 3-digit hex to 6-digit
  const fullHex = hex.length === 3 ? 
    hex.split('').map(char => char + char).join('') : hex;
  
  // Add opacity to hex color
  return `#${fullHex}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
};
