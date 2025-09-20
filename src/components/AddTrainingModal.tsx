import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import { Alert } from 'react-native';
import { getTrainingColor } from '../utils/trainingUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface AddTrainingModalProps {
  visible: boolean;
  onClose: () => void;
  onTrainingAdded: () => void;
  isDarkMode: boolean;
}

const AddTrainingModal: React.FC<AddTrainingModalProps> = ({ 
  visible, 
  onClose, 
  onTrainingAdded,
  isDarkMode 
}) => {
  const { getLocalizedString } = useLocalizedString();
  
  // Form states for new training
  const [newTraining, setNewTraining] = useState({
    date: '',
    dateObj: new Date(),
    title: '',
    program: '',
    paceRange: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setNewTraining({ date: '', dateObj: new Date(), title: '', program: '', paceRange: '' });
  };

  // Handle date picker
  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      // Format as DD/MM/YYYY for display
      const formattedDate = `${String(selectedDate.getDate()).padStart(2, '0')}/${String(selectedDate.getMonth() + 1).padStart(2, '0')}/${selectedDate.getFullYear()}`;
      setNewTraining({
        ...newTraining,
        date: formattedDate,
        dateObj: selectedDate
      });
    }
  };

  // Handle adding new training
  const handleAddTraining = async () => {
    if (!newTraining.date || !newTraining.title || !newTraining.program || !newTraining.paceRange) {
      Alert.alert(getLocalizedString('error_alert_title'), getLocalizedString('error_save_message'));
      return;
    }

    try {
      setLoading(true);
      
      // Transform the date format from dd/mm/yyyy to dd-mm-yyyy
      const formattedDate = newTraining.date.replace(/\//g, '-');
      
      const newTrainingPlan = {
        date: formattedDate,
        title: newTraining.title,
        program: `(${newTraining.program})`, // Add parentheses
        paceRange: newTraining.paceRange,
        color: getTrainingColor(newTraining.title),
        periodization: null, // Default
        generatedby: 'user' // Default
      };

      // Check if user has existing training plans
      const currentPlansResponse = await ApiService.getTrainingPlans();
      
      if (currentPlansResponse.success && currentPlansResponse.data.trainingPlans && currentPlansResponse.data.trainingPlans.length > 0) {
        // User has existing plans - use PUT to update
        const existingPlans = currentPlansResponse.data.trainingPlans[0].trainingPlan || [];
        const updatedPlans = [...existingPlans, newTrainingPlan];
        
        const response = await ApiService.updateTrainingPlans({
          trainingPlan: updatedPlans
        });
        
        if (response.success) {
          onClose();
          resetForm();
          Alert.alert(getLocalizedString('success_alert_title'), getLocalizedString('success_save_message'));
          onTrainingAdded(); // Refresh the data
        } else {
          Alert.alert(getLocalizedString('error_alert_title'), response.error || getLocalizedString('error_save_message'));
        }
      } else {
        // No existing plans - use POST to create new
        const response = await ApiService.createTrainingPlan({
          trainingPlan: [newTrainingPlan]
        });
        
        if (response.success) {
          onClose();
          resetForm();
          Alert.alert(getLocalizedString('success_alert_title'), getLocalizedString('success_save_message'));
          onTrainingAdded(); // Refresh the data
        } else {
          Alert.alert(getLocalizedString('error_alert_title'), response.error || getLocalizedString('error_save_message'));
        }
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
            <Text style={[styles.modalTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('create_schedule_title')}</Text>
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
                <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('date_label')}</Text>
                <TouchableOpacity
                  style={[styles.datePickerButton, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border }]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={[styles.datePickerText, !newTraining.date && styles.placeholderText, isDarkMode && { color: Colors.dark.text }, isDarkMode && !newTraining.date && { color: Colors.dark.textSecondary }]}>
                    {newTraining.date || getLocalizedString('select_date_placeholder')}
                  </Text>
                  <Ionicons name="calendar" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('training_title_label')}</Text>
                <TextInput
                  style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                  placeholder={getLocalizedString('training_title_placeholder')}
                  placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                  value={newTraining.title}
                  onChangeText={(text) => setNewTraining({...newTraining, title: text})}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('program_label')}</Text>
                <TextInput
                  style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                  placeholder={getLocalizedString('program_placeholder')}
                  placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                  value={newTraining.program}
                  onChangeText={(text) => setNewTraining({...newTraining, program: text})}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('pace_range_label')}</Text>
                <TextInput
                  style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                  placeholder={getLocalizedString('pace_range_placeholder')}
                  placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                  value={newTraining.paceRange}
                  onChangeText={(text) => setNewTraining({...newTraining, paceRange: text})}
                />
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
                <Text style={[styles.cancelButtonText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('add_training_cancel_button')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddTraining}
                disabled={loading}
              >
                <Text style={styles.saveButtonText}>{loading ? getLocalizedString('saving_text') : getLocalizedString('add_training_save_button')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        </View>
      </Modal>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={newTraining.dateObj}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}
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
  datePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  datePickerText: {
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  placeholderText: {
    color: Colors.textSecondary,
  },
});

export default AddTrainingModal;
