import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';

interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  isDarkMode: boolean;
  minimumDate?: Date;
}

const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, isDarkMode, minimumDate }) => {
  const [show, setShow] = useState(false);

  const handleChange = (event: any, selectedDate?: Date) => {
    setShow(false);
    if (selectedDate) {
      // Let the parent component handle validation
      // Just pass the selected date as-is
      onChange(selectedDate);
    }
  };

  const formatDate = (date: Date) => {
    return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
  };

  return (
    <View>
      <TouchableOpacity
        style={[
          styles.datePickerButton,
          isDarkMode && {
            backgroundColor: Colors.dark.surface,
            borderColor: Colors.dark.border,
          },
        ]}
        onPress={() => setShow(true)}
      >
        <Text
          style={[
            styles.datePickerText,
            isDarkMode && {
              color: Colors.dark.text,
            },
          ]}
        >
          {formatDate(value)}
        </Text>
        <Ionicons
          name="calendar"
          size={20}
          color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
        />
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          onChange={handleChange}
          minimumDate={minimumDate}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
});

export default DatePicker;
