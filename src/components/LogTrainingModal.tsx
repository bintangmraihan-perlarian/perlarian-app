import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import { Alert } from 'react-native';
import { getTrainingColor } from '../utils/trainingUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface LogTrainingModalProps {
  visible: boolean;
  onClose: () => void;
  onTrainingAdded: () => void;
  isDarkMode: boolean;
  trainingPlan?: {
    _id: string;
    planId: string;
  };
}

const LogTrainingModal: React.FC<LogTrainingModalProps> = ({ 
  visible, 
  onClose, 
  onTrainingAdded,
  isDarkMode,
  trainingPlan
}) => {
 const { getLocalizedString } = useLocalizedString();
  
  // Form states for new training
  const [newTraining, setNewTraining] = useState({
    distance: '',
    time: '',
    pace: '',
    averageHr: '',
  });
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setNewTraining({ 
      distance: '',
      time: '',
      pace: '',
      averageHr: ''
    });
  };

  // Handle adding new training
  const handleAddTraining = async () => {
    try {
      setLoading(true);
      
      // Convert time to seconds (assuming format is mm:ss or hh:mm:ss)
      let timeInSeconds = 0;
      if (newTraining.time) {
        const timeParts = newTraining.time.split(':');
        if (timeParts.length === 2) {
          // mm:ss format
          timeInSeconds = parseInt(timeParts[0]) * 60 + parseInt(timeParts[1]);
        } else if (timeParts.length === 3) {
          // hh:mm:ss format
          timeInSeconds = parseInt(timeParts[0]) * 3600 + parseInt(timeParts[1]) * 60 + parseInt(timeParts[2]);
        }
      }
      
      // Convert pace to seconds per km (assuming format is mm:ss)
      let paceInSeconds = 0;
      if (newTraining.pace) {
        const paceParts = newTraining.pace.split(':');
        if (paceParts.length === 2) {
          paceInSeconds = parseInt(paceParts[0]) * 60 + parseInt(paceParts[1]);
        }
      }
      
      // Prepare the data for PATCH request
      const patchData = {
        trainingdistance: newTraining.distance ? parseFloat(newTraining.distance) : null,
        traininghr: newTraining.averageHr ? parseInt(newTraining.averageHr) : null,
        trainingtime: timeInSeconds || null,
        trainingpace: paceInSeconds || null
      };
      
      // Remove null values
      Object.keys(patchData).forEach(key => {
        if (patchData[key as keyof typeof patchData] === null) {
          delete patchData[key as keyof typeof patchData];
        }
      });
      
      // Check if trainingPlan prop is provided
      if (!trainingPlan) {
        Alert.alert(getLocalizedString('error_alert_title'), 'Training plan data is missing');
        return;
      }
      
      // Make PATCH request to update training plan item
      const response = await ApiService.makeAuthenticatedRequest(
        `/api/training-plans/${trainingPlan.planId}/item/${trainingPlan._id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(patchData)
        }
      );
      
      if (response.success) {
        onClose();
        resetForm();
        Alert.alert(getLocalizedString('success_alert_title'), getLocalizedString('success_save_message'));
        onTrainingAdded(); // Refresh the data
      } else {
        Alert.alert(getLocalizedString('error_alert_title'), response.error || getLocalizedString('error_save_message'));
      }
    } catch (error) {
      Alert.alert(getLocalizedString('error_alert_title'), getLocalizedString('error_saving_message'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => {
          onClose();
          resetForm();
        }}
      >
        <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
          <View style={[styles.modalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
            <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: Colors.dark.border }]}>
              <Text style={[styles.modalTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('log_training_title')}</Text>
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  resetForm();
                }}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={isDarkMode ? Colors.dark.text : Colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <ScrollView 
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: Spacing.lg }}
              >
                <View style={styles.formGroup}>
                  <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('distance_label')}</Text>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <TextInput
                      style={[styles.formInput, {flex: 1}, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                      placeholder={getLocalizedString('distance_placeholder')}
                      placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                      value={newTraining.distance}
                      onChangeText={(text) => setNewTraining({...newTraining, distance: text})}
                      keyboardType="numeric"
                    />
                    <Text style={[styles.formLabel, {marginLeft: Spacing.sm}, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('distance_unit_km')}</Text>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('time_label')}</Text>
                  <TextInput
                    style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                    placeholder={getLocalizedString('time_placeholder')}
                    placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                    value={newTraining.time}
                    onChangeText={(text) => setNewTraining({...newTraining, time: text})}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('pace_label')}</Text>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <TextInput
                      style={[styles.formInput, {flex: 1}, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                      placeholder="0:00"
                      placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                      value={newTraining.pace}
                      onChangeText={(text) => setNewTraining({...newTraining, pace: text})}
                    />
                    <Text style={[styles.formLabel, {marginLeft: Spacing.sm}, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('pace_unit')}</Text>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('average_hr_label')}</Text>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <TextInput
                      style={[styles.formInput, {flex: 1}, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                      placeholder={getLocalizedString('average_hr_placeholder')}
                      placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                      value={newTraining.averageHr}
                      onChangeText={(text) => setNewTraining({...newTraining, averageHr: text})}
                      keyboardType="numeric"
                    />
                    <Text style={[styles.formLabel, {marginLeft: Spacing.sm}, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('bpm_unit')}</Text>
                  </View>
                </View>
              </ScrollView>
              
              <View style={[styles.modalButtons, isDarkMode && { borderTopColor: Colors.dark.border }]}>
                <TouchableOpacity
                  style={[styles.cancelButton, isDarkMode && { borderColor: Colors.dark.border }]}
                  onPress={() => {
                    onClose();
                    resetForm();
                  }}
                >
                  <Text style={[styles.cancelButtonText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('log_training_cancel_button')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleAddTraining}
                  disabled={loading}
                >
                  <Text style={styles.saveButtonText}>{loading ? getLocalizedString('saving_text') : getLocalizedString('log_training_save_button')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Date Picker Modal */}
    </>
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
    minHeight: 570,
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
    minHeight: 300,
  },
  formGroup: {
    marginBottom: Spacing.lg,
  },
  formLabel: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  formInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: FontSizes.md,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  placeholderText: {
    color: Colors.textSecondary,
  },
});

export default LogTrainingModal;
