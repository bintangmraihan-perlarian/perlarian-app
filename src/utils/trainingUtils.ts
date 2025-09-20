import { mapTailwindColor } from './colorUtils';

// Determine color based on training title/type
export const getTrainingColor = (title: string): string => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('tempo')) return mapTailwindColor('bg-orange-400');
  if (lowerTitle.includes('recovery')) return mapTailwindColor('bg-blue-400');
  if (lowerTitle.includes('interval')) return mapTailwindColor('bg-red-400');
  if (lowerTitle.includes('endurance') || lowerTitle.includes('easy')) return mapTailwindColor('bg-green-400');
  if (lowerTitle.includes('steady')) return mapTailwindColor('bg-yellow-400');
  if (lowerTitle.includes('race')) return mapTailwindColor('bg-pink-700');
  return mapTailwindColor('bg-gray-400'); // default
};
