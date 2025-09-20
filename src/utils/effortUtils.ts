import { useLocalizedString } from './languageUtils';

// Get effort label based on training title
export const getEffortLabel = (title: string): string => {
  const { getLocalizedString } = useLocalizedString();
  
  if (!title) return getLocalizedString('default_effort'); // default
  
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('recovery')) return getLocalizedString('very_light_effort');
  if (lowerTitle.includes('easy') || lowerTitle.includes('endurance')) return getLocalizedString('light_effort');
  if (lowerTitle.includes('steady')) return getLocalizedString('moderate_effort');
  if (lowerTitle.includes('tempo') || lowerTitle.includes('interval')) return getLocalizedString('heavy_effort');
  if (lowerTitle.includes('race')) return getLocalizedString('very_heavy_effort');
  return getLocalizedString('default_effort'); // default
};

// Map effort labels to colors
export const getEffortColor = (label: string): string => {
  const { getLocalizedString } = useLocalizedString();
  
  if (label.includes(getLocalizedString('very_light_effort'))) return '#60a5fa'; // blue
  if (label.includes(getLocalizedString('light_effort'))) return '#4ade80'; // green
  if (label.includes(getLocalizedString('moderate_effort'))) return '#fbbf24'; // yellow
  if (label.includes(getLocalizedString('heavy_effort'))) return '#f87171'; // red
  if (label.includes(getLocalizedString('very_heavy_effort'))) return '#a78bfa'; // purple
  return '#FFBA5A'; // default orange
};
