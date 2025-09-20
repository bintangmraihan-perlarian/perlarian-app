import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes } from '../constants/Colors';
import { lightenColor } from '../utils/colorUtils';
import { parseProgramDistance, parsePaceRange, getTargetHrZone, calculateActualPace, getTrainingType, getDistanceComment, getHrComment, getPaceComment } from '../utils/analysisUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface TrainingPlan {
  date: string;
  title: string;
  program?: string;
  paceRange?: string;
  color?: string;
  periodization?: string;
  generatedby?: string;
  trainingdistance?: number;
  trainingpace?: number;
  traininghr?: number;
  trainingtime?: number;
  // Add other fields as needed
}

interface RunningAnalyzeProps {
  trainingData: TrainingPlan;
  maxHr?: number;
  isDarkMode?: boolean;
  color?: string;
}


const RunningAnalyze: React.FC<RunningAnalyzeProps> = ({ 
  trainingData, 
  maxHr = 195,
  isDarkMode = false,
  color
}) => {
  // Parse data
  const plannedDistance = parseProgramDistance(trainingData.program);
  const actualDistance = trainingData.trainingdistance;
  const paceRange = parsePaceRange(trainingData.paceRange);
  const actualPace = calculateActualPace(trainingData.trainingtime, trainingData.trainingdistance);
  const targetHrZone = getTargetHrZone(trainingData.title, maxHr);
  const actualHr = trainingData.traininghr;
  const trainingType = getTrainingType(trainingData.title);
  
  // Get comments
  const distanceComment = getDistanceComment(plannedDistance, actualDistance !== undefined ? actualDistance : null);
  const hrComment = getHrComment(targetHrZone, actualHr);
  const paceComment = getPaceComment(paceRange, actualPace, trainingType);
  
  // Combine all comments
  const analysisText = [distanceComment, paceComment, hrComment].filter(comment => comment !== '').join(' ');
  const { getLocalizedString } = useLocalizedString();
  
  return (
    <View style={[styles.analysisCardOuter, { backgroundColor: lightenColor(color || Colors.primary, 0.2) }]}>
      <View style={[styles.analysisCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
        <Text style={[styles.analysisText, isDarkMode && { color: Colors.dark.textSecondary }]}>
          {analysisText}
        </Text>
      </View>
      <Text style={[styles.aiText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('ai_performance_analysis')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  analysisCardOuter: {
    borderRadius: 16,
    padding: 8,
    margin: 0,
    position: 'relative',
    overflow: 'hidden',
  },
  analysisCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  analysisText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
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

export default RunningAnalyze;
