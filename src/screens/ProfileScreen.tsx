import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Image, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import AuthStorage from '../services/authStorage';
import { DarkModeContext } from '../contexts/DarkModeContext';
import LanguageSelectorModal from '../components/LanguageSelectorModal';
import PackageModal from '../components/PackageModal';
import { getDeviceLanguage } from '../utils/languageUtils';
import { LanguageContext } from '../contexts/LanguageContext';
import { useLocalizedString } from '../utils/languageUtils';

interface User {
  id: string;
  name: string;
  email: string;
  profilePicture?: string;
}

interface ProfileScreenProps {
  onLogout: () => void;
}

// Extend the User interface to include subscription fields
interface User {
  id: string;
  name: string;
  email: string;
  profilePicture?: string;
  subscription_status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete' | null;
  current_period_end?: string;
  role?: 'pelari' | 'penyelenggara' | 'pelatih' | 'admin';
  has_had_trial?: boolean | null;
}

export default function ProfileScreen({ onLogout }: ProfileScreenProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [isPackageModalVisible, setIsPackageModalVisible] = useState(false);
  const darkModeContext = useContext(DarkModeContext);
  const languageContext = useContext(LanguageContext);
  const { getLocalizedString, currentLanguage } = useLocalizedString();
  const isDarkMode = darkModeContext?.isDarkMode || false;
  const selectedLanguage = languageContext?.language || 'Indonesia';
  const setLanguage = languageContext?.setLanguage || (() => {});
  const toggleDarkMode = darkModeContext?.toggleDarkMode || (() => {});

  const handleLanguageChange = (language: 'Indonesia' | 'English') => {
    setLanguage(language);
    setIsLanguageModalVisible(false);
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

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
          profilePicture: response.data.user.photo,
          subscription_status: response.data.user.subscription_status,
          current_period_end: response.data.user.current_period_end,
          role: response.data.user.role,
          has_had_trial: response.data.user.has_had_trial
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

  const formatSubscriptionStatus = (status: string | null | undefined) => {
    if (!status) return getLocalizedString('subscription_status_inactive');
    
    switch (status) {
      case 'trialing': return getLocalizedString('subscription_status_trialing');
      case 'active': return getLocalizedString('subscription_status_active');
      case 'past_due': return getLocalizedString('subscription_status_past_due');
      case 'canceled': return getLocalizedString('subscription_status_canceled');
      case 'incomplete': return getLocalizedString('subscription_status_incomplete');
      default: return status;
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return getLocalizedString('subscription_date_unavailable');
    
    try {
      const date = new Date(dateString);
      // Use the current language to determine the locale
      const locale = currentLanguage === 'Indonesia' ? 'id-ID' : 'en-US';
      return date.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return getLocalizedString('subscription_date_invalid');
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && { backgroundColor: Colors.dark.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header - Matching HomeScreen layout */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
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
            <Text style={[styles.userRole, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('role_label')} {user?.role || 'Pelari'}</Text>
          </View>
          <View style={styles.avatar}>
            {loading ? (
              <ActivityIndicator size="small" color={isDarkMode ? Colors.dark.text : Colors.text} />
            ) : user?.profilePicture ? (
              <Image 
                source={{ uri: user.profilePicture }} 
                style={styles.avatarImage}
              />
            ) : (
              <Text style={[styles.avatarText, isDarkMode && { color: Colors.dark.text }]}>{getAvatarInitial()}</Text>
            )}
          </View>
        </View>

        {/* Subscription Info */}
        <TouchableOpacity 
          style={styles.subscriptionSection}
          onPress={() => setIsPackageModalVisible(true)}
        >
          <Text style={[styles.sectionTitle, isDarkMode && { color: Colors.dark.text }]}>Informasi Paket</Text>
          <View style={[styles.subscriptionCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
            <View style={styles.subscriptionRow}>
              <Text style={[styles.subscriptionLabel, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('subscription_status_label')}</Text>
              <Text style={[styles.subscriptionValue, isDarkMode && { color: Colors.dark.text }]}>
                {formatSubscriptionStatus(user?.subscription_status)}
              </Text>
            </View>
            <View style={styles.subscriptionRow}>
              <Text style={[styles.subscriptionLabel, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('subscription_expiry_label')}</Text>
              <Text style={[styles.subscriptionValue, isDarkMode && { color: Colors.dark.text }]}>
                {formatDate(user?.current_period_end)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Settings Card */}
        <View style={styles.settingsSection}>
          <Text style={[styles.sectionTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('settings_title')}</Text>
          <View style={[styles.settingsCard, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
            {/* Kelola Koneksi */}
            <TouchableOpacity style={styles.settingsItem} onPress={() => console.log('Kelola Koneksi pressed')}>
              <View style={styles.settingsItemLeft}>
                <Ionicons name="link" size={20} color={isDarkMode ? Colors.dark.text : Colors.text} />
                <Text style={[styles.settingsItemText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('manage_connections')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
            </TouchableOpacity>

            {/* Notifikasi */}
            <TouchableOpacity style={styles.settingsItem} onPress={() => console.log('Notifikasi pressed')}>
              <View style={styles.settingsItemLeft}>
                <Ionicons name="notifications" size={20} color={isDarkMode ? Colors.dark.text : Colors.text} />
                <Text style={[styles.settingsItemText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('notifications')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
            </TouchableOpacity>

            {/* Bahasa */}
            <TouchableOpacity style={styles.settingsItem} onPress={() => setIsLanguageModalVisible(true)}>
              <View style={styles.settingsItemLeft}>
                <Ionicons name="language" size={20} color={isDarkMode ? Colors.dark.text : Colors.text} />
                <Text style={[styles.settingsItemText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('language')}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.settingsItemText, isDarkMode && { color: Colors.dark.textSecondary }, { marginRight: Spacing.sm }]}>{selectedLanguage}</Text>
                <Ionicons name="chevron-down" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
              </View>
            </TouchableOpacity>

            {/* Mode Terang/Mode Gelap */}
            <View style={styles.settingsItem}>
              <View style={styles.settingsItemLeft}>
                <Ionicons name={isDarkMode ? "moon" : "sunny"} size={20} color={isDarkMode ? Colors.dark.text : Colors.text} />
                <Text style={[styles.settingsItemText, isDarkMode && { color: Colors.dark.text }]}>{isDarkMode ? getLocalizedString('dark_mode') : getLocalizedString('light_mode')}</Text>
              </View>
              <Switch
                trackColor={{ false: isDarkMode ? Colors.dark.border : Colors.border, true: Colors.primary }}
                thumbColor={isDarkMode ? Colors.dark.text : Colors.background}
                ios_backgroundColor={isDarkMode ? Colors.dark.border : Colors.border}
                onValueChange={toggleDarkMode}
                value={isDarkMode}
              />
            </View>

            {/* Bantuan & Dukungan */}
            <TouchableOpacity style={styles.settingsItem} onPress={() => console.log('Bantuan & Dukungan pressed')}>
              <View style={styles.settingsItemLeft}>
                <View style={[styles.helpIconCircle, isDarkMode && { backgroundColor: Colors.dark.border }]}>
                  <Ionicons name="help-circle" size={20} color={isDarkMode ? Colors.dark.text : Colors.text} />
                </View>
                <Text style={[styles.settingsItemText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('help_support')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.spacer} />

        {/* Logout Button */}
        <TouchableOpacity style={[styles.logoutButton, isDarkMode && { backgroundColor: Colors.dark.surface }]} onPress={onLogout}>
          <View style={styles.logoutButtonContent}>
            <Ionicons name="log-out" size={20} color={isDarkMode ? Colors.dark.text : Colors.background} />
            <Text style={[styles.logoutText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('logout')}</Text>
          </View>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('footer_line1')}</Text>
          <Text style={[styles.footerText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('footer_line2')}</Text>
          <Text style={[styles.footerText, isDarkMode && { color: Colors.dark.textSecondary }]}>{getLocalizedString('footer_line3')}</Text>
        </View>
      </ScrollView>
      
      {/* Language Selection Modal */}
      <LanguageSelectorModal
        visible={isLanguageModalVisible}
        onClose={() => setIsLanguageModalVisible(false)}
        selectedLanguage={selectedLanguage}
        onLanguageChange={handleLanguageChange}
        isDarkMode={isDarkMode}
      />
      
      {/* Package Modal */}
      <PackageModal
        visible={isPackageModalVisible}
        onClose={() => setIsPackageModalVisible(false)}
        subscriptionStatus={user?.subscription_status}
        subscriptionEndDate={user?.current_period_end}
        hasHadTrial={user?.has_had_trial ?? undefined}
        userId={user?.id || null}
        isDarkMode={isDarkMode}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5', // subtle very light gray
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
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
    fontWeight: 'bold',
    color: Colors.text,
  },
  loadingIndicator: {
    marginRight: Spacing.xs,
  },
  errorText: {
    fontSize: FontSizes.sm,
    color: 'red',
    marginTop: Spacing.xs,
  },
  userRole: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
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
  avatarText: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  subscriptionSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subscriptionCard: {
    backgroundColor: '#FFFFFF', // white background
    borderRadius: BorderRadius.xl, // rounder corners
    padding: Spacing.lg,
  },
  subscriptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  subscriptionLabel: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    flex: 1,
  },
  subscriptionValue: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: Colors.text,
    flex: 1,
    textAlign: 'right',
  },
  settingsSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  settingsCard: {
    backgroundColor: '#FFFFFF', // white background
    borderRadius: BorderRadius.xl, // rounder corners
    padding: Spacing.sm,
  },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsItemText: {
    fontSize: FontSizes.md,
    color: Colors.text,
    marginLeft: Spacing.md,
  },
  helpIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
  logoutButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  logoutButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.background,
    marginLeft: Spacing.sm,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
