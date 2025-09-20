import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ScrollView, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import TrainingPreview from './TrainingPreview';
import { formatDateForApi } from '../utils/dateUtils';
import { useLocalizedString } from '../utils/languageUtils';

interface PersonalBest {
  distance: string;
  time: string;
}

interface CreateAITrainingModalProps {
  visible: boolean;
  onClose: () => void;
  onTrainingAdded: () => void;
  isDarkMode: boolean;
}

const CreateAITrainingModal: React.FC<CreateAITrainingModalProps> = ({ 
  visible, 
  onClose, 
  onTrainingAdded,
  isDarkMode 
}) => {
  const { getLocalizedString } = useLocalizedString();
  
  // Form states
  const [umur, setUmur] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('');
  const [runningExperience, setRunningExperience] = useState('');
  const [kemampuanLari, setKemampuanLari] = useState('');
  const [riwayatCidera, setRiwayatCidera] = useState('');
  const [personalBests, setPersonalBests] = useState<PersonalBest[]>([{ distance: '', time: '' }]);
  const [jarakMingguan, setJarakMingguan] = useState('');
  const [lariTerjauh, setLariTerjauh] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [targetLatihan, setTargetLatihan] = useState(getLocalizedString('maintain_fitness_target'));
  const [tanggalRace, setTanggalRace] = useState('');
  const [kategoriTargetRace, setKategoriTargetRace] = useState('');
  const [targetWaktu, setTargetWaktu] = useState('');
  const [hariLatihan, setHariLatihan] = useState<string[]>([]);
  const [hariLongRun, setHariLongRun] = useState('');
  const [aksesTrek, setAksesTrek] = useState('');
  const [kebugaranFocus, setKebugaranFocus] = useState(getLocalizedString('general_fitness_focus'));
  const [catatanLainnya, setCatatanLainnya] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showRaceDatePicker, setShowRaceDatePicker] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [trainingPlan, setTrainingPlan] = useState<any[]>([]);

  const allTrainingDays = [
    getLocalizedString('monday'),
    getLocalizedString('tuesday'),
    getLocalizedString('wednesday'),
    getLocalizedString('thursday'),
    getLocalizedString('friday'),
    getLocalizedString('saturday'),
    getLocalizedString('sunday')
  ];
  const kebugaranFocusOptions = [
    getLocalizedString('general_fitness_focus'),
    getLocalizedString('improve_basic_speed_focus'),
    getLocalizedString('increase_running_distance_focus'),
  ];

  const resetForm = () => {
    setUmur('');
    setJenisKelamin('');
    setRunningExperience('');
    setKemampuanLari('');
    setRiwayatCidera('');
    setPersonalBests([{ distance: '', time: '' }]);
    setJarakMingguan('');
    setLariTerjauh('');
    setTanggalMulai('');
    setTargetLatihan(getLocalizedString('maintain_fitness_target'));
    setTanggalRace('');
    setKategoriTargetRace('');
    setTargetWaktu('');
    setHariLatihan([]);
    setHariLongRun('');
    setAksesTrek('');
    setKebugaranFocus(getLocalizedString('general_fitness_focus'));
    setCatatanLainnya('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handlePersonalBestChange = (index: number, field: keyof PersonalBest, value: string) => {
    const updatedPBs = [...personalBests];
    updatedPBs[index][field] = value;
    setPersonalBests(updatedPBs);
  };

  const handleAddPersonalBest = () => {
    setPersonalBests([...personalBests, { distance: '', time: '' }]);
  };

  const handleRemovePersonalBest = (index: number) => {
    if (personalBests.length > 1) {
      setPersonalBests(personalBests.filter((_, i) => i !== index));
    }
  };

  const handleHariLatihanChange = (day: string) => {
    if (hariLatihan.includes(day)) {
      // Remove day
      const updatedDays = hariLatihan.filter(d => d !== day);
      setHariLatihan(updatedDays);
      // If this was the long run day, clear it
      if (hariLongRun === day) {
        setHariLongRun('');
      }
    } else {
      // Add day
      setHariLatihan([...hariLatihan, day]);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!umur || !jenisKelamin || !runningExperience || !kemampuanLari || 
        !jarakMingguan || !lariTerjauh || !tanggalMulai || !aksesTrek) {
      Alert.alert('Error', 'Harap isi semua field yang wajib');
      return;
    }

    if (targetLatihan === 'Race Selanjutnya' && (!tanggalRace || !kategoriTargetRace || !targetWaktu)) {
      Alert.alert('Error', 'Harap isi informasi race jika target latihan adalah Race Selanjutnya');
      return;
    }

    if (hariLatihan.length === 0) {
      Alert.alert('Error', 'Harap pilih minimal satu hari latihan');
      return;
    }

    if (hariLongRun && !hariLatihan.includes(hariLongRun)) {
      Alert.alert('Error', 'Hari long run harus dipilih dari hari latihan yang tersedia');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare data to send to API
      const requestData = {
        umur: umur,
        jenisKelamin: jenisKelamin,
        runningExperience: runningExperience,
        kemampuanLari: kemampuanLari,
        riwayatCidera: riwayatCidera,
        personalBests: personalBests,
        jarakMingguan: jarakMingguan,
        lariTerjauh: lariTerjauh,
        tanggalMulai: formatDateForApi(new Date(tanggalMulai.split('-').reverse().join('-'))),
        targetLatihan: targetLatihan,
        tanggalRace: targetLatihan === 'Race Selanjutnya' ? formatDateForApi(new Date(tanggalRace.split('-').reverse().join('-'))) : undefined,
        kategoriTargetRace: targetLatihan === 'Race Selanjutnya' ? kategoriTargetRace : undefined,
        targetWaktu: targetLatihan === 'Race Selanjutnya' ? targetWaktu : undefined,
        hariLatihan: hariLatihan,
        hariLongRun: hariLongRun,
        aksesTrek: aksesTrek,
        kebugaranFocus: targetLatihan === 'Menjaga Kebugaran' ? kebugaranFocus : undefined,
        catatanLainnya: catatanLainnya || undefined
      };

      // Send data to API
      const response = await ApiService.createAIPlan(requestData);
      
      if (response.success && response.data) {
        // Check if we have trainingPlan in the response
        if (response.data.trainingPlan) {
          setTrainingPlan(response.data.trainingPlan);
          setShowPreview(true);
        } else {
          Alert.alert('Success', 'Program latihan AI akan segera dibuat!');
          handleClose();
          onTrainingAdded();
        }
      } else {
        Alert.alert('Error', response.error || 'Gagal membuat program latihan');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal membuat program latihan');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    // Close the preview modal
    setShowPreview(false);
    
    // Resubmit the form
    handleSubmit();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = `${String(selectedDate.getDate()).padStart(2, '0')}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${selectedDate.getFullYear()}`;
      setTanggalMulai(formattedDate);
    }
  };

  const onRaceDateChange = (event: any, selectedDate?: Date) => {
    setShowRaceDatePicker(false);
    if (selectedDate) {
      const formattedDate = `${String(selectedDate.getDate()).padStart(2, '0')}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${selectedDate.getFullYear()}`;
      setTanggalRace(formattedDate);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
        <View style={[styles.modalContainer, isDarkMode && { backgroundColor: Colors.dark.surface }]}>
          <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: Colors.dark.border }]}>
            <Text style={[styles.modalTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('create_ai_program_title')}</Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={isDarkMode ? Colors.dark.text : Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: Spacing.lg }}
          >
            <View style={styles.modalContent}>
              {/* Profil Pelari */}
              <View style={[styles.fieldset, isDarkMode && { borderColor: Colors.dark.border }]}>
                <Text style={[styles.fieldsetTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('runner_profile_title')}</Text>
                <View style={styles.fieldsetContainer}>
                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('age_label')}</Text>
                    <TextInput
                      style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                      placeholder={getLocalizedString('age_placeholder')}
                      placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                      value={umur}
                      onChangeText={(text) => {
                        // Only allow numeric input
                        const numericValue = text.replace(/[^0-9]/g, '');
                        setUmur(numericValue);
                      }}
                      keyboardType="numeric"
                      maxLength={3}
                    />
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('gender_label')}</Text>
                    <View style={styles.selectContainer}>
                      {['Laki-laki', 'Perempuan'].map((gender) => (
                        <TouchableOpacity
                          key={gender}
                          style={[
                            styles.selectOption,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            jenisKelamin === gender && styles.selectedOption,
                            jenisKelamin === gender && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => setJenisKelamin(gender)}
                        >
                          <Text style={[
                            styles.selectOptionText,
                            isDarkMode && { color: Colors.dark.text },
                            jenisKelamin === gender && styles.selectedOptionText
                          ]}>
                            {gender}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('running_experience_label')}</Text>
                    <View style={[styles.selectContainer, { flexDirection: 'column', gap: 8 }]}>
                      {['< 6 Bulan', '6-12 Bulan', '1-3 Tahun', '3+ Tahun'].map((exp) => (
                        <TouchableOpacity
                          key={exp}
                          style={[
                            styles.selectOption,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            runningExperience === exp && styles.selectedOption,
                            runningExperience === exp && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => setRunningExperience(exp)}
                        >
                          <Text style={[
                            styles.selectOptionText,
                            isDarkMode && { color: Colors.dark.text },
                            runningExperience === exp && styles.selectedOptionText
                          ]}>
                            {exp}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('current_running_ability_label')}</Text>
                    <View style={[styles.selectContainer, { flexDirection: 'column', gap: 8 }]}>
                      {['Pemula', 'Menengah', 'Mahir'].map((level) => (
                        <TouchableOpacity
                          key={level}
                          style={[
                            styles.selectOption,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            kemampuanLari === level && styles.selectedOption,
                            kemampuanLari === level && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => setKemampuanLari(level)}
                        >
                          <Text style={[
                            styles.selectOptionText,
                            isDarkMode && { color: Colors.dark.text },
                            kemampuanLari === level && styles.selectedOptionText
                          ]}>
                            {level}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('injury_history_label')}</Text>
                    <TextInput
                      style={[styles.textArea, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                      placeholder={getLocalizedString('injury_history_placeholder')}
                      placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                      value={riwayatCidera}
                      onChangeText={setRiwayatCidera}
                      multiline
                      numberOfLines={2}
                    />
                  </View>
                </View>
              </View>

              {/* Level Kebugaran */}
              <View style={[styles.fieldset, isDarkMode && { borderColor: Colors.dark.border }]}>
                <Text style={[styles.fieldsetTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('fitness_level_title')}</Text>
                <View style={styles.fieldsetContainer}>
                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('personal_best_label')}</Text>
                    {personalBests.map((pb, index) => (
                      <View key={index} style={styles.pbRow}>
                        <TextInput
                          style={[styles.pbInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                          placeholder={getLocalizedString('distance_placeholder')}
                          placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                          value={pb.distance}
                          onChangeText={(text) => handlePersonalBestChange(index, 'distance', text)}
                        />
                        <TextInput
                          style={[styles.pbInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                          placeholder={getLocalizedString('time_placeholder')}
                          placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                          value={pb.time}
                          onChangeText={(text) => handlePersonalBestChange(index, 'time', text)}
                        />
                        {personalBests.length > 1 && (
                          <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => handleRemovePersonalBest(index)}
                          >
                            <Ionicons name="close" size={20} color={Colors.error} />
                          </TouchableOpacity>
                        )}
                      </View>
                    ))}
                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={handleAddPersonalBest}
                    >
                      <Ionicons name="add" size={16} color={Colors.primary} />
                      <Text style={[styles.addButtonText, { color: Colors.primary }]}>Tambah Jarak Lain</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('weekly_running_distance_label')}</Text>
                    <View style={styles.inputWithAddon}>
                      <TextInput
                        style={[styles.formInput, { flex: 1, borderWidth: 0, backgroundColor: 'transparent' }, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                        placeholder={getLocalizedString('weekly_distance_placeholder')}
                        placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                        value={jarakMingguan}
                        onChangeText={(text) => {
                          // Only allow numeric input
                          const numericValue = text.replace(/[^0-9]/g, '');
                          setJarakMingguan(numericValue);
                        }}
                        keyboardType="numeric"
                        maxLength={4}
                      />
                      <Text style={[styles.addonText, isDarkMode && { color: Colors.dark.textSecondary }]}>km</Text>
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('longest_run_label')}</Text>
                    <View style={styles.inputWithAddon}>
                      <TextInput
                        style={[styles.formInput, { flex: 1, borderWidth: 0, backgroundColor: 'transparent' }, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                        placeholder={getLocalizedString('distance_unit_km')}
                        placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                        value={lariTerjauh}
                        onChangeText={(text) => {
                          // Only allow numeric input
                          const numericValue = text.replace(/[^0-9]/g, '');
                          setLariTerjauh(numericValue);
                        }}
                        keyboardType="numeric"
                        maxLength={4}
                      />
                      <Text style={[styles.addonText, isDarkMode && { color: Colors.dark.textSecondary }]}>km</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Target Latihan */}
              <View style={[styles.fieldset, isDarkMode && { borderColor: Colors.dark.border }]}>
                <Text style={[styles.fieldsetTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('training_target_title')}</Text>
                <View style={styles.fieldsetContainer}>
                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('training_start_date_label')}</Text>
                    <TouchableOpacity
                      style={[styles.datePickerButton, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border }]}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Text style={[styles.datePickerText, !tanggalMulai && styles.placeholderText, isDarkMode && { color: Colors.dark.text }, isDarkMode && !tanggalMulai && { color: Colors.dark.textSecondary }]}>
                        {tanggalMulai || 'Pilih tanggal'}
                      </Text>
                      <Ionicons name="calendar" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('main_target_label')}</Text>
                    <View style={styles.selectContainer}>
                      {['Menjaga Kebugaran', 'Race Selanjutnya'].map((target) => (
                        <TouchableOpacity
                          key={target}
                          style={[
                            styles.selectOption,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            targetLatihan === target && styles.selectedOption,
                            targetLatihan === target && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => setTargetLatihan(target)}
                        >
                          <Text style={[
                            styles.selectOptionText,
                            isDarkMode && { color: Colors.dark.text },
                            targetLatihan === target && styles.selectedOptionText
                          ]}>
                            {target}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {targetLatihan === 'Menjaga Kebugaran' && (
                    <>
                      <View style={styles.formGroup}>
                        <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('fitness_program_focus_label')}</Text>
                        <View style={[styles.selectContainer, { flexDirection: 'column', gap: 8 }]}>
                          {kebugaranFocusOptions.map((option) => (
                            <TouchableOpacity
                              key={option}
                              style={[
                                styles.selectOption,
                                isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                                kebugaranFocus === option && styles.selectedOption,
                                kebugaranFocus === option && isDarkMode && { backgroundColor: Colors.primary }
                              ]}
                              onPress={() => setKebugaranFocus(option)}
                            >
                              <Text style={[
                                styles.selectOptionText,
                                isDarkMode && { color: Colors.dark.text },
                                kebugaranFocus === option && styles.selectedOptionText
                              ]}>
                                {option}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                      <Text style={[styles.infoText, isDarkMode && { color: Colors.dark.textSecondary }]}>
                        {getLocalizedString('fitness_program_info_text')}
                      </Text>
                    </>
                  )}

                  {targetLatihan === 'Race Selanjutnya' && (
                    <>
                      <View style={styles.formGroup}>
                        <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('race_date_label')}</Text>
                        <TouchableOpacity
                          style={[styles.datePickerButton, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border }]}
                          onPress={() => setShowRaceDatePicker(true)}
                        >
                          <Text style={[styles.datePickerText, !tanggalRace && styles.placeholderText, isDarkMode && { color: Colors.dark.text }, isDarkMode && !tanggalRace && { color: Colors.dark.textSecondary }]}>
                            {tanggalRace || 'Pilih tanggal'}
                          </Text>
                          <Ionicons name="calendar" size={20} color={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary} />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.formGroup}>
                        <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('race_category_placeholder')}</Text>
                        <TextInput
                          style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                          placeholder={getLocalizedString('race_category_placeholder')}
                          placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                          value={kategoriTargetRace}
                          onChangeText={setKategoriTargetRace}
                        />
                      </View>

                      <View style={styles.formGroup}>
                        <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('target_time_label')}</Text>
                        <TextInput
                          style={[styles.formInput, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                          placeholder={getLocalizedString('time_format_placeholder')}
                          placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                          value={targetWaktu}
                          onChangeText={setTargetWaktu}
                        />
                      </View>
                    </>
                  )}
                </View>
              </View>

              {/* Preferensi Latihan */}
              <View style={[styles.fieldset, isDarkMode && { borderColor: Colors.dark.border }]}>
                <Text style={[styles.fieldsetTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('training_preferences_title')}</Text>
                <View style={styles.fieldsetContainer}>
                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('select_training_days_label')}</Text>
                    <View style={styles.daysContainer}>
                      {allTrainingDays.map((day) => (
                        <TouchableOpacity
                          key={day}
                          style={[
                            styles.dayButton,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            hariLatihan.includes(day) && styles.selectedDay,
                            hariLatihan.includes(day) && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => handleHariLatihanChange(day)}
                        >
                          <Text style={[
                            styles.dayText,
                            isDarkMode && { color: Colors.dark.text },
                            hariLatihan.includes(day) && styles.selectedDayText
                          ]}>
                            {day.slice(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('long_run_day_preference_label')}</Text>
                    <View style={[styles.selectContainer, { flexDirection: 'column', gap: 8 }]}>
                      <TouchableOpacity
                        style={[
                          styles.selectOption,
                          isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                          !hariLatihan.length && styles.disabledOption
                        ]}
                        onPress={() => {}}
                        disabled={!hariLatihan.length}
                      >
                        <Text style={[
                          styles.selectOptionText,
                          isDarkMode && { color: Colors.dark.text },
                          !hariLatihan.length && styles.disabledOptionText
                        ]}>
                          {getLocalizedString('select_from_training_days_placeholder')}
                        </Text>
                      </TouchableOpacity>
                      {hariLatihan.map((day) => (
                        <TouchableOpacity
                          key={day}
                          style={[
                            styles.selectOption,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            hariLongRun === day && styles.selectedOption,
                            hariLongRun === day && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => setHariLongRun(day)}
                        >
                          <Text style={[
                            styles.selectOptionText,
                            isDarkMode && { color: Colors.dark.text },
                            hariLongRun === day && styles.selectedOptionText
                          ]}>
                            {day}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('access_to_running_track_label')}</Text>
                    <View style={styles.selectContainer}>
                      {['Ya', 'Tidak'].map((option) => (
                        <TouchableOpacity
                          key={option}
                          style={[
                            styles.selectOption,
                            isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border },
                            aksesTrek === option && styles.selectedOption,
                            aksesTrek === option && isDarkMode && { backgroundColor: Colors.primary }
                          ]}
                          onPress={() => setAksesTrek(option)}
                        >
                          <Text style={[
                            styles.selectOptionText,
                            isDarkMode && { color: Colors.dark.text },
                            aksesTrek === option && styles.selectedOptionText
                          ]}>
                            {option}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
              </View>

              {/* Catatan Lainnya */}
              <View style={[styles.fieldset, isDarkMode && { borderColor: Colors.dark.border }, { marginBottom: 0 }]}>
                <Text style={[styles.fieldsetTitle, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('other_notes_title')}</Text>
                <View style={styles.fieldsetContainer}>
                  <View style={styles.formGroup}>
                    <Text style={[styles.formLabel, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('additional_notes_label')}</Text>
                    <TextInput
                      style={[styles.textArea, isDarkMode && { backgroundColor: Colors.dark.background, borderColor: Colors.dark.border, color: Colors.dark.text }]}
                      placeholder={getLocalizedString('additional_notes_placeholder')}
                      placeholderTextColor={isDarkMode ? Colors.dark.textSecondary : Colors.textSecondary}
                      value={catatanLainnya}
                      onChangeText={setCatatanLainnya}
                      multiline
                      numberOfLines={2}
                    />
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.modalButtons, isDarkMode && { borderTopColor: Colors.dark.border }]}>
            <TouchableOpacity
              style={[styles.cancelButton, isDarkMode && { borderColor: Colors.dark.border }]}
              onPress={handleClose}
              disabled={loading}
            >
              <Text style={[styles.cancelButtonText, isDarkMode && { color: Colors.dark.text }]}>{getLocalizedString('cancel_button')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>{loading ? getLocalizedString('creating_text') : getLocalizedString('create_program_button')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Date Pickers */}
      {showDatePicker && (
        <DateTimePicker
          value={tanggalMulai ? new Date(tanggalMulai.split('-').reverse().join('-')) : new Date()}
          mode="date"
          display="default"
          onChange={onDateChange}
          minimumDate={new Date()}
        />
      )}

      {showRaceDatePicker && targetLatihan === 'Race Selanjutnya' && (
        <DateTimePicker
          value={tanggalRace ? new Date(tanggalRace.split('-').reverse().join('-')) : new Date()}
          mode="date"
          display="default"
          onChange={onRaceDateChange}
          minimumDate={tanggalMulai ? new Date(tanggalMulai.split('-').reverse().join('-')) : new Date()}
        />
      )}
      
      <TrainingPreview
        visible={showPreview}
        onClose={() => setShowPreview(false)}
        onRetry={handleRetry}
        onSave={onTrainingAdded}
        onCloseParent={handleClose}
        trainingPlan={trainingPlan}
        isDarkMode={isDarkMode}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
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
  fieldset: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  fieldsetTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  fieldsetContainer: {
    gap: Spacing.md,
  },
  formGroup: {
    marginBottom: Spacing.sm,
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
  textArea: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  selectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  selectOption: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  selectedOption: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  selectOptionText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  selectedOptionText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledOption: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
  },
  disabledOptionText: {
    color: Colors.textSecondary,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  inputWithAddon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
  },
  addonText: {
    paddingHorizontal: Spacing.md,
    color: Colors.textSecondary,
  },
  pbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  pbInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  removeButton: {
    padding: Spacing.sm,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  addButtonText: {
    fontSize: FontSizes.sm,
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
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  dayButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  selectedDay: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  selectedDayText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  infoText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: Spacing.sm,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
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
});

export default CreateAITrainingModal;
