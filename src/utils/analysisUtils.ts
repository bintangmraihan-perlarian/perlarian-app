import { useLocalizedString } from './languageUtils';

// Parse program distance from various formats
export const parseProgramDistance = (program: string | undefined): number | null => {
  if (!program) return null;
  
  // Remove parentheses and extra spaces
  const cleanProgram = program.replace(/[()]/g, '').trim().toLowerCase();
  
  // Extract numeric value from strings like "8k", "8 km", "8.5k", etc.
  const match = cleanProgram.match(/(\d+(\.\d+)?)\s*k?m?\s*/);
  if (match && match[1]) {
    return parseFloat(match[1]);
  }
  
  return null;
};

// Parse pace range to seconds per km
export const parsePaceRange = (paceRange: string | undefined): { min: number; max: number } | null => {
  if (!paceRange) return null;
  
  // Match formats like "6:00 - 6:45", "6'00" - 6'45"", "6:00", "6'00""
  const match = paceRange.match(/(\d+)[':](\d+)(\s*-\s*(\d+)[:'](\d+))?/);
  if (match) {
    const minMinutes = parseInt(match[1], 10);
    const minSeconds = parseInt(match[2], 10);
    let maxMinutes = minMinutes;
    let maxSeconds = minSeconds;
    
    // If we have a range
    if (match[4] && match[5]) {
      maxMinutes = parseInt(match[4], 10);
      maxSeconds = parseInt(match[5], 10);
    }
    
    return {
      min: minMinutes * 60 + minSeconds,
      max: maxMinutes * 60 + maxSeconds
    };
  }
  
  return null;
};

// Get target HR zone based on title
export const getTargetHrZone = (title: string | undefined, maxHr: number): { min: number; max: number; zone: number } | null => {
  if (!title) return null;
  const lowerTitle = title.toLowerCase();
  
  // Zone 2: 60-70%, Zone 3: 70-80%, Zone 4: 80-90%
  const z2 = { min: maxHr * 0.6, max: maxHr * 0.7, zone: 2 };
  const z3 = { min: maxHr * 0.7, max: maxHr * 0.8, zone: 3 };
  const z4 = { min: maxHr * 0.8, max: maxHr * 0.9, zone: 4 };

  if (lowerTitle.includes('recovery')) return z2; // Zone 2
  if (lowerTitle.includes('base') || lowerTitle.includes('easy')) return z2; // Zone 2
  if (lowerTitle.includes('long')) return z2; // Zone 2
  if (lowerTitle.includes('endurance')) return z3; // Zone 3
  if (lowerTitle.includes('steady')) return z3; // Zone 3
  if (lowerTitle.includes('progression')) return { min: z3.min, max: z4.max, zone: 3 }; // Zone 3-4
  if (lowerTitle.includes('tempo')) return z3; // Zone 3
  if (lowerTitle.includes('interval')) return z4; // Zone 4
  if (lowerTitle.includes('fartlek')) return { min: z3.min, max: z4.max, zone: 3 }; // Zone 3-4
  if (lowerTitle.includes('hill')) return z4; // Zone 4
  if (lowerTitle.includes('trail')) return z3; // Zone 3
  if (lowerTitle.includes('race')) return z4; // Zone 4
  
  return null;
};

// Calculate actual pace in seconds per km
export const calculateActualPace = (trainingtime: number | undefined, trainingdistance: number | undefined): number | null => {
  if (!trainingtime || !trainingdistance || trainingdistance <= 0) return null;
  return trainingtime / trainingdistance;
};

// Get training type from title
export const getTrainingType = (title: string | undefined): string => {
  if (!title) return 'unknown';
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes('recovery')) return 'recovery';
  if (lowerTitle.includes('base') || lowerTitle.includes('easy')) return 'base';
  if (lowerTitle.includes('long')) return 'long';
  if (lowerTitle.includes('endurance')) return 'endurance';
  if (lowerTitle.includes('steady')) return 'steady';
  if (lowerTitle.includes('progression')) return 'progression';
  if (lowerTitle.includes('tempo')) return 'tempo';
  if (lowerTitle.includes('interval')) return 'interval';
  if (lowerTitle.includes('fartlek')) return 'fartlek';
  if (lowerTitle.includes('hill')) return 'hill';
  if (lowerTitle.includes('trail')) return 'trail';
  if (lowerTitle.includes('race')) return 'race';
  
  return 'unknown';
};

// Get distance comment based on deviation
export const getDistanceComment = (plannedDist: number | null, actualDist: number | null): string => {
  const { getLocalizedString } = useLocalizedString();
  if (!plannedDist || !actualDist) return '';
  
  const ratio = actualDist / plannedDist;
  
  if (ratio < 0.9) {
    return getLocalizedString('distance_below_target');
  } else if (ratio >= 0.9 && ratio <= 1.1) {
    return getLocalizedString('distance_on_target');
  } else {
    return getLocalizedString('distance_above_target');
  }
};

// Get HR comment based on deviation
export const getHrComment = (targetHrZone: { min: number; max: number } | null, actualHr: number | undefined): string => {
  const { getLocalizedString } = useLocalizedString();
  if (!targetHrZone || actualHr === undefined || actualHr === null) return '';
  
  if (actualHr < targetHrZone.min * 0.9) {
    return getLocalizedString('hr_below_target');
  } else if (actualHr >= targetHrZone.min * 0.9 && actualHr <= targetHrZone.max * 1.1) {
    return getLocalizedString('hr_on_target');
  } else {
    return getLocalizedString('hr_above_target');
  }
};

// Get pace comment based on deviation and training type
export const getPaceComment = (paceRange: { min: number; max: number } | null, actualPace: number | null, trainingType: string): string => {
  const { getLocalizedString } = useLocalizedString();
  if (!paceRange || !actualPace) return '';
  
  const ratio = actualPace / ((paceRange.min + paceRange.max) / 2);
  
  // In Range comment (specific for each training type)
  if (ratio >= 0.9 && ratio <= 1.1) {
    switch (trainingType) {
      case 'recovery':
        return getLocalizedString('recovery_pace_correct');
      case 'base':
        return getLocalizedString('base_pace_correct');
      case 'long':
        return getLocalizedString('long_pace_correct');
      case 'endurance':
        return getLocalizedString('endurance_pace_correct');
      case 'steady':
        return getLocalizedString('steady_pace_correct');
      case 'progression':
        return getLocalizedString('progression_pace_correct');
      case 'tempo':
        return getLocalizedString('tempo_pace_correct');
      case 'interval':
        return getLocalizedString('interval_pace_correct');
      case 'fartlek':
        return getLocalizedString('fartlek_pace_correct');
      case 'hill':
        return getLocalizedString('hill_pace_correct');
      case 'trail':
        return getLocalizedString('trail_pace_correct');
      case 'race':
        return getLocalizedString('race_pace_correct');
      default:
        return getLocalizedString('unknown_pace_correct');
    }
  }
  
  // Under pace comments (12 total)
  if (ratio < 0.9) {
    switch (trainingType) {
      case 'recovery':
        return getLocalizedString('recovery_pace_slow');
      case 'base':
        return getLocalizedString('base_pace_slow');
      case 'long':
        return getLocalizedString('long_pace_slow');
      case 'endurance':
        return getLocalizedString('endurance_pace_slow');
      case 'steady':
        return getLocalizedString('steady_pace_slow');
      case 'progression':
        return getLocalizedString('progression_pace_slow');
      case 'tempo':
        return getLocalizedString('tempo_pace_slow');
      case 'interval':
        return getLocalizedString('interval_pace_slow');
      case 'fartlek':
        return getLocalizedString('fartlek_pace_slow');
      case 'hill':
        return getLocalizedString('hill_pace_slow');
      case 'trail':
        return getLocalizedString('trail_pace_slow');
      case 'race':
        return getLocalizedString('race_pace_slow');
      default:
        return getLocalizedString('unknown_pace_slow');
    }
  }
  
  // Over pace comments (12 total)
  if (ratio > 1.1) {
    switch (trainingType) {
      case 'recovery':
        return getLocalizedString('recovery_pace_fast');
      case 'base':
        return getLocalizedString('base_pace_fast');
      case 'long':
        return getLocalizedString('long_pace_fast');
      case 'endurance':
        return getLocalizedString('endurance_pace_fast');
      case 'steady':
        return getLocalizedString('steady_pace_fast');
      case 'progression':
        return getLocalizedString('progression_pace_fast');
      case 'tempo':
        return getLocalizedString('tempo_pace_fast');
      case 'interval':
        return getLocalizedString('interval_pace_fast');
      case 'fartlek':
        return getLocalizedString('fartlek_pace_fast');
      case 'hill':
        return getLocalizedString('hill_pace_fast');
      case 'trail':
        return getLocalizedString('trail_pace_fast');
      case 'race':
        return getLocalizedString('race_pace_fast');
      default:
        return getLocalizedString('unknown_pace_fast');
    }
  }
  
  return '';
};
