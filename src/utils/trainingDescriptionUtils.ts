import { useLocalizedString } from './languageUtils';

// Get training type and description based on title
export const getTrainingTypeInfo = (title: string) => {
  const { getLocalizedString } = useLocalizedString();
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes('recovery')) {
    return {
      type: getLocalizedString('recovery_run_title'),
      description: getLocalizedString('recovery_run_description')
    };
  } else if (lowerTitle.includes('base') || lowerTitle.includes('easy')) {
    return {
      type: getLocalizedString('base_run_title'),
      description: getLocalizedString('base_run_description')
    };
  } else if (lowerTitle.includes('long')) {
    return {
      type: getLocalizedString('long_run_title'),
      description: getLocalizedString('long_run_description')
    };
  } else if (lowerTitle.includes('endurance')) {
    return {
      type: getLocalizedString('endurance_run_title'),
      description: getLocalizedString('endurance_run_description')
    };
  } else if (lowerTitle.includes('steady')) {
    return {
      type: getLocalizedString('steady_state_run_title'),
      description: getLocalizedString('steady_state_run_description')
    };
  } else if (lowerTitle.includes('progression')) {
    return {
      type: getLocalizedString('progression_run_title'),
      description: getLocalizedString('progression_run_description')
    };
  } else if (lowerTitle.includes('tempo')) {
    return {
      type: getLocalizedString('tempo_run_title'),
      description: getLocalizedString('tempo_run_description')
    };
  } else if (lowerTitle.includes('interval')) {
    return {
      type: getLocalizedString('interval_run_title'),
      description: getLocalizedString('interval_run_description')
    };
  } else if (lowerTitle.includes('fartlek')) {
    return {
      type: getLocalizedString('fartlek_title'),
      description: getLocalizedString('fartlek_description')
    };
  } else if (lowerTitle.includes('hill') || lowerTitle.includes('tanjakan')) {
    return {
      type: getLocalizedString('hill_repeats_title'),
      description: getLocalizedString('hill_repeats_description')
    };
  } else if (lowerTitle.includes('strides')) {
    return {
      type: getLocalizedString('strides_title'),
      description: getLocalizedString('strides_description')
    };
  } else if (lowerTitle.includes('trail')) {
    return {
      type: getLocalizedString('trail_run_title'),
      description: getLocalizedString('trail_run_description')
    };
  } else if (lowerTitle.includes('strength') || lowerTitle.includes('kekuatan')) {
    return {
      type: getLocalizedString('strength_training_title'),
      description: getLocalizedString('strength_training_description')
    };
  } else if (lowerTitle.includes('stability') || lowerTitle.includes('balance') || lowerTitle.includes('stabilitas') || lowerTitle.includes('keseimbangan')) {
    return {
      type: getLocalizedString('stability_balance_title'),
      description: getLocalizedString('stability_balance_description')
    };
  } else if (lowerTitle.includes('flexibility') || lowerTitle.includes('mobility') || lowerTitle.includes('fleksibilitas') || lowerTitle.includes('mobilitas') || lowerTitle.includes('stretch') || lowerTitle.includes('peregangan')) {
    return {
      type: getLocalizedString('flexibility_mobility_title'),
      description: getLocalizedString('flexibility_mobility_description')
    };
  } else if (lowerTitle.includes('rest') || lowerTitle.includes('istirahat')) {
    return {
      type: getLocalizedString('rest_title'),
      description: getLocalizedString('rest_description')
    };
  } else if (lowerTitle.includes('race')) {
    return {
      type: getLocalizedString('race_day_title'),
      description: getLocalizedString('race_day_description')
    };
  } else {
    // Default case for unknown training types
    return {
      type: getLocalizedString('general_training_title'),
      description: getLocalizedString('general_training_description')
    };
  }
};
