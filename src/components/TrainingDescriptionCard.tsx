import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '../constants/Colors';
import { lightenColor } from '../utils/colorUtils';
import { getTrainingTypeInfo } from '../utils/trainingDescriptionUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface TrainingDescriptionCardProps {
  title: string;
  color: string;
  isDarkMode: boolean;
};

const TrainingDescriptionCard: React.FC<TrainingDescriptionCardProps> = ({ 
  title, 
  color, 
  isDarkMode 
}) => {
  const trainingTypeInfo = getTrainingTypeInfo(title);
  const { getLocalizedString } = useLocalizedString();
  
  return (
    <View style={[styles.explanationCardContainer, isDarkMode && { backgroundColor: Colors.dark.background }]}>
      <View style={[styles.explanationCardOuter, { backgroundColor: lightenColor(color || Colors.primary, 0.2) }]}>
        <View style={[styles.explanationCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
          <View style={styles.explanationCardHeader}>
            <Ionicons name="sparkles" size={20} color={color || Colors.primary} style={styles.sparkleIcon} />
            <Text style={[styles.infoText, { color: color || Colors.primary }]}>{getLocalizedString('training_info_label')}</Text>
          </View>
          <Text style={[styles.explanationCardTitle, isDarkMode && { color: Colors.dark.text }]}>
            {trainingTypeInfo.type}
          </Text>
          <Text style={[styles.explanationCardDescription, isDarkMode && { color: Colors.dark.textSecondary }]}>
            {trainingTypeInfo.description}
          </Text>
        </View>
        <Text style={[styles.aiText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('created_with_ai')}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  explanationCardContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: '#f5f5f5',
  },
  explanationCardOuter: {
    borderRadius: 16,
    padding: 8,
    margin: 0,
    position: 'relative',
    overflow: 'hidden',
  },
  explanationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  explanationCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  sparkleIcon: {
    marginRight: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  explanationCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  explanationCardDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  aiText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
    opacity: 0.7,
    marginTop: 8,
  },
});

export default TrainingDescriptionCard;
