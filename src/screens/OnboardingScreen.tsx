import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image, ActivityIndicator, Alert, ScrollView } from 'react-native';
import SystemBrowserAuthService, { GoogleUser, GoogleAuthResponse } from '../services/googleAuthService';
import AuthStorage from '../services/authStorage';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  onContinue: () => void;
}

// Define the slide data
const slides = [
  {
    id: 1,
    image: require('../../assets/Slide_1.png'),
    title: 'Raih Target Larimu, Apapun Levelmu.',
    description: 'Ucapkan selamat tinggal pada rencana generik. AI Coach kami membuat program yang 100% personal berdasarkan target, level kebugaran, dan jadwal unikmu.',
  },
  {
    id: 2,
    image: require('../../assets/Slide_2.png'),
    title: 'Berlatih Lebih Cerdas dengan Data.',
    description: 'Terhubung dengan Strava, AI kami menganalisa setiap larimu dan secara cerdas mengadaptasi program latihanmu agar kamu terus berkembang dan terhindar dari cedera.',
  },
  {
    id: 3,
    image: require('../../assets/Slide_3.png'),
    title: 'Kamu Tidak Berlari Sendirian.',
    description: 'Temukan pelatih profesional, daftar untuk event lari seru, dan cari teman lari di kotamu. Semua dalam satu platform.',
  },
];

export default function OnboardingScreen({ onContinue }: OnboardingScreenProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      console.log('🚀 Starting System Browser Google Sign-In process...');
      
      // Step 1: Get authenticated user and JWT token from your website
      const authService = SystemBrowserAuthService.getInstance();
      const authResponse = await authService.signIn();

      if (!authResponse) {
        Alert.alert('Sign In Failed', 'Gagal masuk dengan Google. Silakan coba lagi.');
        return;
      }

      console.log('✅ Authentication successful:', authResponse.user);
      
      // Step 2: Store JWT token and refresh token locally
      await AuthStorage.storeAuthData(authResponse.jwtToken, authResponse.refreshToken, authResponse.user);
      
      console.log('✅ JWT token and refresh token stored successfully');
      
      // Step 3: Call appropriate callback
      onContinue();
      
      Alert.alert('Welcome!', `Selamat datang, ${authResponse.user.name}!`);
      
    } catch (error) {
      console.error('💥 Google Sign-In Error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat masuk dengan Google.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScroll = (event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentSlideIndex(slideIndex);
  };

  const goToNextSlide = () => {
    if (currentSlideIndex < slides.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: (currentSlideIndex + 1) * width,
        animated: true,
      });
    }
  };

  const renderSlide = (slide: any) => (
    <View key={slide.id} style={styles.slide}>
      <View style={styles.contentWrapper}>
        <View style={styles.imageContainer}>
          <Image source={slide.image} style={styles.image} resizeMode="cover" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </View>
      </View>
    </View>
  );

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {slides.map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            index === currentSlideIndex ? styles.activeDot : styles.inactiveDot,
          ]}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {slides.map(renderSlide)}
        </ScrollView>
      </View>
      
      <View style={styles.dotsContainerFloating}>
        {renderDots()}
      </View>
      
      <View style={styles.buttonContainerFloating}>
        {currentSlideIndex < slides.length - 1 ? (
          <TouchableOpacity style={styles.nextButton} onPress={goToNextSlide}>
            <Text style={styles.nextButtonText}>Lanjut</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.googleButton, isLoading && styles.buttonLoading]} 
            onPress={handleGoogleSignIn}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.text} size="small" />
            ) : (
              <Text style={styles.googleText}>Masuk</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  slide: {
    width,
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    overflow: 'visible',
    marginBottom: 20,
  },
  image: {
    width: width * 1, // 100% of screen width
    height: height * 0.4, // Reduced height for better centering
  },
  textContainer: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.text, // Black color
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary, // Gray color
    textAlign: 'center',
    lineHeight: 22,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: Spacing.xs,
    backgroundColor: '#FFD5A7', // Lighter version of primary color (#FFBA5A)
  },
  activeDot: {
    width: 24,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary, // Primary color for active dot
  },
  inactiveDot: {
    backgroundColor: '#FFD5A7', // Lighter version of primary color
  },
  dotsContainerFloating: {
    position: 'absolute',
    bottom: 100, // Position above the button
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
  },
  buttonContainerFloating: {
    position: 'absolute',
    bottom: 40, // Position at the bottom
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    width: '100%',
    alignItems: 'center',
  },
  nextButtonText: {
    color: Colors.primary,
    fontSize: FontSizes.md,
    fontWeight: '500',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    width: '100%',
  },
  buttonLoading: {
    opacity: 0.7,
  },
  googleText: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontWeight: '500',
  },
});
