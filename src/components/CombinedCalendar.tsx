import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, PanResponder, Animated, TouchableOpacity } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import WeeklyCalendar from './WeeklyCalendar';
import MonthlyCalendar from './MonthlyCalendar';
import { useLocalizedString } from '../utils/languageUtils';

interface CombinedCalendarProps {
 selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  trainingData: any[];
  isDarkMode: boolean;
}

const CombinedCalendar: React.FC<CombinedCalendarProps> = ({ 
  selectedDate, 
  setSelectedDate, 
  trainingData,
  isDarkMode
}) => {
 const { getLocalizedString } = useLocalizedString();
  const [showMonthly, setShowMonthly] = useState(false);
  const panAnim = useRef(new Animated.Value(0)).current;
  
  // PanResponder for drag gesture
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        // Limit the drag movement to prevent it from going too far
        const dy = Math.max(-30, Math.min(30, gestureState.dy));
        panAnim.setValue(dy);
      },
      onPanResponderRelease: (evt, gestureState) => {
        // Determine if we should switch views based on drag distance
        if (gestureState.dy > 20) {
          // Drag down - show monthly calendar
          setShowMonthly(true);
        } else if (gestureState.dy < -20) {
          // Drag up - show weekly calendar
          setShowMonthly(false);
        }
        
        // Always spring back to original position
        Animated.spring(panAnim, {
          toValue: 0,
          useNativeDriver: false,
          speed: 15, // Faster spring back
          bounciness: 0, // Remove bounciness to prevent getting stuck
        }).start();
      },
    })
  ).current;

  return (
    <View 
      style={[styles.container, isDarkMode && { backgroundColor: Colors.dark.surface }]}
    >
      {/* Weekly Calendar (default view) */}
      {!showMonthly && (
        <View style={styles.calendarView}>
          <WeeklyCalendar 
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            trainingData={trainingData}
            isDarkMode={isDarkMode}
          />
        </View>
      )}
      
      {/* Monthly Calendar (swipe down to reveal) */}
      {showMonthly && (
        <View style={styles.calendarView}>
          <MonthlyCalendar 
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            trainingData={trainingData}
            isDarkMode={isDarkMode}
          />
        </View>
      )}
      
      {/* Draggable handle at the bottom */}
      <Animated.View 
        style={[
          styles.dragHandleContainer, 
          isDarkMode && { backgroundColor: Colors.dark.surface },
          { transform: [{ translateY: panAnim }] }
        ]}
        {...panResponder.panHandlers}
      >
        <View style={[styles.dragHandle, isDarkMode && { backgroundColor: Colors.dark.textSecondary }]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  dragHandleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10, // Ensure it's above other elements
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textSecondary,
  },
  calendarView: {
    // Remove absolute positioning for now
    marginBottom: 30, // Space for the drag handle
  },
});

export default CombinedCalendar;
