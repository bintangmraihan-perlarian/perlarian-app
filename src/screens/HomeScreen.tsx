import { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import AuthStorage from '../services/authStorage';
import { DarkModeContext } from '../contexts/DarkModeContext';
import ProgramSection from '../components/ProgramSection';
import RunningAnalyze from '../components/RunningAnalyze';
import LogTrainingModal from '../components/LogTrainingModal';
import { mapTailwindColor } from '../utils/colorUtils';
import { formatDateForApi, getStartOfWeek, getEndOfWeek } from '../utils/dateUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface User {
  id: string;
  name: string;
  email: string;
  profilePicture?: string;
}

interface TrainingPlan {
  _id: string;
  date: string;
  title: string;
  program?: string;
  paceRange?: string;
  color?: string;
  periodization?: string;
  generatedby?: string;
  trainingdistance?: number;
  trainingpace?: number;
  traininghr?: number;
  trainingtime?: number;
  // Add other fields as needed
}

interface ProgressData {
  trainingDistance: number;
  programDistance: number;
}

interface TrainingPlanResponse {
  trainingPlans: Array<{
    _id: string;
    userEmail: string;
    trainingPlan: TrainingPlan[];
    createdAt: string;
    __v: number;
  }>;
}

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [trainingPlan, setTrainingPlan] = useState<TrainingPlan | null>(null);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [yesterdayTraining, setYesterdayTraining] = useState<TrainingPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [trainingLoading, setTrainingLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(true);
  const [yesterdayTrainingLoading, setYesterdayTrainingLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trainingError, setTrainingError] = useState<string | null>(null);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [yesterdayTrainingError, setYesterdayTrainingError] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ visible: boolean; message: string; x: number; y: number }>({ 
    visible: false, 
    message: '', 
    x: 0, 
    y: 0 
  });
  const [refreshing, setRefreshing] = useState(false);
  const [isLogTrainingModalVisible, setIsLogTrainingModalVisible] = useState(false);
  const darkModeContext = useContext(DarkModeContext);
  const isDarkMode = darkModeContext?.isDarkMode || false;
  const { getLocalizedString } = useLocalizedString();

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchTrainingPlan();
      fetchProgressData();
      fetchYesterdayTraining();
    }
  }, [user]);


  const fetchProgressData = async () => {
    try {
      setProgressLoading(true);
      setProgressError(null);

      // Get current week range (Monday to Sunday)
      const today = new Date();
      const startOfWeek = getStartOfWeek(today);
      const endOfWeek = getEndOfWeek(today);
      
      // Calculate total distances for the week
      let totalTrainingDistance = 0;
      let totalProgramDistance = 0;
      
      // Fetch data for each day of the week
      const dates = [];
      for (let d = new Date(startOfWeek); d <= endOfWeek; d.setDate(d.getDate() + 1)) {
        dates.push(new Date(d));
      }
      
      // Fetch training plan for each date
      for (const date of dates) {
        const formattedDate = formatDateForApi(date);
        const response = await ApiService.getTrainingPlanByDate(formattedDate);
        
        if (response.success && response.data) {
          const trainingPlanResponse = response.data as TrainingPlanResponse;
          
          if (trainingPlanResponse.trainingPlans && trainingPlanResponse.trainingPlans.length > 0) {
            const trainingPlans = trainingPlanResponse.trainingPlans[0].trainingPlan;
            
            // Find training plan for the specific date
            const planForDate = trainingPlans.find(plan => plan.date === formattedDate);
            
            if (planForDate) {
              // Extract program distance from program field (e.g., "10k" -> 10, "HM" -> 21.1, "FM" -> 42.2)
              if (planForDate.program) {
                const program = planForDate.program.toLowerCase();
                let programDistance = 0;
                
                if (program === 'hm') {
                  programDistance = 21.1; // Half Marathon
                } else if (program === 'fm') {
                  programDistance = 42.2; // Full Marathon
                } else {
                  // Handle numeric distances (e.g., "10k" -> 10)
                  const numericValue = parseFloat(program.replace(/[^\d.-]/g, ''));
                  if (!isNaN(numericValue)) {
                    programDistance = numericValue;
                  }
                }
                
                totalProgramDistance += programDistance;
              }
              
              // Use actual training distance from the training plan data
              if (planForDate.trainingdistance && !isNaN(planForDate.trainingdistance)) {
                totalTrainingDistance += planForDate.trainingdistance;
              }
            }
          }
        }
      }
      
      setProgressData({
        trainingDistance: totalTrainingDistance,
        programDistance: totalProgramDistance
      });
      
      console.log('✅ Progress data calculated successfully:', { totalTrainingDistance, totalProgramDistance });
    } catch (error) {
      console.error('💥 Error calculating progress data:', error);
      setProgressError('Unable to calculate progress data');
      // Use mock data as fallback
      setProgressData({
        trainingDistance: 15,
        programDistance: 25
      });
    } finally {
      setProgressLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      setError(null);

      // First try to get user from stored auth data
      const authData = await AuthStorage.getAuthData();
      if (authData?.user) {
        setUser({
          id: authData.user.id,
          name: authData.user.name,
          email: authData.user.email,
          profilePicture: authData.user.picture
        });
      }

      // Then fetch fresh data from API
      const response = await ApiService.getCurrentUser();
      
      if (response.success && response.data?.user) {
        setUser({
          id: response.data.user._id,
          name: response.data.user.name,
          email: response.data.user.email,
          profilePicture: response.data.user.photo
        });
        console.log('✅ Current user fetched successfully:', response.data);
      } else {
        console.error('❌ Failed to fetch current user:', response.error);
        setError(response.error || 'Failed to fetch user data');
      }
    } catch (error) {
      console.error('💥 Error fetching current user:', error);
      setError('Unable to load user data');
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = () => {
    if (loading) return 'Loading...';
    if (error) return 'User';
    return user?.name || 'Andi Bintang Muhammad Raihan';
  };

  const getAvatarInitial = () => {
    if (loading || error || !user?.name) return 'A';
    return user.name.charAt(0).toUpperCase();
  };

  const fetchTrainingPlan = async () => {
    try {
      setTrainingLoading(true);
      setTrainingError(null);

      const today = new Date();
      const formattedDate = formatDateForApi(today);
      
      const response = await ApiService.getTrainingPlanByDate(formattedDate);
      
      if (response.success && response.data) {
        // Parse the new API response structure
        const trainingPlanResponse = response.data as TrainingPlanResponse;
        
        if (trainingPlanResponse.trainingPlans && trainingPlanResponse.trainingPlans.length > 0) {
          const trainingPlans = trainingPlanResponse.trainingPlans[0].trainingPlan;
          
          // Find today's training plan
          const todaysPlan = trainingPlans.find(plan => plan.date === formattedDate);
          
          if (todaysPlan) {
            setTrainingPlan({
              _id: todaysPlan._id,
              date: todaysPlan.date,
              title: todaysPlan.title,
              program: todaysPlan.program,
              paceRange: todaysPlan.paceRange,
              color: mapTailwindColor(todaysPlan.color),
              periodization: todaysPlan.periodization,
              generatedby: todaysPlan.generatedby,
              trainingdistance: todaysPlan.trainingdistance
            });
          } else {
            setTrainingPlan(null);
          }
        } else {
          setTrainingPlan(null);
        }
        
        console.log('✅ Training plan fetched successfully:', response.data);
      } else {
        console.error('❌ Failed to fetch training plan:', response.error);
        setTrainingError(response.error || 'Failed to fetch training plan');
      }
    } catch (error) {
      console.error('💥 Error fetching training plan:', error);
      setTrainingError('Unable to load training plan');
    } finally {
      setTrainingLoading(false);
    }
  };

  const fetchYesterdayTraining = async () => {
    try {
      setYesterdayTrainingLoading(true);
      setYesterdayTrainingError(null);

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const formattedDate = formatDateForApi(yesterday);
      
      const response = await ApiService.getTrainingPlanByDate(formattedDate);
      
      if (response.success && response.data) {
        // Parse the new API response structure
        const trainingPlanResponse = response.data as TrainingPlanResponse;
        
        if (trainingPlanResponse.trainingPlans && trainingPlanResponse.trainingPlans.length > 0) {
          const trainingPlans = trainingPlanResponse.trainingPlans[0].trainingPlan;
          
          // Find yesterday's training plan
          const yesterdaysPlan = trainingPlans.find(plan => plan.date === formattedDate);
          
          if (yesterdaysPlan) {
            setYesterdayTraining({
              _id: yesterdaysPlan._id,
              date: yesterdaysPlan.date,
              title: yesterdaysPlan.title,
              program: yesterdaysPlan.program,
              paceRange: yesterdaysPlan.paceRange,
              color: mapTailwindColor(yesterdaysPlan.color),
              periodization: yesterdaysPlan.periodization,
              generatedby: yesterdaysPlan.generatedby,
              trainingdistance: yesterdaysPlan.trainingdistance,
              trainingpace: yesterdaysPlan.trainingpace,
              traininghr: yesterdaysPlan.traininghr,
              trainingtime: yesterdaysPlan.trainingtime
            });
          } else {
            setYesterdayTraining(null);
          }
        } else {
          setYesterdayTraining(null);
        }
        
        console.log('✅ Yesterday training plan fetched successfully:', response.data);
      } else {
        console.error('❌ Failed to fetch yesterday training plan:', response.error);
        setYesterdayTrainingError(response.error || 'Failed to fetch yesterday training plan');
      }
    } catch (error) {
      console.error('💥 Error fetching yesterday training plan:', error);
      setYesterdayTrainingError('Unable to load yesterday training plan');
    } finally {
      setYesterdayTrainingLoading(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh all data
    await Promise.all([
      fetchCurrentUser(),
      fetchTrainingPlan(),
      fetchProgressData(),
      fetchYesterdayTraining()
    ]);
    setRefreshing(false);
  };

  return (
    <SafeAreaView 
    edges={['top', 'left', 'right']} // <-- ADD THIS PROP
    style={[styles.container, { backgroundColor: isDarkMode ? Colors.dark.surface : Colors.background }]}
    >
      {/* Header with title and controls */}
      <View style={[styles.headerBackground, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
        <View style={styles.headerContainer}>          
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.userInfo}>
              <Text style={[styles.greeting, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('welcome_message')}</Text>
              <View style={styles.userNameContainer}>
                {loading && (
                  <ActivityIndicator 
                    size="small" 
                    color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} 
                    style={styles.loadingIndicator}
                  />
                )}
                <Text style={[styles.userName, isDarkMode && { color: Colors.dark.text }]}>{getDisplayName()}</Text>
              </View>
              {error && (
                <Text style={[styles.errorText, isDarkMode && { color: 'red' }]}>
                  {error}
                </Text>
              )}
            </View>
            <View style={styles.avatar}>
              {user?.profilePicture ? (
                <Image 
                  source={{ uri: user.profilePicture }} 
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={[styles.avatarText, isDarkMode && { color: Colors.dark.text }]}>{getAvatarInitial()}</Text>
              )}
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.contentContainer, isDarkMode && { backgroundColor: Colors.dark.background }]}>
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
          {/* Tooltip */}
          {tooltip.visible && (
            <View 
              style={{
                position: 'absolute',
                left: tooltip.x - 50,
                top: tooltip.y - 40,
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: 8,
                borderRadius: 4,
                zIndex: 1000,
              }}
            >
              <Text style={{ color: 'white', fontSize: 12 }}>{tooltip.message}</Text>
            </View>
          )}

          {/* Today's Training Plan Card */}
          <View style={styles.trainingSection}>
            <View style={[styles.trainingCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              {/* Card Title */}
              <Text style={[styles.sectionTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('todays_training')}</Text>
              
              {trainingLoading ? (
                <ActivityIndicator size="small" color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
              ) : trainingError ? (
                <Text style={[styles.errorText, isDarkMode && { color: 'red' }]}>{trainingError}</Text>
              ) : trainingPlan ? (
                // Check if training is completed (has trainingdistance)
                trainingPlan.trainingdistance && trainingPlan.trainingdistance > 0 ? (
                  <View style={styles.restDayContainer}>
                    <View style={styles.restDayImageContainer}>
                      <Image 
                        source={require('../../assets/trainingdone.png')} 
                        style={styles.restDayImage}
                      />
                    </View>
                    <Text style={[styles.restDayTitle, isDarkMode && { color: Colors.dark.text }]}>
                      {getLocalizedString('training_completed_title')}
                    </Text>
                    <Text style={[styles.restDayMessage, isDarkMode && { color: Colors.dark.textSecondary }]}>
                      {getLocalizedString('training_completed_rest_message')}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.trainingContent}>
                    {/* Program section with vertical line */}
                    <ProgramSection
                      title={trainingPlan.title}
                      program={trainingPlan.program}
                      paceRange={trainingPlan.paceRange}
                      color={trainingPlan.color}
                    />
                    
                    {/* Buttons Row */}
                    <View style={styles.buttonsRow}>
                      {/* Lihat Detail Button */}
                      <TouchableOpacity style={styles.detailButton} onPress={() => console.log('Lihat Detail pressed')}>
                        <Text style={styles.detailButtonText}>{getLocalizedString('view_details')}</Text>
                      </TouchableOpacity>
                      
                      {/* Tandai Selesai Button */}
                      <TouchableOpacity 
                        style={[styles.completeButton, isDarkMode && { backgroundColor: Colors.dark.background }]} 
                        onPress={() => setIsLogTrainingModalVisible(true)}
                      >
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                          <Ionicons 
                            name="checkmark" 
                            size={16} 
                            color={Colors.primary} 
                            style={styles.checkIcon}
                          />
                          <Text style={styles.completeButtonText}>
                            {getLocalizedString('mark_complete')}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </View>
                )
              ) : (
                <View style={styles.restDayContainer}>
                  <View style={styles.restDayImageContainer}>
                    <Image 
                      source={require('../../assets/homepage-rest.png')} 
                      style={styles.restDayImage}
                    />
                  </View>
                  <Text style={[styles.restDayMessage, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('rest_day_message')}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Weekly Progress Card */}
          <View style={styles.progressSection}>
            <View style={[styles.progressCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              <Text style={[styles.sectionTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('weekly_progress')}</Text>
              
              {progressLoading ? (
                <ActivityIndicator size="small" color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
              ) : progressError ? (
                <Text style={[styles.errorText, isDarkMode && { color: 'red' }]}>{progressError}</Text>
              ) : progressData ? (
                <>
                  <Text style={[styles.progressText, isDarkMode && { color: Colors.dark.textSecondary }]}>
                    {getLocalizedString('weekly_distance')} {progressData.trainingDistance.toFixed(2)} km / {progressData.programDistance} km
                  </Text>
                  
                  {/* Progress Bar */}
                  <View style={[styles.progressBarContainer, isDarkMode && { backgroundColor: Colors.dark.border }]}>
                    <View 
                      style={[
                        styles.progressBar, 
                        {
                          width: `${Math.min(100, (progressData.trainingDistance / progressData.programDistance) * 100)}%`,
                          backgroundColor: Colors.primary
                        }
                      ]} 
                    />
                  </View>
                </>
              ) : (
                <Text style={[styles.noProgressText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('no_progress_data')}</Text>
              )}
            </View>
          </View>

          {/* Yesterday's Training Analysis Card */}
          <View style={styles.progressSection}>
            <View style={[styles.progressCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              {yesterdayTrainingLoading ? (
                <ActivityIndicator size="small" color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
              ) : yesterdayTrainingError ? (
                <Text style={[styles.errorText, isDarkMode && { color: 'red' }]}>{yesterdayTrainingError}</Text>
              ) : yesterdayTraining ? (
                <>
                  <Text style={[styles.sectionTitle, { color: yesterdayTraining.color || Colors.text }, isDarkMode && { color: yesterdayTraining.color || Colors.dark.text }]}>
                    {getLocalizedString('yesterdays_analysis')} {yesterdayTraining.title} Kemarin
                  </Text>
                  
                  <RunningAnalyze 
                    trainingData={yesterdayTraining} 
                    isDarkMode={isDarkMode}
                    color={yesterdayTraining.color}
                  />
                  
                  {/* Gray horizontal line separator */}
                  <View style={[styles.separator, isDarkMode && { backgroundColor: Colors.dark.border }]} />
                  
                  {/* Masukkan hasil latihan button */}
                  <TouchableOpacity style={styles.inputButton} onPress={() => console.log('Masukkan hasil latihan pressed')}>
                    <Text style={styles.inputButtonText}>{getLocalizedString('enter_training_results')}</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <Text style={[styles.noProgressText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('no_progress_data')}</Text>
              )}
            </View>
          </View>
        </ScrollView>
        
        {/* Log Training Modal */}
        <LogTrainingModal
          visible={isLogTrainingModalVisible}
          onClose={() => setIsLogTrainingModalVisible(false)}
          onTrainingAdded={() => {
            // Refresh data when training is added
            fetchTrainingPlan();
            fetchProgressData();
            fetchYesterdayTraining();
            setIsLogTrainingModalVisible(false);
          }}
          isDarkMode={isDarkMode}
          trainingPlan={trainingPlan ? { _id: trainingPlan._id, planId: '68b67b5cf97dd22f76cc1c19' } : undefined}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5', // subtle very light gray to match ProfileScreen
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
    paddingVertical: Spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  userNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  loadingIndicator: {
    marginRight: Spacing.xs,
  },
  errorText: {
    fontSize: FontSizes.sm,
    color: 'red',
    marginTop: Spacing.xs,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarText: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  trainingSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  trainingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    position: 'relative',
  },
  trainingContent: {
    flex: 1,
  },
  restDayContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restDayTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginVertical: Spacing.md,
  },
  restDayMessage: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: Spacing.md,
  },
  restDayImageContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  restDayImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  progressSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  progressText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  noProgressText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    padding: Spacing.lg,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  inputButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  inputButtonText: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
 },
 detailButton: {
    backgroundColor: Colors.primary, // Yellow background
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    flex: 1,
  },
  detailButtonText: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: '#FFFFFF', // White text
  },
  completeButton: {
    backgroundColor: '#FFFFFF',
    borderColor: Colors.primary,
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    flex: 1,
    marginLeft: Spacing.md,
  },
  completeButtonText: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  checkIcon: {
    marginRight: Spacing.xs,
  },
});
