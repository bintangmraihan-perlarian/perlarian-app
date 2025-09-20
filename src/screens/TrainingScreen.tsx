import React, { useState, useRef, useEffect, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Animated, ActivityIndicator, RefreshControl, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import ProgramSection from '../components/ProgramSection';
import TrainingDescriptionCard from '../components/TrainingDescriptionCard';
import { DarkModeContext } from '../contexts/DarkModeContext';
import AIChatBox from '../components/AIChatBox';
import CombinedCalendar from '../components/CombinedCalendar';
import AddTrainingModal from '../components/AddTrainingModal';
import CreateAITrainingModal from '../components/CreateAITrainingModal';
import TrainingCard from '../components/TrainingCard';
import { mapTailwindColor } from '../utils/colorUtils';
import { formatDateForApi } from '../utils/dateUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface TrainingSession {
  id: string;
  distance: string;
  date: string;
  pace: string;
  color: string;
  _id?: string;
  name?: string;
  description?: string;
  scheduledDate?: string;
  duration?: number;
  intensity?: string;
  category?: string;
  title?: string;
  program?: string;
  paceRange?: string;
  periodization?: string;
}

// Helper function to map API data to our interface
const mapApiDataToTrainingSession = (apiData: any): TrainingSession => {
  return {
    id: apiData._id || Math.random().toString(),
    _id: apiData._id,
    name: apiData.title || '',
    title: apiData.title || '',
    program: apiData.program || '',
    paceRange: apiData.paceRange || '',
    description: apiData.periodization || '',
    distance: apiData.program || '0k',
    date: apiData.date || '',
    pace: apiData.paceRange || "Pace: N/A",
    color: mapTailwindColor(apiData.color) || apiData.color || Colors.endurance,
    scheduledDate: apiData.date || '',
    duration: apiData.duration || 0,
    intensity: apiData.intensity || '',
    category: apiData.category || '',
    periodization: apiData.periodization || '',
  };
};

export default function TrainingScreen() {
  const darkModeContext = useContext(DarkModeContext);
  const isDarkMode = darkModeContext?.isDarkMode || false;
  const { getLocalizedString } = useLocalizedString();
  const [trainingData, setTrainingData] = useState<TrainingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<TrainingSession | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [showCreateAI, setShowCreateAI] = useState(false);
  const [todaysTrainingPlan, setTodaysTrainingPlan] = useState<any>(null);
  const [todaysTrainingLoading, setTodaysTrainingLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [hasFutureAIPlan, setHasFutureAIPlan] = useState(false);
  
  const toggleAnim = useRef(new Animated.Value(0)).current; // For toggle animation
  const scrollViewRef = useRef<ScrollView>(null);
  const cardRefs = useRef<{[key: string]: number}>({});
  const today = new Date();

  // Reset selected date to today when screen loses focus
  useFocusEffect(
    React.useCallback(() => {
      // Reset to today when screen gains focus
      setSelectedDate(new Date());
      
      // Optional: return a cleanup function if needed
      return () => {
        // This runs when the screen loses focus
      };
    }, [])
  );


  // Fetch training plans from API
  useEffect(() => {
    fetchTrainingPlans();
    fetchTodaysTrainingPlan();
  }, []);

  const fetchTodaysTrainingPlan = async () => {
    try {
      setTodaysTrainingLoading(true);
      
      // Format today's date as DD-MM-YYYY
      const today = new Date();
      const formattedDate = formatDateForApi(today);
      
      const response = await ApiService.getTrainingPlanByDate(formattedDate);
      
      if (response.success && response.data) {
        // Parse the new API response structure
        const trainingPlanResponse = response.data;
        
        if (trainingPlanResponse.trainingPlans && trainingPlanResponse.trainingPlans.length > 0) {
          const trainingPlans = trainingPlanResponse.trainingPlans[0].trainingPlan;
          
          // Find today's training plan
          const todaysPlan = trainingPlans.find((plan: any) => plan.date === formattedDate);
          
          if (todaysPlan) {
            setTodaysTrainingPlan(todaysPlan);
          } else {
            setTodaysTrainingPlan(null);
          }
        } else {
          setTodaysTrainingPlan(null);
        }
      } else {
        setTodaysTrainingPlan(null);
      }
    } catch (error) {
      console.error('Error fetching today\'s training plan:', error);
      setTodaysTrainingPlan(null);
    } finally {
      setTodaysTrainingLoading(false);
    }
  };

  const fetchTrainingPlans = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🏃 Fetching training plans...');
      const response = await ApiService.getTrainingPlans();

      if (response.success && response.data) {
        console.log('✅ Training plans fetched successfully:', response.data);
        
        // Parse the nested API response structure
        let plans = [];
        if (response.data.trainingPlans && Array.isArray(response.data.trainingPlans)) {
          // The API returns: { trainingPlans: [{ trainingPlan: [...] }] }
          const firstTrainingPlan = response.data.trainingPlans[0];
          if (firstTrainingPlan && firstTrainingPlan.trainingPlan) {
            plans = firstTrainingPlan.trainingPlan;
          }
        } else if (Array.isArray(response.data)) {
          plans = response.data;
        } else {
          console.warn('⚠️ Unexpected response structure:', response.data);
          plans = [];
        }

        console.log('📋 Processing', plans.length, 'training plans');
        const mappedData = plans.map(mapApiDataToTrainingSession);
        
        // Check if there are any AI-generated plans later than today
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to start of day for comparison
        
        const hasFutureAIPlan = plans.some((plan: any) => {
          // Check if plan is AI-generated
          if (plan.generatedby !== 'ai') return false;
          
          // Parse the plan date (DD-MM-YYYY format)
          const [day, month, year] = plan.date.split('-').map(Number);
          const planDate = new Date(year, month - 1, day); // month is 0-indexed
          planDate.setHours(0, 0, 0, 0); // Set to start of day for comparison
          
          // Check if plan date is later than today
          return planDate > today;
        });
        
        setHasFutureAIPlan(hasFutureAIPlan);
        
        // Sort from oldest to newest based on scheduledDate
        const sortedData = mappedData.sort((a: TrainingSession, b: TrainingSession) => {
          if (!a.scheduledDate || !b.scheduledDate) return 0;
          
          // Parse DD-MM-YYYY format
          const [dayA, monthA, yearA] = a.scheduledDate.split('-').map(Number);
          const [dayB, monthB, yearB] = b.scheduledDate.split('-').map(Number);
          
          const dateA = new Date(yearA, monthA - 1, dayA);
          const dateB = new Date(yearB, monthB - 1, dayB);
          
          return dateA.getTime() - dateB.getTime();
        });
        
        setTrainingData(sortedData);
      } else {
        console.error('❌ Failed to fetch training plans:', response.error);
        setError(response.error || 'Failed to fetch training plans');
      }
    } catch (error) {
      console.error('💥 Error fetching training plans:', error);
      setError('Unable to load training data');
    } finally {
      setLoading(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTrainingPlans();
    setRefreshing(false);
  };

  // Animate toggle when showCalendar changes
  React.useEffect(() => {
    Animated.timing(toggleAnim, {
      toValue: showCalendar ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [showCalendar]);

  // Get training plan for selected date
  const selectedDateTrainingPlan = trainingData.find(training => training.scheduledDate === `${String(selectedDate.getDate()).padStart(2, '0')}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${selectedDate.getFullYear()}`) || null;

  // Scroll to selected training card in calendar view
  const scrollToSelectedTraining = useCallback(() => {
    if (!showCalendar || !scrollViewRef.current) return;
    
    // Format selected date as DD-MM-YYYY
    const formattedDate = `${String(selectedDate.getDate()).padStart(2, '0')}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${selectedDate.getFullYear()}`;
    
    // Find training for selected date
    const trainingIndex = trainingData.findIndex(training => training.scheduledDate === formattedDate);
    
    if (trainingIndex !== -1 && cardRefs.current[trainingIndex] !== undefined) {
      // Scroll to the position of the card
      scrollViewRef.current.scrollTo({
        y: cardRefs.current[trainingIndex],
        animated: true,
      });
    }
  }, [showCalendar, selectedDate, trainingData]);

  // Call scroll function when selectedDate changes in calendar view
  useEffect(() => {
    if (showCalendar) {
      // Small delay to ensure layout is complete
      const timer = setTimeout(() => {
        scrollToSelectedTraining();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [selectedDate, showCalendar, scrollToSelectedTraining]);

  return (
    <SafeAreaView
    edges={['top', 'left', 'right']} // <-- ADD THIS PROP
    style={[styles.container, { backgroundColor: isDarkMode ? Colors.dark.surface : Colors.background }]}>
      {/* Header with title and controls */}
      <View style={[styles.headerBackground, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
        <View style={styles.headerContainer}>
          {/* Title and controls row */}
          <View style={styles.titleControlsRow}>
            <Text style={[styles.title, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('upcoming_training')}</Text>
            
            {/* Controls row */}
            <View style={styles.controlsRow}>
              {/* Left side - Toggle buttons for list/calendar view */}
              <View style={[styles.toggleContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
                <Animated.View
                  style={[
                    styles.animatedToggleHighlight,
                    {
                      transform: [{
                        translateX: toggleAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 44] // Move highlight from left to right
                        })
                      }]
                    }
                  ]}
                />
                <TouchableOpacity
                  style={styles.toggleButton}
                  onPress={() => setShowCalendar(false)}
                >
                  <Ionicons 
                    name="list" 
                    size={20} 
                    color={!showCalendar ? (isDarkMode ? Colors.dark.text : Colors.text) : (isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary)} 
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.toggleButton}
                  onPress={() => setShowCalendar(true)}
                >
                  <Ionicons 
                    name="calendar" 
                    size={20} 
                    color={showCalendar ? (isDarkMode ? Colors.dark.text : Colors.text) : (isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary)} 
                  />
                </TouchableOpacity>
              </View>

              {/* Add button */}
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setShowAddModal(true)}
              >
                <Ionicons name="add" size={24} color={isDarkMode ? Colors.dark.text : Colors.text} />
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Combined calendar with draggable handle */}
          <CombinedCalendar
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            trainingData={trainingData}
            isDarkMode={isDarkMode}
          />
        </View>
      </View>

      <View style={[styles.contentContainer, isDarkMode && { backgroundColor: Colors.dark.background }]}>
        
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={[styles.loadingText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('loading_training_plans')}</Text>
          </View>
        )}
        {error && (
          <View style={[styles.errorContainer, isDarkMode && { backgroundColor: Colors.error + '40' }]}>
            <Text style={[styles.errorText, isDarkMode && { color: Colors.error }]}>⚠️ {error}</Text>
            <TouchableOpacity 
              style={[styles.retryButton, isDarkMode && { backgroundColor: Colors.primary }]}
              onPress={fetchTrainingPlans}
            >
              <Text style={[styles.retryText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('retry')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={[styles.loadingText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('loading_training_plans')}</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={[styles.errorText, isDarkMode && { color: Colors.error }]}>{getLocalizedString('failed_to_load_training_data')}</Text>
            <TouchableOpacity 
              style={[styles.retryButton, isDarkMode && { backgroundColor: Colors.primary }]}
              onPress={fetchTrainingPlans}
            >
              <Text style={[styles.retryText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('retry')}</Text>
            </TouchableOpacity>
          </View>
        ) : trainingData.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={[styles.emptyText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('no_training_plans_found')}</Text>
            <Text style={[styles.emptySubtext, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('training_plans_will_appear_here')}</Text>
          </View>
      ) : showCalendar ? (
        // Calendar view - Show training cards
        <ScrollView 
          ref={scrollViewRef}
          style={[styles.scrollView, isDarkMode && { backgroundColor: Colors.dark.background }]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
          <View style={styles.calendarContainer}>
            {trainingData.map((training, index) => (
              <View
                key={training.id}
                onLayout={(event) => {
                  const { y } = event.nativeEvent.layout;
                  cardRefs.current[index] = y;
                }}
              >
                <TrainingCard
                  title={training.title || ''}
                  program={training.program || ''}
                  paceRange={training.paceRange || ''}
                  color={training.color || Colors.primary}
                  date={training.scheduledDate || ''}
                  periodization={training.periodization || ''}
                  isDarkMode={isDarkMode}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        // Show selected date's training card when list view is selected (default)
        <View style={[styles.contentContainer, isDarkMode && { backgroundColor: Colors.dark.background }]}>
          <View style={[styles.programSectionContainer, isDarkMode && { backgroundColor: Colors.dark.background }]}>
            <View style={[styles.programCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              {todaysTrainingLoading ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : selectedDateTrainingPlan ? (
                <ProgramSection
                  title={selectedDateTrainingPlan.title || ''}
                  program={selectedDateTrainingPlan.program || ''}
                  paceRange={selectedDateTrainingPlan.paceRange || ''}
                  color={selectedDateTrainingPlan.color || Colors.primary}
                />
              ) : (
              <Text style={[styles.noProgramText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('no_training_program_for_date')}</Text>
              )}
            </View>
          </View>
          
          {/* Training Type Explanation Card */}
          {selectedDateTrainingPlan && selectedDateTrainingPlan.title && (
            <TrainingDescriptionCard
              title={selectedDateTrainingPlan.title}
              color={selectedDateTrainingPlan.color || Colors.primary}
              isDarkMode={isDarkMode}
            />
          )}
        </View>
      )}
      </View>

      <AddTrainingModal 
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onTrainingAdded={fetchTrainingPlans}
        isDarkMode={isDarkMode}
      />
      
      <CreateAITrainingModal
        visible={showCreateAI}
        onClose={() => setShowCreateAI(false)}
        onTrainingAdded={fetchTrainingPlans}
        isDarkMode={isDarkMode}
      />
      
      {/* Floating AI Button */}
      <TouchableOpacity 
        style={[styles.floatingAIButton, { backgroundColor: hasFutureAIPlan ? '#00C4CC' : '#facc15' }]}
        onPress={() => hasFutureAIPlan ? setShowAIChat(true) : setShowCreateAI(true)}
      >
        <Ionicons name="sparkles" size={24} color="white" />
      </TouchableOpacity>
      
      {/* AI Chat Box */}
      <AIChatBox 
        isVisible={showAIChat}
        onClose={() => setShowAIChat(false)}
        trainingPlan={trainingData}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerBackground: {
    backgroundColor: Colors.background,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5', // Maintain the light grey background for content area
    paddingTop: Spacing.sm, // Add some padding at the top for proper spacing
  },
  headerContainer: {
    flexDirection: 'column',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  titleControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
    gap: Spacing.sm,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: 4,
    position: 'relative', // Needed for absolute positioning of highlight
  },
  toggleButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
    zIndex: 2, // Ensure buttons are above the highlight
  },
  activeToggleButton: {
    backgroundColor: Colors.primary,
  },
  animatedToggleHighlight: {
  position: 'absolute',
  width: 40,
  height: 40,
  borderRadius: BorderRadius.md,
  backgroundColor: Colors.primary,
  left: 6,
  top: 4, // <-- FIXED: Accounts for the parent's padding: 4
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  loadingText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.error + '20',
    borderRadius: BorderRadius.md,
  },
  errorText: {
    fontSize: FontSizes.sm,
    color: Colors.error,
    flex: 1,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  retryText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    fontWeight: 'bold',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  emptyText: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptySubtext: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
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
  programSectionContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: '#f5f5f5', // Match content container background
  },
  calendarContainer: {
    paddingVertical: Spacing.md,
    top: 10,
  },
  programCard: {
    backgroundColor: '#FFFFFF', // White background for the card itself
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  noProgramText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  explanationCardContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: '#f5f5f5',
  },
  explanationCardOuter: {
    borderRadius: 16,
    padding: 8,
    margin: 0,
    position: 'relative',
    overflow: 'hidden',
  },
  explanationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  explanationCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  sparkleIcon: {
    marginRight: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  explanationCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  explanationCardDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  aiText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
    opacity: 0.7,
    marginTop: 8,
  },
  floatingAIButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
