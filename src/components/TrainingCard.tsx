import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import { formatDate } from '../utils/dateUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface TrainingCardProps {
  title: string;
  program?: string;
  paceRange?: string;
  color?: string;
  date?: string;
  periodization?: string;
  isDarkMode?: boolean;
};

const TrainingCard: React.FC<TrainingCardProps> = ({ 
  title, 
  program, 
  paceRange, 
  color = Colors.primary,
  date,
  periodization,
  isDarkMode = false
}) => {
  // Format the date if provided
  const formattedDate = date ? formatDate(date) : '';
  const { getLocalizedString } = useLocalizedString();
  
  return (
    <View style={[styles.container, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
      <View style={[styles.programSection, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
        {/* Vertical line with color */}
        <View style={[styles.verticalLine, { backgroundColor: color }]} />
        <View style={styles.programContent}>
          {/* Line 1: Title with Program */}
          <View style={styles.titleRow}>
            <Text style={[styles.trainingTitle, { color: color }]}>{title}</Text>
            {program ? (
              <Text style={[styles.programText, isDarkMode && { color: Colors.dark.textSecondary }]}>
                {program}
              </Text>
            ) : null}
          </View>
          
          {/* Date with periodization */}
          {formattedDate ? (
            <Text style={[styles.dateText, isDarkMode && { color: Colors.dark.text }]}>
              {formattedDate} {periodization ? `(${periodization})` : ''}
            </Text>
          ) : null}
          
          {/* Line 2: Pace */}
          <Text style={[styles.trainingDetails, isDarkMode && { color: Colors.dark.textSecondary }]}>
            {getLocalizedString('pace_label')} {paceRange || 'N/A'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF', // White background
    borderRadius: BorderRadius.lg, // Rounded corners
    paddingHorizontal: Spacing.lg, // Horizontal padding
    paddingVertical: Spacing.md, // Vertical padding
    marginBottom: Spacing.md, // Bottom margin
  },
  programSection: {
    flexDirection: 'row',
    position: 'relative',
  },
  verticalLine: {
    width: 4,
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  programContent: {
    flex: 1,
  },
  dateText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trainingTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  programText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  trainingDetails: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
});

export default TrainingCard;
