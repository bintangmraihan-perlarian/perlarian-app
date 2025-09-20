import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import EffortLabel from './EffortLabel';
import { useLocalizedString } from '../utils/languageUtils';

interface ProgramSectionProps {
  title: string;
  program?: string;
  paceRange?: string;
  color?: string;
}

const ProgramSection: React.FC<ProgramSectionProps> = ({ 
  title, 
  program, 
  paceRange, 
  color = Colors.primary
}) => {
  const { getLocalizedString } = useLocalizedString();
  
  return (
    <View style={styles.programSection}>
      {/* Vertical line with color */}
      <View style={[styles.verticalLine, { backgroundColor: color }]} />
      <View style={styles.programContent}>
        {/* Line 1: Title */}
        <Text style={[styles.trainingTitle, { color: color }]}>{title}</Text>
        
        {/* Line 2: Program | Pace */}
        <Text style={styles.trainingDetails}>
          {program || 'N/A'} | {getLocalizedString('pace_label')} {paceRange || 'N/A'}
        </Text>
        
        {/* Line 3: Effort pill */}
        <EffortLabel title={title} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  programSection: {
    flexDirection: 'row',
    position: 'relative',
    marginBottom: Spacing.sm,
  },
  verticalLine: {
    width: 4,
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  programContent: {
    flex: 1,
  },
  trainingTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  trainingDetails: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  effortPill: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    alignSelf: 'flex-start',
  },
  effortText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    fontWeight: 'bold',
  },
});

export default ProgramSection;
