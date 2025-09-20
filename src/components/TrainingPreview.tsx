import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import TrainingCard from './TrainingCard';
import ApiService from '../services/apiService';
import { mapTailwindColor } from '../utils/colorUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface TrainingPlanItem {
  date: string;
  title: string;
  program: string;
  paceRange: string;
  color: string;
  generatedby: string;
  periodization: string;
}


interface TrainingPreviewProps {
  visible: boolean;
  onClose: () => void;
  onRetry: () => void;
  onSave?: () => void;
  onCloseParent?: () => void;
  trainingPlan: TrainingPlanItem[];
  isDarkMode: boolean;
}

const TrainingPreview: React.FC<TrainingPreviewProps> = ({ 
  visible, 
  onClose, 
  onRetry, 
  onSave,
  onCloseParent,
  trainingPlan,
  isDarkMode 
}) => {
  const { getLocalizedString } = useLocalizedString();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Call the createTrainingPlan API endpoint with the training plan data
      const response = await ApiService.createTrainingPlan({ trainingPlan });
      
      if (response.success) {
        Alert.alert(getLocalizedString('success_alert_title'), getLocalizedString('success_save_message'));
        // Call the onSave callback if provided to refresh the training plans
        if (onSave) {
          onSave();
        }
        // Close the parent modal if onCloseParent is provided
        if (onCloseParent) {
          onCloseParent();
        }
        onClose(); // Close the TrainingPreview modal after successful save
      } else {
        Alert.alert(getLocalizedString('error_alert_title'), response.error || getLocalizedString('error_save_message'));
      }
    } catch (error) {
      Alert.alert(getLocalizedString('error_alert_title'), getLocalizedString('error_saving_message'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
    <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
        <View style={[styles.modalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
          <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: Colors.dark.border }]}>
            <Text style={[styles.modalTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('ai_results_title')}</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={isDarkMode ? Colors.dark.text : Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: Spacing.lg }}
          >
            <View style={styles.modalContent}>
              {trainingPlan.map((plan, index) => (
                <TrainingCard
                  key={index}
                  title={plan.title}
                  program={plan.program}
                  paceRange={plan.paceRange}
                  color={mapTailwindColor(plan.color)}
                  date={plan.date}
                  periodization={plan.periodization}
                  isDarkMode={isDarkMode}
                />
              ))}
            </View>
          </ScrollView>

          <View style={[styles.modalButtons, isDarkMode && { borderTopColor: Colors.dark.border }]}>
            <TouchableOpacity
              style={[styles.secondaryButton, isDarkMode && { borderColor: Colors.dark.border }]}
              onPress={onClose}
            >
              <Text style={[styles.secondaryButtonText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('training_preview_back_button')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.secondaryButton, isDarkMode && { borderColor: Colors.dark.border }]}
              onPress={onRetry}
            >
              <Text style={[styles.secondaryButtonText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('training_preview_retry_button')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>{getLocalizedString('training_preview_save_button')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  modalContainer: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    width: '90%',
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
  },
  modalTitle: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: Spacing.sm,
  },
  modalContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: FontSizes.md,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default TrainingPreview;
