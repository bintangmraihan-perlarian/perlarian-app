import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ScrollView, Image, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import DatePicker from './DatePicker';
import ApiService from '../services/apiService';
import { useLocalizedString } from '../utils/languageUtils';

interface PackageModalProps {
  visible: boolean;
  onClose: () => void;
  subscriptionStatus?: string | null;
  subscriptionEndDate?: string | null;
  hasHadTrial?: boolean;
  userId: string | null;
  isDarkMode: boolean;
}

const getSubscriptionStatusText = (status: string | null | undefined, getLocalizedString: (key: string) => string): string => {
  switch (status) {
    case 'trialing':
      return getLocalizedString('subscription_status_trialing');
    case 'active':
      return getLocalizedString('subscription_status_active');
    case 'past_due':
      return getLocalizedString('subscription_status_past_due');
    case 'canceled':
      return getLocalizedString('subscription_status_canceled');
    case 'incomplete':
      return getLocalizedString('subscription_status_incomplete');
    case null:
    default:
      return getLocalizedString('subscription_status_inactive');
  }
};

const formatSubscriptionEndDate = (dateString: string | null | undefined): string => {
  if (!dateString) {
    return '-';
  }
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date');
    }
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (error) {
    console.error("Invalid date format for subscription end date:", dateString, error);
    return '-';
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

const PackageModal: React.FC<PackageModalProps> = ({ 
  visible, 
  onClose, 
  subscriptionStatus,
  subscriptionEndDate,
  hasHadTrial,
  userId,
  isDarkMode
}) => {
  const { getLocalizedString } = useLocalizedString();
  // Subscription Modal States
  const [showSubscriptionModalContent, setShowSubscriptionModalContent] = useState(false);
  type PlanCycle = '1m' | '6m' | '12m';
  const [planCycle, setPlanCycle] = useState<PlanCycle>('12m');
  const [paygEndDate, setPaygEndDate] = useState('');
  const [paygPriceInfo, setPaygPriceInfo] = useState({
    finalPrice: 0,
    totalDays: 0,
    discountPercent: 0,
    originalPrice: 0
  });
  // Sorry modal state
  const [showSorryModal, setShowSorryModal] = useState(false);
  // Trial confirmation modal state
  const [showTrialConfirmation, setShowTrialConfirmation] = useState(false);
  // Trial success modal state
  const [showTrialSuccess, setShowTrialSuccess] = useState(false);
  // Confetti animation state
  const [showConfetti, setShowConfetti] = useState(false);


  useEffect(() => {
    if (visible) {
      setTimeout(() => setShowSubscriptionModalContent(true), 10);
      // Only reset planCycle, keep paygEndDate if it was already set
      setPlanCycle('12m');
    } else {
      setShowSubscriptionModalContent(false);
    }
  }, [visible]);

  useEffect(() => {
    if (paygEndDate) {
      // Use current period end date instead of today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // Determine the start date for calculation
      let startDate = today;
      if (subscriptionEndDate) {
        const currentPeriodEnd = new Date(subscriptionEndDate);
        currentPeriodEnd.setHours(0, 0, 0, 0);
        // Use the later date between today and current period end
        startDate = currentPeriodEnd > today ? currentPeriodEnd : today;
      }
      
      const endDate = new Date(paygEndDate);
      endDate.setHours(0, 0, 0, 0);

      if (endDate > startDate) {
        const diffTime = endDate.getTime() - startDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        const pricePerDay = 100000 / 30;
        const originalPrice = pricePerDay * diffDays;
        
        let discount = 0;
        if (diffDays > 360) discount = 0.15;
        else if (diffDays > 210) discount = 0.10;
        else if (diffDays > 182) discount = 0.07;
        else if (diffDays > 92) discount = 0.03;
        
        const finalPrice = originalPrice * (1 - discount);
        
        setPaygPriceInfo({
          finalPrice: finalPrice,
          totalDays: diffDays,
          discountPercent: discount * 100,
          originalPrice: originalPrice
        });
      } else {
        setPaygPriceInfo({ finalPrice: 0, totalDays: 0, discountPercent: 0, originalPrice: 0 });
      }
    } else {
      setPaygPriceInfo({ finalPrice: 0, totalDays: 0, discountPercent: 0, originalPrice: 0 });
    }
  }, [paygEndDate, subscriptionEndDate]);

  const handleCloseSubscriptionModal = () => {
    setShowSubscriptionModalContent(false);
    // Reset the paygEndDate when closing the modal
    setPaygEndDate('');
    setTimeout(() => {
      onClose();
    }, 300);
  };


  // Helper function to get minimum date for pay-as-you-go
  const getMinDateForPayg = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (subscriptionEndDate) {
      const currentPeriodEnd = new Date(subscriptionEndDate);
      currentPeriodEnd.setHours(0, 0, 0, 0);
      // Use the later date between today and current period end
      const minDate = currentPeriodEnd > today ? currentPeriodEnd : today;
      // Add 1 day to ensure we can only select dates after the current period end
      minDate.setDate(minDate.getDate() + 1);
      return minDate;
    }
    
    // If no subscription end date, use tomorrow as minimum
    today.setDate(today.getDate() + 1);
    return today;
  };

  // Validate payg date selection
  useEffect(() => {
    if (paygEndDate) {
      const selectedDate = new Date(paygEndDate);
      // Check if the date is valid
      if (isNaN(selectedDate.getTime())) {
        setPaygEndDate('');
        return;
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let minAllowedDate = new Date(today);
      if (subscriptionEndDate) {
        const currentPeriodEnd = new Date(subscriptionEndDate);
        // Check if the subscription end date is valid
        if (!isNaN(currentPeriodEnd.getTime())) {
          currentPeriodEnd.setHours(0, 0, 0, 0);
          minAllowedDate = currentPeriodEnd > today ? currentPeriodEnd : today;
          // Add 1 day to ensure we can only select dates after the current period end
          minAllowedDate.setDate(minAllowedDate.getDate() + 1);
        }
      } else {
        // If no subscription end date, use tomorrow as minimum
        minAllowedDate.setDate(minAllowedDate.getDate() + 1);
      }
      
      // If selected date is before the minimum allowed date, reset it
      if (selectedDate < minAllowedDate) {
        setPaygEndDate('');
      }
    }
  }, [paygEndDate, subscriptionEndDate]);


  if (!visible) return null;

  return (
    <>
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCloseSubscriptionModal}
      >
        <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
          <View style={[styles.modalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
            <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: Colors.dark.border }]}>
              <Text style={[styles.modalTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('package_management_title')}</Text>
              <TouchableOpacity
                onPress={handleCloseSubscriptionModal}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={isDarkMode ? Colors.dark.text : Colors.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              style={styles.modalContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.packagesContainer}>
                {/* Card 1: Trial */}
                <View style={[
                  styles.packageCard, 
                  hasHadTrial === true ? styles.disabledCard : styles.trialCard,
                  isDarkMode && { backgroundColor: hasHadTrial === true ? Colors.dark.border : '#3b82f6' }
                ]}>
                  <Text style={[styles.packageTitle, { color: 'white' }]}>{getLocalizedString('free_trial_title')}</Text>
                  <Text style={[styles.packageDescription, { color: 'rgba(255, 255, 255, 0.9)' }]}>
                    {getLocalizedString('free_trial_description')}
                  </Text>
                  <TouchableOpacity 
                    disabled={hasHadTrial === true}
                    onPress={() => !hasHadTrial && setShowTrialConfirmation(true)}
                    style={[
                      styles.packageButton, 
                      styles.trialButton,
                      hasHadTrial === true && styles.disabledButton
                    ]}
                  >
                    <Text style={[
                      styles.packageButtonText, 
                      hasHadTrial === true ? styles.disabledButtonText : styles.trialButtonText
                    ]}>
                      {hasHadTrial === true ? getLocalizedString('trial_button_used') : getLocalizedString('trial_button_start')}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Card 2: Subscription */}
                <View style={[
                  styles.packageCard, 
                  styles.subscriptionCard,
                  isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border }
                ]}>
                  <Text style={[styles.packageTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('subscription_title')}</Text>
                  <Text style={[styles.packageDescription, isDarkMode && { color: Colors.dark.textSecondary }]}>
                    {getLocalizedString('subscription_description')}
                  </Text>
                  <View style={[
                    styles.cycleSelector, 
                    isDarkMode && { backgroundColor: Colors.dark.surface }
                  ]}>
                    <TouchableOpacity 
                      onPress={() => setPlanCycle('1m')} 
                      style={[
                        styles.cycleButton, 
                        planCycle === '1m' && styles.activeCycleButton,
                        isDarkMode && { 
                          backgroundColor: planCycle === '1m' ? Colors.primary : Colors.dark.surface,
                          borderColor: planCycle === '1m' ? Colors.primary : Colors.dark.border
                        }
                      ]}
                    >
                      <Text style={[
                        styles.cycleButtonText, 
                        planCycle === '1m' ? styles.activeCycleButtonText : isDarkMode ? { color: Colors.dark.text } : { color: Colors.text }
                      ]}>
                        {getLocalizedString('one_month_cycle')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => setPlanCycle('6m')} 
                      style={[
                        styles.cycleButton, 
                        planCycle === '6m' && styles.activeCycleButton,
                        isDarkMode && { 
                          backgroundColor: planCycle === '6m' ? Colors.primary : Colors.dark.surface,
                          borderColor: planCycle === '6m' ? Colors.primary : Colors.dark.border
                        }
                      ]}
                    >
                      <Text style={[
                        styles.cycleButtonText, 
                        planCycle === '6m' ? styles.activeCycleButtonText : isDarkMode ? { color: Colors.dark.text } : { color: Colors.text }
                      ]}>
                        {getLocalizedString('six_month_cycle')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => setPlanCycle('12m')} 
                      style={[
                        styles.cycleButton, 
                        planCycle === '12m' && styles.activeCycleButton,
                        isDarkMode && { 
                          backgroundColor: planCycle === '12m' ? Colors.primary : Colors.dark.surface,
                          borderColor: planCycle === '12m' ? Colors.primary : Colors.dark.border
                        }
                      ]}
                    >
                      <Text style={[
                        styles.cycleButtonText, 
                        planCycle === '12m' ? styles.activeCycleButtonText : isDarkMode ? { color: Colors.dark.text } : { color: Colors.text }
                      ]}>
                        {getLocalizedString('twelve_month_cycle')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={[styles.price, isDarkMode && { color: Colors.dark.text }]}>
                      {planCycle === '1m' && 'Rp100.000'}
                      {planCycle === '6m' && 'Rp91.667'}
                      {planCycle === '12m' && 'Rp83.334'}
                      <Text style={[styles.priceUnit, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('price_unit')}</Text>
                    </Text>
                    <Text style={[styles.totalPrice, isDarkMode && { color: Colors.dark.textSecondary }]}>
                      {planCycle === '6m' && `${getLocalizedString('total_payment')} Rp550.000`}
                      {planCycle === '12m' && `${getLocalizedString('total_payment')} Rp1.000.000`}
                    </Text>
                  </View>
                  <TouchableOpacity 
                    onPress={() => setShowSorryModal(true)}
                    style={[styles.packageButton, styles.subscriptionButton]}
                  >
                    <Text style={styles.packageButtonText}>{getLocalizedString('select_package_button')}</Text>
                  </TouchableOpacity>
                </View>

                {/* Card 3: Pay As You Go */}
                <View style={[
                  styles.packageCard, 
                  styles.paygCard,
                  isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border }
                ]}>
                  <Text style={[styles.packageTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('payg_title')}</Text>
                  <Text style={[styles.packageDescription, isDarkMode && { color: Colors.dark.textSecondary }]}>
                    {getLocalizedString('payg_description')}
                  </Text>
                  <View style={styles.dateInputContainer}>
                    <Text style={[styles.dateInputLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('select_end_date')}</Text>
                    <DatePicker
                      value={paygEndDate && !isNaN(new Date(paygEndDate).getTime()) ? new Date(paygEndDate) : new Date()}
                      onChange={(date) => {
                        // Format as ISO string to ensure proper parsing
                        const formattedDate = date.toISOString().split('T')[0];
                        setPaygEndDate(formattedDate);
                      }}
                      isDarkMode={isDarkMode}
                      minimumDate={getMinDateForPayg()}
                    />
                    {subscriptionEndDate && (
                      <Text style={[styles.dateInfo, isDarkMode && { color: Colors.dark.textSecondary }]}>
                        {getLocalizedString('end_date_min_info')} ({formatSubscriptionEndDate(subscriptionEndDate)})
                      </Text>
                    )}
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={[styles.price, isDarkMode && { color: Colors.dark.text }]}>{formatCurrency(paygPriceInfo.finalPrice)}</Text>
                    {paygPriceInfo.discountPercent > 0 ? (
                      <View>
                        <Text style={[styles.discountText, isDarkMode && { color: '#10B981' }]}>
                          <Text style={[styles.originalPrice, isDarkMode && { color: Colors.dark.textSecondary }]}>{formatCurrency(paygPriceInfo.originalPrice)}</Text>
                          {getLocalizedString('discount_text')} {paygPriceInfo.discountPercent.toFixed(0)}%
                        </Text>
                        <Text style={[styles.daysInfo, isDarkMode && { color: Colors.dark.textSecondary }]}>
                          {getLocalizedString('days_info')} {paygPriceInfo.totalDays} {getLocalizedString('days')}
                        </Text>
                      </View>
                    ) : (
                      <Text style={[styles.daysInfo, isDarkMode && { color: Colors.dark.textSecondary }]}>
                        {paygPriceInfo.totalDays > 0 ? `${getLocalizedString('days_info')} ${paygPriceInfo.totalDays} ${getLocalizedString('days')}` : getLocalizedString('payg_button_select_date')}
                      </Text>
                    )}
                    {subscriptionEndDate && paygPriceInfo.totalDays > 0 && (
                      <Text style={[styles.calculationInfo, isDarkMode && { color: '#3b82f6' }]}>
                        {getLocalizedString('calculation_info')}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity 
                    disabled={!paygEndDate || paygPriceInfo.finalPrice <= 0} 
                    onPress={() => paygPriceInfo.finalPrice > 0 ? setShowSorryModal(true) : null}
                    style={[
                      styles.packageButton, 
                      styles.paygButton,
                      (!paygEndDate || paygPriceInfo.finalPrice <= 0) && styles.disabledButton
                    ]}
                  >
                    <Text style={[
                      styles.packageButtonText, 
                      (!paygEndDate || paygPriceInfo.finalPrice <= 0) ? styles.disabledButtonText : { color: 'white' }
                    ]}>
                      {paygPriceInfo.finalPrice > 0 ? getLocalizedString('payg_button_pay_now') : getLocalizedString('payg_button_select_date')}
                    </Text>
                  </TouchableOpacity>
                </View>
                
                {/* Card 4: Certified Coach */}
                <View style={[
                  styles.packageCard, 
                  styles.coachCard,
                  isDarkMode && { backgroundColor: Colors.dark.background }
                ]}>
                  <Text style={[styles.packageTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('coach_title')}</Text>
                  <Text style={[styles.packageDescription, isDarkMode && { color: Colors.dark.textSecondary }]}>
                    {getLocalizedString('coach_description')}
                  </Text>
                  <TouchableOpacity 
                    disabled 
                    style={[styles.packageButton, styles.comingSoonButton]}
                  >
                    <Text style={styles.comingSoonText}>{getLocalizedString('coming_soon')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Sorry popup/modal */}
      {showSorryModal && (
        <Modal
          visible={showSorryModal}
          animationType="fade"
          transparent={true}
        >
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
            <View style={[styles.successModalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              <View style={styles.successIconContainer}>
                <Image 
                  source={require('../../assets/sorry.png')} 
                  style={styles.sorryImage} 
                />
              </View>
              <Text style={[styles.successTitle, isDarkMode && { color: Colors.dark.text }]}>
                {getLocalizedString('sorry_title')}
              </Text>
              <Text style={[styles.successText, isDarkMode && { color: Colors.dark.textSecondary }]}>
                {getLocalizedString('sorry_description')}
              </Text>
              <View style={styles.errorModalButtons}>
                <TouchableOpacity
                  onPress={() => setShowSorryModal(false)}
                  style={[styles.errorModalButton, styles.kembaliButton]}
                >
                  <Text style={styles.errorModalButtonText}>{getLocalizedString('sorry_back_button')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => Linking.openURL('https://www.perlarian.id/login')}
                  style={[styles.errorModalButton, styles.bukaButton]}
                >
                  <Text style={styles.errorModalButtonText}>{getLocalizedString('sorry_open_website_button')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Trial confirmation modal */}
      {showTrialConfirmation && (
        <Modal
          visible={showTrialConfirmation}
          animationType="fade"
          transparent={true}
        >
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
            <View style={[styles.successModalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              <View style={styles.successIconContainer}>
                <Image 
                  source={require('../../assets/confused.png')} 
                  style={styles.sorryImage} 
                />
              </View>
              <Text style={[styles.successTitle, isDarkMode && { color: Colors.dark.text }]}>
                {getLocalizedString('trial_confirmation_title')}
              </Text>
              <Text style={[styles.successText, isDarkMode && { color: Colors.dark.textSecondary }]}>
                {getLocalizedString('trial_confirmation_description')}
              </Text>
              <View style={styles.errorModalButtons}>
                <TouchableOpacity
                  onPress={() => setShowTrialConfirmation(false)}
                  style={[styles.errorModalButton, styles.kembaliButton]}
                >
                  <Text style={styles.errorModalButtonText}>{getLocalizedString('trial_confirmation_cancel_button')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={async () => {
                    setShowTrialConfirmation(false);
                    try {
                      const response = await ApiService.startTrial();
                      if (!response.success) throw new Error(response.error || 'Gagal mengaktifkan trial.');
                      // Show success modal
                      setShowTrialSuccess(true);
                    } catch (error) {
                      console.error('Error activating trial:', error);
                      // TODO: Show error message to user
                    }
                  }}
                  style={[styles.errorModalButton, styles.bukaButton]}
                >
                  <Text style={styles.errorModalButtonText}>{getLocalizedString('trial_confirmation_confirm_button')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Trial success modal */}
      {showTrialSuccess && (
        <Modal
          visible={showTrialSuccess}
          animationType="fade"
          transparent={true}
        >
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
            <View style={[styles.successModalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
              <View style={styles.successIconContainer}>
                <Image 
                  source={require('../../assets/welcome.png')} 
                  style={styles.sorryImage} 
                />
              </View>
              <Text style={[styles.successTitle, isDarkMode && { color: Colors.dark.text }]}>
                {getLocalizedString('trial_success_title')}
              </Text>
              <Text style={[styles.successText, isDarkMode && { color: Colors.dark.textSecondary }]}>
                {getLocalizedString('trial_success_description')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowTrialSuccess(false);
                  // Close the main modal
                  handleCloseSubscriptionModal();
                  // TODO: Refetch the whole app
                }}
                style={styles.successButton}
              >
                <Text style={styles.successButtonText}>{getLocalizedString('trial_success_close_button')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: Spacing.md,
  },
  modalContainer: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    width: '100%',
    maxHeight: '90%',
    minHeight: 400,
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
  },
  statusContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  statusTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  statusText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  statusDate: {
    fontWeight: 'bold',
  },
  viewOptionsButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  viewOptionsText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: FontSizes.md,
  },
  packagesContainer: {
    paddingBottom: Spacing.lg,
  },
  packageCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  disabledCard: {
    backgroundColor: Colors.border,
  },
  trialCard: {
    backgroundColor: '#3b82f6',
  },
  subscriptionCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  paygCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  coachCard: {
    backgroundColor: Colors.surface,
  },
  packageTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  packageDescription: {
    fontSize: FontSizes.sm,
    marginBottom: Spacing.lg,
    lineHeight: 18,
  },
  packageButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  trialButton: {
    backgroundColor: 'white',
  },
  subscriptionButton: {
    backgroundColor: '#f59e0b',
  },
  paygButton: {
    backgroundColor: '#10b981',
  },
  comingSoonButton: {
    backgroundColor: Colors.border,
  },
  packageButtonText: {
    fontWeight: 'bold',
    fontSize: FontSizes.md,
  },
  trialButtonText: {
    color: '#3b82f6',
  },
  disabledButton: {
    backgroundColor: Colors.border,
  },
  disabledButtonText: {
    color: Colors.textSecondary,
  },
  cycleSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  cycleButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  activeCycleButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cycleButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
  },
  activeCycleButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  priceContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  price: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  priceUnit: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  totalPrice: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  dateInputContainer: {
    marginBottom: Spacing.lg,
  },
  dateInputLabel: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.md,
    backgroundColor: Colors.surface,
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
  dateInfo: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  discountText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: Spacing.xs,
  },
  originalPrice: {
    textDecorationLine: 'line-through',
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
  daysInfo: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  calculationInfo: {
    fontSize: FontSizes.sm,
    color: '#3b82f6',
    marginTop: Spacing.xs,
  },
  comingSoonText: {
    color: Colors.textSecondary,
    fontWeight: 'bold',
  },
  confirmationModalContainer: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    width: '100%',
    maxWidth: 400,
  },
  confirmationContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  confirmationText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  confirmationDetails: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  confirmationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  confirmationBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    paddingTop: Spacing.sm,
    marginTop: Spacing.sm,
  },
  confirmationLabel: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontWeight: '500',
  },
  confirmationValue: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontWeight: 'bold',
  },
  termsText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  termsLink: {
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  confirmationButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  confirmationButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginLeft: Spacing.md,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  confirmButton: {
    backgroundColor: '#10b981',
  },
  confirmationButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: Colors.text,
  },
  confirmButtonText: {
    color: 'white',
  },
  successModalContainer: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    width: '100%',
    maxWidth: 350,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: Spacing.lg,
  },
  successTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  successText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  successButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    width: '100%',
  },
  successButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: FontSizes.md,
    textAlign: 'center',
  },
  paymentButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  paymentButton: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginHorizontal: Spacing.xs,
  },
  cancelPaymentButton: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  redirectPaymentButton: {
    backgroundColor: Colors.primary,
  },
  paymentButtonText: {
    fontWeight: 'bold',
    fontSize: FontSizes.md,
  },
  sorryImage: {
    width: 200,
    height: 200,
  },
  errorModalButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  errorModalButton: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginHorizontal: Spacing.xs,
  },
  kembaliButton: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bukaButton: {
    backgroundColor: Colors.primary,
  },
  errorModalButtonText: {
    fontWeight: 'bold',
    fontSize: FontSizes.md,
  },
});

export default PackageModal;
