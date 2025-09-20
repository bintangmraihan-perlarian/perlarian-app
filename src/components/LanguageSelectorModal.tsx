import React, { useContext } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import { useLocalizedString } from '../utils/languageUtils';

interface LanguageSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  selectedLanguage: 'Indonesia' | 'English';
  onLanguageChange: (language: 'Indonesia' | 'English') => void;
  isDarkMode: boolean;
}

const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  visible,
  onClose,
  selectedLanguage,
  onLanguageChange,
  isDarkMode
}) => {
  const { getLocalizedString } = useLocalizedString();
  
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
              <Text style={[styles.modalTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('select_language_title')}</Text>
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={isDarkMode ? Colors.dark.text : Colors.text} />
              </TouchableOpacity>
            </View>
          
          <View style={styles.modalContent}>
            <TouchableOpacity 
              style={[styles.languageOption, isDarkMode && { backgroundColor: Colors.dark.background }]}
              onPress={() => onLanguageChange('Indonesia')}
            >
              <Text style={[styles.languageOptionText, isDarkMode && { color: Colors.dark.text }]}>
                Indonesia
              </Text>
              {selectedLanguage === 'Indonesia' && (
                <Ionicons name="checkmark" size={24} color={Colors.primary} />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.languageOption, isDarkMode && { backgroundColor: Colors.dark.background }]}
              onPress={() => onLanguageChange('English')}
            >
              <Text style={[styles.languageOptionText, isDarkMode && { color: Colors.dark.text }]}>
                English
              </Text>
              {selectedLanguage === 'English' && (
                <Ionicons name="checkmark" size={24} color={Colors.primary} />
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
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  languageOptionText: {
    fontSize: FontSizes.md,
    color: Colors.text,
  },
});

export default LanguageSelectorModal;
