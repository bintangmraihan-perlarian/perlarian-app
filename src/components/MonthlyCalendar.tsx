import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import { formatDateForApi } from '../utils/dateUtils';
import { getMonthDatesByWeeks } from '../utils/calendarUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface MonthlyCalendarProps {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  trainingData: any[];
  isDarkMode: boolean;
}

const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({ 
  selectedDate, 
  setSelectedDate, 
  trainingData,
  isDarkMode
}) => {
  const { getLocalizedString } = useLocalizedString();
  const [currentMonth, setCurrentMonth] = useState(selectedDate.getMonth());
  const [currentYear, setCurrentYear] = useState(selectedDate.getFullYear());

  const weeks = getMonthDatesByWeeks(currentYear, currentMonth);

  // Create array of localized day abbreviations
  const localizedDays: string[] = [
    getLocalizedString('monday'),
    getLocalizedString('tuesday'),
    getLocalizedString('wednesday'),
    getLocalizedString('thursday'),
    getLocalizedString('friday'),
    getLocalizedString('saturday'),
    getLocalizedString('sunday')
  ];
  
  // Create array of localized month names
  const localizedMonths: string[] = [
    getLocalizedString('january'),
    getLocalizedString('february'),
    getLocalizedString('march'),
    getLocalizedString('april'),
    getLocalizedString('may'),
    getLocalizedString('june'),
    getLocalizedString('july'),
    getLocalizedString('august'),
    getLocalizedString('september'),
    getLocalizedString('october'),
    getLocalizedString('november'),
    getLocalizedString('december')
  ];

  const handlePreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const monthYearTitle = `${localizedMonths[currentMonth]} ${currentYear}`;

  return (
    <View style={[styles.monthlyCalendarContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
      {/* Month navigation */}
      <View style={styles.monthNavigationContainer}>
        <TouchableOpacity onPress={handlePreviousMonth} style={styles.navButton}>
          <Ionicons 
            name="chevron-back" 
            size={20} 
            color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} 
          />
        </TouchableOpacity>
        
        <Text style={[styles.monthYearTitle, isDarkMode && { color: Colors.dark.text }]}>
          {monthYearTitle}
        </Text>
        
        <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
          <Ionicons 
            name="chevron-forward" 
            size={20} 
            color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} 
          />
        </TouchableOpacity>
      </View>
      
      {/* Day headers - matching weekly calendar style */}
      <View style={[styles.monthlyCalendarGrid, { marginBottom: -Spacing.xs }]}>
        {localizedDays.map((day, index) => (
          <View 
            key={index} 
            style={styles.monthlyCalendarDayColumn}
          >
            <Text 
              style={[
                styles.monthlyCalendarDayText,
                isDarkMode && { color: Colors.dark.textSecondary }
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>
      
      {/* Calendar grid - arranged in weeks */}
      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.monthlyCalendarGrid}>
          {week.map(({ date, isCurrentMonth }, dayIndex) => {
            const isToday = date.toDateString() === new Date().toDateString();
            const isSelected = date.toDateString() === selectedDate.toDateString();
            
            // Format date as DD-MM-YYYY to match training plan format
            const formattedDate = formatDateForApi(date);
            // Find training plans for this date
            const trainingsForDate = trainingData.filter(training => training.scheduledDate === formattedDate);
            
            return (
              <TouchableOpacity 
                key={dayIndex} 
                style={[
                  styles.monthlyCalendarDayColumn,
                  !isCurrentMonth && styles.monthlyCalendarOtherMonthDay
                ]}
                onPress={() => isCurrentMonth && setSelectedDate(date)}
                disabled={!isCurrentMonth}
              >
                {/* Today's marker - vertical pill shape */}
                {isToday && <View style={[styles.monthlyCalendarTodayMarker, isDarkMode && { backgroundColor: Colors.primary + '40' }]} />}
                
                {/* Selected date marker */}
                {isSelected && !isToday && (
                  <View style={[styles.monthlyCalendarSelectedMarker, isDarkMode && { backgroundColor: Colors.primary + '20' }]} />
                )}
                
                {/* Date */}
                <Text 
                  style={[
                    styles.monthlyCalendarDateText,
                    !isCurrentMonth && styles.monthlyCalendarOtherMonthDateText,
                    isDarkMode && { color: Colors.dark.text },
                    isDarkMode && !isCurrentMonth && { color: Colors.dark.textSecondary },
                    isToday && styles.monthlyCalendarTodayText,
                    isToday && isDarkMode && { color: Colors.primary },
                    isSelected && styles.monthlyCalendarSelectedText,
                  ]}
                >
                  {date.getDate()}
                </Text>
                
                {/* Training indicators */}
                <View style={styles.trainingIndicatorsContainer}>
                  {trainingsForDate.map((training, idx) => (
                    <View 
                      key={idx} 
                      style={[
                        styles.trainingIndicator,
                        { backgroundColor: training.color }
                      ]} 
                    />
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  monthlyCalendarContainer: {
    marginVertical: Spacing.sm,
    marginTop: Spacing.md
  },
  monthNavigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  monthYearTitle: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: Colors.text,
  },
  navButton: {
    padding: Spacing.xs,
  },
  monthlyCalendarGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  monthlyCalendarDayColumn: {
    alignItems: 'center',
    width: 30,
    position: 'relative',
    paddingTop: Spacing.md,
    minHeight: 50, // Fixed height to ensure consistency
  },
  monthlyCalendarDayText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    zIndex: 2,
    paddingVertical: Spacing.xs,
  },
  monthlyCalendarDateText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    textAlign: 'center',
    zIndex: 2,
  },
  monthlyCalendarOtherMonthDateText: {
    color: Colors.textSecondary,
  },
  monthlyCalendarOtherMonthDay: {
    opacity: 0.5, // Fade out non-current month days
  },
  monthlyCalendarTodayMarker: {
    backgroundColor: '#FF7657' + '20', // Subtle orange background with opacity
    borderRadius: BorderRadius.lg,
    position: 'absolute',
    top: -1,
    bottom: -1,
    left: -Spacing.xs,
    right: -Spacing.xs,
    zIndex: 1,
  },
  monthlyCalendarSelectedMarker: {
    backgroundColor: Colors.primary + '20', // Subtle primary background with opacity
    borderRadius: BorderRadius.lg,
    position: 'absolute',
    top: -1,
    bottom: -1,
    left: -Spacing.xs,
    right: -Spacing.xs,
    zIndex: 1,
  },
  monthlyCalendarTodayText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  monthlyCalendarSelectedText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  trainingIndicatorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 4,
  },
  trainingIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 2,
    marginVertical: 1,
  },
});

export default MonthlyCalendar;
