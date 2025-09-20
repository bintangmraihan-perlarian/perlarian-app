import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import { getContrastColor } from '../utils/colorUtils';
import { getEffortLabel, getEffortColor } from '../utils/effortUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface EffortLabelProps {
  title: string;
};

const EffortLabel: React.FC<EffortLabelProps> = ({ title }) => {
  const effortLabel = getEffortLabel(title);
  const color = getEffortColor(effortLabel);
  const { getLocalizedString } = useLocalizedString();
  
  return (
    <View style={[styles.effortPill, { backgroundColor: color }]}>
      <Text style={[styles.effortText, { color: getContrastColor(color) }]}>
        {getLocalizedString('effort_label')} {effortLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  effortPill: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    alignSelf: 'flex-start',
  },
  effortText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    fontWeight: 'bold',
  },
});

export default EffortLabel;
