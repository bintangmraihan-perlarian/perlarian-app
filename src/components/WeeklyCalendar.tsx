import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import { formatDateForApi } from '../utils/dateUtils';
import { getCurrentWeekDates } from '../utils/calendarUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface WeeklyCalendarProps {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  trainingData: any[];
  isDarkMode: boolean;
}

const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({ 
  selectedDate, 
  setSelectedDate, 
  trainingData,
  isDarkMode
}) => {
  const { getLocalizedString } = useLocalizedString();
  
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

  return (
    <View style={[styles.weeklyCalendarContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
      {/* Week header */}
      <View style={styles.monthNavigationContainer}>
        <Text style={[styles.monthYearTitle, isDarkMode && { color: Colors.dark.text }]}>
          {getLocalizedString('this_week')}
        </Text>
      </View>
      
      {/* Day headers - matching monthly calendar style */}
      <View style={[styles.weeklyCalendarGrid, { marginBottom: -Spacing.xs }]}>
        {localizedDays.map((day, index) => (
          <View 
            key={index} 
            style={styles.weeklyCalendarDayColumn}
          >
            <Text 
              style={[
                styles.weeklyCalendarDayText,
                isDarkMode && { color: Colors.dark.textSecondary }
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>
      
      {/* Date grid */}
      <View style={styles.weeklyCalendarGrid}>
        {getCurrentWeekDates().map((date, index) => {
          const isToday = date.toDateString() === new Date().toDateString();
          const isSelected = date.toDateString() === selectedDate.toDateString();
          // Format date as DD-MM-YYYY to match training plan format
          const formattedDate = formatDateForApi(date);
          // Find training plans for this date
          const trainingsForDate = trainingData.filter(training => training.scheduledDate === formattedDate);
          return (
            <TouchableOpacity 
              key={index} 
              style={styles.weeklyCalendarDayColumn}
              onPress={() => setSelectedDate(date)}
            >
              {/* Today's marker - vertical pill shape */}
              {isToday && <View style={[styles.weeklyCalendarTodayMarker, isDarkMode && { backgroundColor: Colors.primary + '40' }]} />}
              
              {/* Selected date marker */}
              {isSelected && !isToday && (
                <View style={[styles.weeklyCalendarSelectedMarker, isDarkMode && { backgroundColor: Colors.primary + '20' }]} />
              )}
              
              {/* Date */}
              <Text 
                style={[
                  styles.weeklyCalendarDateText,
                  isDarkMode && { color: Colors.dark.text },
                  isToday && styles.weeklyCalendarTodayText,
                  isToday && isDarkMode && { color: Colors.primary },
                  isSelected && styles.weeklyCalendarSelectedText,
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
    </View>
  );
};

const styles = StyleSheet.create({
  weeklyCalendarContainer: {
    marginVertical: Spacing.sm,
    marginTop: Spacing.md
  },
  monthNavigationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  monthYearTitle: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: Colors.text,
  },
  weeklyCalendarGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weeklyCalendarDayColumn: {
    alignItems: 'center',
    width: 30,
    position: 'relative',
    paddingTop: Spacing.md,
    minHeight: 50, // Fixed height to ensure consistency with monthly calendar
  },
  weeklyCalendarDayText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    zIndex: 2,
    paddingVertical: Spacing.xs,
  },
  weeklyCalendarDateText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    textAlign: 'center',
    zIndex: 2,
  },
  weeklyCalendarTodayMarker: {
    backgroundColor: '#FF7657' + '20', // Subtle orange background with opacity
    borderRadius: BorderRadius.lg,
    position: 'absolute',
    top: -1,
    bottom: -Spacing.xs,
    left: -Spacing.xs,
    right: -Spacing.xs,
    zIndex: 1,
  },
  weeklyCalendarSelectedMarker: {
    backgroundColor: Colors.primary + '20', // Subtle primary background with opacity
    borderRadius: BorderRadius.lg,
    position: 'absolute',
    top: -Spacing.xs,
    bottom: -Spacing.xs,
    left: -Spacing.xs,
    right: -Spacing.xs,
    zIndex: 1,
  },
  weeklyCalendarTodayText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  weeklyCalendarSelectedText: {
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

export default WeeklyCalendar;
