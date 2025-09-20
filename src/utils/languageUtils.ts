import { NativeModules, Platform } from 'react-native';
import { useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContext';

// Type for supported languages
export type SupportedLanguage = 'Indonesia' | 'English';

// Define all the string keys used in the app
type StringKeys =
  | 'role_label'
  | 'subscription_status_label'
  | 'subscription_expiry_label'
 | 'subscription_status_inactive'
  | 'subscription_status_trialing'
  | 'subscription_status_active'
  | 'subscription_status_past_due'
  | 'subscription_status_canceled'
  | 'subscription_status_incomplete'
  | 'subscription_date_unavailable'
  | 'subscription_date_invalid'
  | 'settings_title'
  | 'manage_connections'
  | 'notifications'
  | 'language'
  | 'dark_mode'
  | 'light_mode'
  | 'help_support'
  | 'logout'
  | 'footer_line1'
  | 'footer_line2'
  | 'footer_line3'
  | 'select_language_title'
  | 'home_title'
  | 'progress_title'
  | 'training_title'
  | 'profile_title'
  | 'welcome_message'
  | 'todays_training'
  | 'weekly_progress'
  | 'view_details'
  | 'rest_day_message'
  | 'weekly_distance'
  | 'no_progress_data'
  | 'yesterdays_analysis'
  | 'enter_training_results'
  | 'upcoming_training'
 | 'loading_training_plans'
  | 'failed_to_load_training_data'
  | 'retry'
  | 'no_training_plans_found'
  | 'training_plans_will_appear_here'
  | 'no_training_program_for_date'
  | 'mark_complete'
  // ProgramSection component
  | 'pace_label'
  // EffortLabel component
  | 'effort_label'
  // RunningAnalyze component
  | 'ai_performance_analysis'
 // WeeklyCalendar component
 | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'
  | 'this_week'
  // MonthlyCalendar component
  | 'january'
  | 'february'
  | 'march'
  | 'april'
  | 'may'
  | 'june'
  | 'july'
  | 'august'
  | 'september'
  | 'october'
  | 'november'
  | 'december'
  // AddTrainingModal component
  | 'create_schedule_title'
  | 'date_label'
  | 'select_date_placeholder'
  | 'training_title_label'
  | 'training_title_placeholder'
  | 'program_label'
  | 'program_placeholder'
  | 'pace_range_label'
  | 'pace_range_placeholder'
  | 'add_training_cancel_button'
  | 'saving_text'
  | 'add_training_save_button'
  // LogTrainingModal component
  | 'log_training_title'
  | 'log_training_cancel_button'
  | 'log_training_save_button'
  | 'distance_label'
  | 'time_label'
  | 'pace_unit'
  | 'average_hr_label'
  | 'average_hr_placeholder'
  | 'bpm_unit'
  // CreateAITrainingModal component
  | 'create_ai_program_title'
  | 'runner_profile_title'
  | 'age_label'
  | 'age_placeholder'
  | 'gender_label'
  | 'male_option'
  | 'female_option'
  | 'running_experience_label'
  | 'experience_less_than_6_months'
  | 'experience_6_to_12_months'
  | 'experience_1_to_3_years'
  | 'experience_3_plus_years'
  | 'current_running_ability_label'
  | 'beginner_ability'
  | 'intermediate_ability'
  | 'advanced_ability'
  | 'injury_history_label'
  | 'injury_history_placeholder'
  | 'fitness_level_title'
  | 'personal_best_label'
  | 'distance_placeholder'
  | 'time_placeholder'
  | 'add_another_distance'
  | 'weekly_running_distance_label'
  | 'weekly_distance_placeholder'
  | 'distance_unit_km'
  | 'longest_run_label'
  | 'training_target_title'
  | 'training_start_date_label'
  | 'main_target_label'
  | 'maintain_fitness_target'
  | 'next_race_target'
  | 'fitness_program_focus_label'
  | 'general_fitness_focus'
  | 'improve_basic_speed_focus'
  | 'increase_running_distance_focus'
  | 'fitness_program_info'
  | 'race_date_label'
  | 'race_category_placeholder'
  | 'target_time_label'
  | 'time_format_placeholder'
  | 'training_preferences_title'
  | 'select_training_days_label'
  | 'long_run_day_preference_label'
  | 'select_from_training_days_placeholder'
  | 'access_to_running_track_label'
  | 'yes_option'
  | 'no_option'
  | 'other_notes_title'
  | 'additional_notes_label'
  | 'additional_notes_placeholder'
  | 'creating_text'
  | 'create_program_button'
  // TrainingPreview component
 | 'ai_results_title'
  | 'success_alert_title'
  | 'success_save_message'
  | 'error_alert_title'
  | 'error_save_message'
  | 'error_saving_message'
  | 'training_preview_back_button'
  | 'training_preview_retry_button'
  | 'training_preview_save_button'
  // TrainingDescriptionCard component
  | 'training_info_label'
  | 'created_with_ai'
  // AIChatBox component
  | 'ask_ai_for_adjustments_title'
  | 'ai_prompt_text'
  | 'error_contacting_ai'
  | 'schedule_changes_title'
  | 'cancel_button'
  | 'processing_text'
  | 'approve_button'
  | 'error_approving_changes'
  | 'type_your_message_placeholder'
  | 'fitness_program_info_text'
  | 'template_10km_race'
  | 'template_adjust_schedule'
  | 'template_injury_adjustment'
  | 'template_hr_tips'
  | 'replacing_workout'
  | 'become'
  | 'schedule_changes'
  // AnalysisUtils strings
 | 'distance_below_target'
  | 'distance_on_target'
  | 'distance_above_target'
  | 'hr_below_target'
  | 'hr_on_target'
  | 'hr_above_target'
  | 'recovery_pace_correct'
  | 'recovery_pace_slow'
  | 'recovery_pace_fast'
  | 'base_pace_correct'
  | 'base_pace_slow'
  | 'base_pace_fast'
  | 'long_pace_correct'
  | 'long_pace_slow'
  | 'long_pace_fast'
  | 'endurance_pace_correct'
  | 'endurance_pace_slow'
  | 'endurance_pace_fast'
  | 'steady_pace_correct'
  | 'steady_pace_slow'
  | 'steady_pace_fast'
  | 'progression_pace_correct'
  | 'progression_pace_slow'
  | 'progression_pace_fast'
  | 'tempo_pace_correct'
  | 'tempo_pace_slow'
  | 'tempo_pace_fast'
  | 'interval_pace_correct'
  | 'interval_pace_slow'
  | 'interval_pace_fast'
  | 'fartlek_pace_correct'
  | 'fartlek_pace_slow'
  | 'fartlek_pace_fast'
  | 'hill_pace_correct'
  | 'hill_pace_slow'
  | 'hill_pace_fast'
  | 'trail_pace_correct'
  | 'trail_pace_slow'
  | 'trail_pace_fast'
  | 'race_pace_correct'
  | 'race_pace_slow'
  | 'race_pace_fast'
  | 'unknown_pace_correct'
  | 'unknown_pace_slow'
  | 'unknown_pace_fast'
  // TrainingDescriptionUtils strings
  | 'race_day_title'
  | 'race_day_description'
  | 'recovery_run_title'
  | 'recovery_run_description'
  | 'base_run_title'
  | 'base_run_description'
 | 'long_run_title'
  | 'long_run_description'
  | 'endurance_run_title'
  | 'endurance_run_description'
  | 'steady_state_run_title'
  | 'steady_state_run_description'
  | 'progression_run_title'
  | 'progression_run_description'
  | 'tempo_run_title'
  | 'tempo_run_description'
  | 'interval_run_title'
  | 'interval_run_description'
  | 'fartlek_title'
  | 'fartlek_description'
  | 'hill_repeats_title'
  | 'hill_repeats_description'
  | 'strides_title'
  | 'strides_description'
  | 'trail_run_title'
  | 'trail_run_description'
 | 'strength_training_title'
  | 'strength_training_description'
  | 'stability_balance_title'
  | 'stability_balance_description'
  | 'flexibility_mobility_title'
  | 'flexibility_mobility_description'
  | 'rest_title'
  | 'rest_description'
  | 'general_training_title'
  | 'general_training_description'
  // EffortUtils strings
  | 'very_light_effort'
  | 'light_effort'
  | 'moderate_effort'
  | 'heavy_effort'
  | 'very_heavy_effort'
  | 'default_effort'
  // PackageModal component
  | 'package_management_title'
  | 'free_trial_title'
  | 'free_trial_description'
  | 'trial_button_used'
  | 'trial_button_start'
  | 'subscription_title'
  | 'subscription_description'
  | 'payg_title'
  | 'payg_description'
  | 'select_end_date'
  | 'end_date_min_info'
  | 'payg_button_select_date'
  | 'payg_button_pay_now'
  | 'coach_title'
  | 'coach_description'
  | 'coming_soon'
  | 'sorry_title'
  | 'sorry_description'
  | 'sorry_back_button'
  | 'sorry_open_website_button'
  | 'trial_confirmation_title'
  | 'trial_confirmation_description'
  | 'trial_confirmation_cancel_button'
  | 'trial_confirmation_confirm_button'
  | 'trial_success_title'
  | 'trial_success_description'
  | 'trial_success_close_button'
  | 'one_month_cycle'
  | 'six_month_cycle'
  | 'twelve_month_cycle'
  | 'price_unit'
  | 'total_payment'
  | 'days_info'
  | 'calculation_info'
  | 'select_package_button'
  | 'discount_text'
  | 'days'
  // Training completion messages
  | 'training_completed_title'
  | 'training_completed_rest_message'

// Define the structure of our localization strings
type LocalizationStrings = Record<StringKeys, Record<SupportedLanguage, string>>;

// All localization strings for the app
const localizationStrings: LocalizationStrings = {
  role_label: {
    Indonesia: 'Role :',
    English: 'Role:'
  },
  subscription_status_label: {
    Indonesia: 'Status:',
    English: 'Status:'
  },
  subscription_expiry_label: {
    Indonesia: 'Berlaku sampai:',
    English: 'Valid until:'
  },
  subscription_status_inactive: {
    Indonesia: 'Tidak aktif',
    English: 'Inactive'
  },
  subscription_status_trialing: {
    Indonesia: 'Uji Coba',
    English: 'Trial'
  },
  subscription_status_active: {
    Indonesia: 'Aktif',
    English: 'Active'
  },
  subscription_status_past_due: {
    Indonesia: 'Jatuh Tempo',
    English: 'Past Due'
  },
  subscription_status_canceled: {
    Indonesia: 'Dibatalkan',
    English: 'Canceled'
  },
  subscription_status_incomplete: {
    Indonesia: 'Tidak Lengkap',
    English: 'Incomplete'
  },
  subscription_date_unavailable: {
    Indonesia: 'Tanggal tidak tersedia',
    English: 'Date not available'
  },
  subscription_date_invalid: {
    Indonesia: 'Tanggal tidak valid',
    English: 'Invalid date'
  },
  settings_title: {
    Indonesia: 'Pengaturan',
    English: 'Settings'
  },
  manage_connections: {
    Indonesia: 'Kelola Koneksi',
    English: 'Manage Connections'
  },
  notifications: {
    Indonesia: 'Notifikasi',
    English: 'Notifications'
  },
  language: {
    Indonesia: 'Bahasa',
    English: 'Language'
  },
  dark_mode: {
    Indonesia: 'Mode Gelap',
    English: 'Dark Mode'
  },
  light_mode: {
    Indonesia: 'Mode Terang',
    English: 'Light Mode'
  },
  help_support: {
    Indonesia: 'Bantuan & Dukungan',
    English: 'Help & Support'
  },
  logout: {
    Indonesia: 'Keluar',
    English: 'Logout'
  },
  footer_line1: {
    Indonesia: 'Stridr.Pro presented by Perlarian.id',
    English: 'Stridr.Pro presented by Perlarian.id'
  },
  footer_line2: {
    Indonesia: 'Made with ❤ from Indonesia',
    English: 'Made with ❤ from Indonesia'
  },
  footer_line3: {
    Indonesia: 'Hak Cipta dilindungi Undang-Undang - Version 1.0.0',
    English: 'All Rights Reserved - Version 1.0.0'
  },
  select_language_title: {
    Indonesia: 'Pilih Bahasa',
    English: 'Select Language'
  },
  home_title: {
    Indonesia: 'Beranda',
    English: 'Home'
  },
  progress_title: {
    Indonesia: 'Perkembangan',
    English: 'Progress'
  },
  training_title: {
    Indonesia: 'Latihan',
    English: 'Training'
  },
  profile_title: {
    Indonesia: 'Profil',
    English: 'Profile'
  },
  welcome_message: {
    Indonesia: 'Selamat Datang',
    English: 'Welcome'
  },
  todays_training: {
    Indonesia: 'Latihan Hari Ini',
    English: 'Today\'s Training'
  },
  weekly_progress: {
    Indonesia: 'Progres Minggu Ini',
    English: 'Weekly Progress'
  },
  view_details: {
    Indonesia: 'Lihat Detail',
    English: 'View Details'
  },
  rest_day_message: {
    Indonesia: 'Hari ini adalah Hari Istirahat — tapi jangan lupa mobilitas dan pemulihan! Coba 5 menit foam roll atau stretching ringan.',
    English: 'Today is a Rest Day — but don\'t forget mobility and recovery! Try 5 minutes of foam rolling or light stretching.'
  },
  weekly_distance: {
    Indonesia: 'Total jarak mingguan:',
    English: 'Total weekly distance:'
  },
  no_progress_data: {
    Indonesia: 'Tidak ada data progres',
    English: 'No progress data'
  },
  yesterdays_analysis: {
    Indonesia: 'Analisa:',
    English: 'Analysis:'
  },
  enter_training_results: {
    Indonesia: 'Masukkan hasil latihan',
    English: 'Enter training results'
  },
  upcoming_training: {
    Indonesia: 'Latihan Mendatang',
    English: 'Upcoming Training'
  },
  loading_training_plans: {
    Indonesia: 'Memuat rencana latihan...',
    English: 'Loading training plans...'
  },
  failed_to_load_training_data: {
    Indonesia: 'Gagal memuat data latihan',
    English: 'Failed to load training data'
  },
  retry: {
    Indonesia: 'Coba Lagi',
    English: 'Retry'
  },
  no_training_plans_found: {
    Indonesia: 'Tidak ada rencana latihan yang ditemukan',
    English: 'No training plans found'
  },
  training_plans_will_appear_here: {
    Indonesia: 'Rencana latihan Anda akan muncul di sini setelah dibuat.',
    English: 'Your training plans will appear here once they\'re created.'
  },
  no_training_program_for_date: {
    Indonesia: 'Tidak ada program latihan untuk tanggal ini',
    English: 'No training program for this date'
  },
  mark_complete: {
    Indonesia: 'Tandai Selesai',
    English: 'Mark Complete'
  },
  // ProgramSection component
  pace_label: {
    Indonesia: 'Pace: ',
    English: 'Pace: '
  },
  // EffortLabel component
  effort_label: {
    Indonesia: 'Effort: ',
    English: 'Effort: '
  },
  // RunningAnalyze component
  ai_performance_analysis: {
    Indonesia: 'Analisa Performa dengan AI',
    English: 'AI Performance Analysis'
  },
  // WeeklyCalendar component
  monday: {
    Indonesia: 'S',
    English: 'M'
  },
  tuesday: {
    Indonesia: 'S',
    English: 'T'
  },
  wednesday: {
    Indonesia: 'R',
    English: 'W'
  },
  thursday: {
    Indonesia: 'K',
    English: 'T'
  },
  friday: {
    Indonesia: 'J',
    English: 'F'
  },
  saturday: {
    Indonesia: 'S',
    English: 'S'
  },
  sunday: {
    Indonesia: 'M',
    English: 'S'
  },
  this_week: {
    Indonesia: 'Minggu Ini',
    English: 'This Week'
  },
  // MonthlyCalendar component
  january: {
    Indonesia: 'Januari',
    English: 'January'
  },
  february: {
    Indonesia: 'Februari',
    English: 'February'
  },
  march: {
    Indonesia: 'Maret',
    English: 'March'
  },
  april: {
    Indonesia: 'April',
    English: 'April'
  },
  may: {
    Indonesia: 'Mei',
    English: 'May'
  },
  june: {
    Indonesia: 'Juni',
    English: 'June'
  },
  july: {
    Indonesia: 'Juli',
    English: 'July'
  },
  august: {
    Indonesia: 'Agustus',
    English: 'August'
  },
  september: {
    Indonesia: 'September',
    English: 'September'
  },
  october: {
    Indonesia: 'Oktober',
    English: 'October'
  },
  november: {
    Indonesia: 'November',
    English: 'November'
  },
  december: {
    Indonesia: 'Desember',
    English: 'December'
  },
  // AddTrainingModal component
  create_schedule_title: {
    Indonesia: 'Buat Jadwal',
    English: 'Create Schedule'
  },
  date_label: {
    Indonesia: 'Tanggal',
    English: 'Date'
  },
  select_date_placeholder: {
    Indonesia: 'Pilih tanggal',
    English: 'Select date'
  },
  training_title_label: {
    Indonesia: 'Judul Latihan',
    English: 'Training Title'
  },
  training_title_placeholder: {
    Indonesia: 'e.g. Tempo Run',
    English: 'e.g. Tempo Run'
  },
  program_label: {
    Indonesia: 'Program',
    English: 'Program'
  },
  program_placeholder: {
    Indonesia: 'e.g. 10k',
    English: 'e.g. 10k'
  },
  pace_range_label: {
    Indonesia: 'Range Pace',
    English: 'Pace Range'
  },
  pace_range_placeholder: {
    Indonesia: 'e.g. 5:00 - 6:00',
    English: 'e.g. 5:00 - 6:00'
  },
  add_training_cancel_button: {
    Indonesia: 'Batal',
    English: 'Cancel'
  },
  saving_text: {
    Indonesia: 'Menyimpan...',
    English: 'Saving...'
  },
  add_training_save_button: {
    Indonesia: 'Simpan',
    English: 'Save'
  },
  // LogTrainingModal component
  log_training_title: {
    Indonesia: 'Log Latihan',
    English: 'Log Training'
  },
  log_training_cancel_button: {
    Indonesia: 'Batal',
    English: 'Cancel'
  },
  log_training_save_button: {
    Indonesia: 'Simpan',
    English: 'Save'
  },
  distance_label: {
    Indonesia: 'Jarak Lari',
    English: 'Running Distance'
  },
  time_label: {
    Indonesia: 'Waktu',
    English: 'Time'
  },
  pace_unit: {
    Indonesia: '/km',
    English: '/km'
  },
  average_hr_label: {
    Indonesia: 'Rata-rata HR',
    English: 'Average HR'
  },
  average_hr_placeholder: {
    Indonesia: '0',
    English: '0'
  },
  bpm_unit: {
    Indonesia: 'bpm',
    English: 'bpm'
  },
  // CreateAITrainingModal component
  create_ai_program_title: {
    Indonesia: 'Buat Program AI',
    English: 'Create AI Program'
  },
  runner_profile_title: {
    Indonesia: 'Profil Pelari',
    English: 'Runner Profile'
  },
  age_label: {
    Indonesia: 'Umur',
    English: 'Age'
  },
  age_placeholder: {
    Indonesia: 'Tahun',
    English: 'Years'
  },
  gender_label: {
    Indonesia: 'Jenis Kelamin',
    English: 'Gender'
  },
  male_option: {
    Indonesia: 'Laki-laki',
    English: 'Male'
  },
  female_option: {
    Indonesia: 'Perempuan',
    English: 'Female'
  },
  running_experience_label: {
    Indonesia: 'Pengalaman Lari',
    English: 'Running Experience'
  },
  experience_less_than_6_months: {
    Indonesia: '< 6 Bulan',
    English: '< 6 Months'
  },
  experience_6_to_12_months: {
    Indonesia: '6-12 Bulan',
    English: '6-12 Months'
  },
  experience_1_to_3_years: {
    Indonesia: '1-3 Tahun',
    English: '1-3 Years'
  },
  experience_3_plus_years: {
    Indonesia: '3+ Tahun',
    English: '3+ Years'
  },
  current_running_ability_label: {
    Indonesia: 'Kemampuan Lari Saat Ini',
    English: 'Current Running Ability'
  },
  beginner_ability: {
    Indonesia: 'Pemula',
    English: 'Beginner'
  },
  intermediate_ability: {
    Indonesia: 'Menengah',
    English: 'Intermediate'
  },
  advanced_ability: {
    Indonesia: 'Mahir',
    English: 'Advanced'
  },
  injury_history_label: {
    Indonesia: 'Riwayat Cidera (jika ada)',
    English: 'Injury History (if any)'
  },
  injury_history_placeholder: {
    Indonesia: 'Deskripsikan riwayat cidera Anda',
    English: 'Describe your injury history'
  },
  fitness_level_title: {
    Indonesia: 'Level Kebugaran',
    English: 'Fitness Level'
  },
  personal_best_label: {
    Indonesia: 'Personal Best (PB) Saat Ini',
    English: 'Current Personal Best (PB)'
  },
  distance_placeholder: {
    Indonesia: 'Jarak (e.g. 5k)',
    English: 'Distance (e.g. 5k)'
  },
  time_placeholder: {
    Indonesia: 'Waktu (HH:MM:SS)',
    English: 'Time (HH:MM:SS)'
  },
  add_another_distance: {
    Indonesia: 'Tambah Jarak Lain',
    English: 'Add Another Distance'
  },
  weekly_running_distance_label: {
    Indonesia: 'Total Jarak Lari Mingguan',
    English: 'Total Weekly Running Distance'
  },
  weekly_distance_placeholder: {
    Indonesia: 'km per minggu',
    English: 'km per week'
  },
  distance_unit_km: {
    Indonesia: 'km',
    English: 'km'
  },
  longest_run_label: {
    Indonesia: 'Lari Terjauh (3 Bulan Terakhir)',
    English: 'Longest Run (Last 3 Months)'
  },
  training_target_title: {
    Indonesia: 'Target Latihan',
    English: 'Training Target'
  },
  training_start_date_label: {
    Indonesia: 'Tanggal Mulai Latihan',
    English: 'Training Start Date'
  },
  main_target_label: {
    Indonesia: 'Target Utama',
    English: 'Main Target'
  },
  maintain_fitness_target: {
    Indonesia: 'Menjaga Kebugaran',
    English: 'Maintain Fitness'
  },
  next_race_target: {
    Indonesia: 'Race Selanjutnya',
    English: 'Next Race'
  },
  fitness_program_focus_label: {
    Indonesia: 'Fokus Program Kebugaran',
    English: 'Fitness Program Focus'
  },
  general_fitness_focus: {
    Indonesia: 'Jaga Kebugaran Umum',
    English: 'Maintain General Fitness'
  },
  improve_basic_speed_focus: {
    Indonesia: 'Tingkatkan Kecepatan Dasar',
    English: 'Improve Basic Speed'
  },
  increase_running_distance_focus: {
    Indonesia: 'Tambah Jarak Lari',
    English: 'Increase Running Distance'
  },
  fitness_program_info: {
    Indonesia: 'Program yang akan dibuat memiliki rentang selama 4 minggu dengan menu yang disesuaikan dengan fokusan diatas.',
    English: 'The program will be created with a 4-week range with menus customized according to the focus above.'
  },
  race_date_label: {
    Indonesia: 'Tanggal Race',
    English: 'Race Date'
  },
  race_category_placeholder: {
    Indonesia: '5k, 10k, HM, FM',
    English: '5k, 10k, HM, FM'
  },
  target_time_label: {
    Indonesia: 'Target Waktu',
    English: 'Target Time'
  },
  time_format_placeholder: {
    Indonesia: 'HH:MM:SS',
    English: 'HH:MM:SS'
  },
  training_preferences_title: {
    Indonesia: 'Preferensi Latihan',
    English: 'Training Preferences'
  },
  select_training_days_label: {
    Indonesia: 'Pilih Hari Latihan',
    English: 'Select Training Days'
  },
  long_run_day_preference_label: {
    Indonesia: 'Preferensi Hari Long Run',
    English: 'Long Run Day Preference'
  },
  select_from_training_days_placeholder: {
    Indonesia: 'Pilih dari hari latihan...',
    English: 'Select from training days...'
  },
  access_to_running_track_label: {
    Indonesia: 'Akses ke Trek Lari?',
    English: 'Access to Running Track?'
  },
  yes_option: {
    Indonesia: 'Ya',
    English: 'Yes'
  },
  no_option: {
    Indonesia: 'Tidak',
    English: 'No'
  },
  other_notes_title: {
    Indonesia: 'Catatan Lainnya',
    English: 'Other Notes'
  },
  additional_notes_label: {
    Indonesia: 'Catatan Tambahan',
    English: 'Additional Notes'
  },
  additional_notes_placeholder: {
    Indonesia: 'Saya memiliki race FM lain di tengah jadwal tanggal 5 Oktober 2025 atau Saya memiliki preferensi Interval di hari Rabu',
    English: 'I have another FM race in the middle of the schedule on October 5, 2025 or I prefer Interval on Wednesday'
  },
  creating_text: {
    Indonesia: 'Membuat...',
    English: 'Creating...'
  },
  create_program_button: {
    Indonesia: 'Buat Program',
    English: 'Create Program'
  },
  // TrainingPreview component
  ai_results_title: {
    Indonesia: 'Hasil AI',
    English: 'AI Results'
  },
  success_alert_title: {
    Indonesia: 'Sukses',
    English: 'Success'
  },
  success_save_message: {
    Indonesia: 'Rencana latihan berhasil disimpan!',
    English: 'Training plan saved successfully!'
  },
  error_alert_title: {
    Indonesia: 'Error',
    English: 'Error'
  },
  error_save_message: {
    Indonesia: 'Gagal menyimpan rencana latihan',
    English: 'Failed to save training plan'
  },
  error_saving_message: {
    Indonesia: 'Terjadi kesalahan saat menyimpan rencana latihan',
    English: 'An error occurred while saving the training plan'
  },
  training_preview_back_button: {
    Indonesia: 'Kembali',
    English: 'Back'
  },
  training_preview_retry_button: {
    Indonesia: 'Ulangi',
    English: 'Retry'
  },
  training_preview_save_button: {
    Indonesia: 'Simpan',
    English: 'Save'
  },
  // TrainingDescriptionCard component
  training_info_label: {
    Indonesia: 'Info Latihan',
    English: 'Training Info'
  },
  created_with_ai: {
    Indonesia: 'Dibuat dengan AI',
    English: 'Created with AI'
  },
  // AIChatBox component
  ask_ai_for_adjustments_title: {
    Indonesia: 'Tanya AI untuk Penyesuaian',
    English: 'Ask AI for Adjustments'
  },
  ai_prompt_text: {
    Indonesia: 'Tanya AI untuk penyesuaian jadwal dan tips lari',
    English: 'Ask AI for schedule adjustments and running tips'
  },
  error_contacting_ai: {
    Indonesia: 'Maaf, terjadi kesalahan saat menghubungi AI. Silakan coba lagi.',
    English: 'Sorry, an error occurred while contacting AI. Please try again.'
  },
  schedule_changes_title: {
    Indonesia: 'Perubahan Jadwal',
    English: 'Schedule Changes'
  },
  cancel_button: {
    Indonesia: 'Batal',
    English: 'Cancel'
  },
  processing_text: {
    Indonesia: 'Memproses...',
    English: 'Processing...'
  },
  approve_button: {
    Indonesia: 'Setuju',
    English: 'Approve'
  },
  error_approving_changes: {
    Indonesia: 'Maaf, terjadi kesalahan saat menyetujui perubahan. Silakan coba lagi.',
    English: 'Sorry, an error occurred while approving changes. Please try again.'
  },
  type_your_message_placeholder: {
    Indonesia: 'Ketik pesan Anda...',
    English: 'Type your message...'
  },
  fitness_program_info_text: {
    Indonesia: 'Program yang akan dibuat memiliki rentang selama 4 minggu dengan menu yang disesuaikan dengan fokusan diatas.',
    English: 'The program will be created with a 4-week range with menus customized according to the focus above.'
  },
  template_10km_race: {
    Indonesia: 'Saya memiliki jadwal lari dengan kompetisi 10km pada tanggal',
    English: 'I have a running schedule with a 10km competition on'
  },
  template_adjust_schedule: {
    Indonesia: 'sesuaikan jadwal saya',
    English: 'adjust my schedule'
  },
  template_injury_adjustment: {
    Indonesia: 'Saya cedera, sesuaikan jadwal 7 hari kedepan',
    English: 'I am injured, adjust my schedule for the next 7 days'
  },
  template_hr_tips: {
    Indonesia: 'Berikan saya tips untuk lari dengan HR Tinggi',
    English: 'Give me tips for running with high HR'
  },
  replacing_workout: {
    Indonesia: 'Mengganti latihan pada',
    English: 'Replacing workout on'
  },
  become: {
    Indonesia: 'menjadi',
    English: 'become'
  },
  schedule_changes: {
    Indonesia: 'Perubahan jadwal',
    English: 'Schedule changes'
  },
  // AnalysisUtils strings
  distance_below_target: {
    Indonesia: 'Jarak larimu di bawah target. Ingat, setiap kilometer berarti untuk progresmu.',
    English: 'Your distance is below target. Remember, every kilometer matters for your progress.'
  },
  distance_on_target: {
    Indonesia: 'Jarak tercapai! ✅ Kerja bagus menjaga konsistensi.',
    English: 'Distance achieved! ✅ Good job maintaining consistency.'
  },
  distance_above_target: {
    Indonesia: 'Semangat sekali! Jaraknya melebihi target. Pastikan tidak kelelahan untuk sesi berikutnya.',
    English: 'What enthusiasm! Distance exceeded target. Make sure not to get too tired for the next session.'
  },
  hr_below_target: {
    Indonesia: 'Detak jantungmu sangat terkendali, ini pertanda kebugaran yang sangat baik.',
    English: 'Your heart rate is very controlled, this is a sign of very good fitness.'
  },
  hr_on_target: {
    Indonesia: 'Detak jantungmu stabil di zona yang tepat. Efisien sekali!',
    English: 'Your heart rate is stable in the right zone. Very efficient!'
  },
  hr_above_target: {
    Indonesia: 'Kuperhatikan HR-mu di atas target (⚠️). Ini menandakan tubuh bekerja lebih keras dari biasanya. Pastikan cukup istirahat.',
    English: 'I notice your HR is above target (⚠️). This indicates your body is working harder than usual. Make sure to get enough rest.'
  },
  recovery_pace_correct: {
    Indonesia: 'Pacemu tepat di target recovery. ✅ Ini menunjukkan disiplin yang hebat untuk benar-benar fokus pada pemulihan.',
    English: 'Your pace is exactly on target recovery. ✅ This shows great discipline to truly focus on recovery.'
  },
  recovery_pace_slow: {
    Indonesia: 'Pacemu lebih lambat dari target, dan itu bagus! Ini menunjukkan kamu benar-benar fokus pada pemulihan aktif.',
    English: 'Your pace is slower than target, and that\'s good! This shows you\'re truly focused on active recovery.'
  },
  recovery_pace_fast: {
    Indonesia: 'Namun, pacemu lebih cepat dari target. Ingat, tujuan utama sesi ini adalah pemulihan, bukan kecepatan.',
    English: 'However, your pace is faster than target. Remember, the main purpose of this session is recovery, not speed.'
  },
  base_pace_correct: {
    Indonesia: 'Menjaga pace di zona ini secara konsisten adalah kunci membangun fondasi aerobik yang kuat. Eksekusi sempurna!',
    English: 'Maintaining pace in this zone consistently is the key to building a strong aerobic foundation. Perfect execution!'
  },
  base_pace_slow: {
    Indonesia: 'Kamu berlari sedikit lebih santai dari target, ini bagus untuk membangun fondasi aerobikmu dengan solid.',
    English: 'You\'re running a bit more relaxed than target, this is good for building your aerobic foundation solidly.'
  },
  base_pace_fast: {
    Indonesia: 'Pacemu lebih cepat dari target. Hati-hati jangan sampai sesi \'base building\' ini berubah menjadi sesi yang terlalu intens.',
    English: 'Your pace is faster than target. Be careful not to let this \'base building\' session turn into an overly intense session.'
  },
  long_pace_correct: {
    Indonesia: 'Eksekusi long run yang sangat baik! Menjaga pace tetap \'in range\' dari awal hingga akhir adalah tanda daya tahan yang solid.',
    English: 'Very good long run execution! Keeping pace \'in range\' from start to finish is a sign of solid endurance.'
  },
  long_pace_slow: {
    Indonesia: 'Pacemu lebih terkendali dari target. Ini adalah cara yang cerdas untuk menyelesaikan long run tanpa menguras energi berlebih.',
    English: 'Your pace is more controlled than target. This is a smart way to complete a long run without depleting excess energy.'
  },
  long_pace_fast: {
    Indonesia: 'Pacemu lebih cepat dari rencana. Di sesi long run, menjaga pace santai sangat penting untuk melatih sistem energimu.',
    English: 'Your pace is faster than planned. In a long run session, maintaining a relaxed pace is very important to train your energy system.'
  },
  endurance_pace_correct: {
    Indonesia: 'Kamu berhasil menjaga pace endurance dengan presisi. Sesi seperti inilah yang membangun ketahananmu.',
    English: 'You managed to maintain endurance pace with precision. Sessions like this are what build your endurance.'
  },
  endurance_pace_slow: {
    Indonesia: 'Pacemu lebih santai dari target. Ini tetap sesi endurance yang sangat bermanfaat untuk daya tahanmu.',
    English: 'Your pace is more relaxed than target. This is still a very beneficial endurance session for your stamina.'
  },
  endurance_pace_fast: {
    Indonesia: 'Pacemu lebih cepat dari target endurance. Pastikan ini adalah usaha yang terkontrol dan bukan \'race effort\'.',
    English: 'Your pace is faster than target endurance. Make sure this is a controlled effort and not a \'race effort\'.'
  },
  steady_pace_correct: {
    Indonesia: 'Pace steadymu sangat konsisten. ✅ Ini menunjukkan kontrol yang baik terhadap usaha lari.',
    English: 'Your steady pace is very consistent. ✅ This shows good control over your running effort.'
  },
  steady_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target. Tapi tetap menjaga konsistensi adalah kuncinya.',
    English: 'Your pace is slightly slower than target. But maintaining consistency is still the key.'
  },
  steady_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target. Pastikan kamu tetap merasa nyaman selama sesi ini.',
    English: 'Your pace is slightly faster than target. Make sure you still feel comfortable during this session.'
  },
  progression_pace_correct: {
    Indonesia: 'Pace progresifmu sangat baik! Meningkatkan kecepatan secara bertahap adalah cara yang efektif untuk melatih tubuh.',
    English: 'Your progressive pace is very good! Gradually increasing speed is an effective way to train the body.'
  },
  progression_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target. Tapi tetap fokus pada peningkatan kecepatan secara bertahap.',
    English: 'Your pace is slightly slower than target. But still focus on gradually increasing speed.'
  },
  progression_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target. Pastikan kamu tidak terlalu cepat di awal sesi.',
    English: 'Your pace is slightly faster than target. Make sure you\'re not too fast at the beginning of the session.'
  },
  tempo_pace_correct: {
    Indonesia: 'Pace tempomu tepat di zona target. ✅ Ini menunjukkan kemampuan laktat yang baik.',
    English: 'Your tempo pace is exactly in the target zone. ✅ This shows good lactate ability.'
  },
  tempo_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target tempo. Coba dorong sedikit kecepatanmu.',
    English: 'Your pace is slightly slower than target tempo. Try to push your speed a bit.'
  },
  tempo_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target tempo. Jangan terlalu agresif, fokus pada ritme yang terkontrol.',
    English: 'Your pace is slightly faster than target tempo. Don\'t be too aggressive, focus on controlled rhythm.'
  },
  interval_pace_correct: {
    Indonesia: 'Pace intervalmu sangat presisi! Ini adalah cara terbaik untuk meningkatkan VO2 max.',
    English: 'Your interval pace is very precise! This is the best way to increase VO2 max.'
  },
  interval_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target interval. Pastikan kamu memberikan usaha maksimal di setiap interval.',
    English: 'Your pace is slightly slower than target interval. Make sure you give maximum effort in each interval.'
  },
  interval_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target interval. Jangan terlalu cepat di interval pertama, pertahankan ritme.',
    English: 'Your pace is slightly faster than target interval. Don\'t be too fast in the first interval, maintain rhythm.'
  },
  fartlek_pace_correct: {
    Indonesia: 'Pace fartlekmu sangat bervariasi dan tepat! Ini adalah cara yang menyenangkan untuk melatih kecepatan.',
    English: 'Your fartlek pace is very varied and accurate! This is a fun way to train speed.'
  },
  fartlek_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih terkendali dari target fartlek. Jangan ragu untuk bervariasi dengan kecepatan.',
    English: 'Your pace is slightly more controlled than target fartlek. Don\'t hesitate to vary your speed.'
  },
  fartlek_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target fartlek. Pastikan kamu tetap bisa menikmati variasi latihan.',
    English: 'Your pace is slightly faster than target fartlek. Make sure you can still enjoy the variety of training.'
  },
  hill_pace_correct: {
    Indonesia: 'Pace hill repeatmu sangat baik! Menjaga ritme yang konsisten saat menanjak adalah kuncinya.',
    English: 'Your hill repeat pace is very good! Maintaining a consistent rhythm when climbing is the key.'
  },
  hill_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target hill repeat. Fokus pada teknik lari saat menanjak.',
    English: 'Your pace is slightly slower than target hill repeat. Focus on running technique when climbing.'
  },
  hill_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target hill repeat. Jangan terlalu memaksakan diri, fokus pada bentuk lari.',
    English: 'Your pace is slightly faster than target hill repeat. Don\'t force yourself too much, focus on running form.'
  },
  trail_pace_correct: {
    Indonesia: 'Pace trail runmu sangat tepat! Menjaga konsistensi di medan yang bervariasi membutuhkan kontrol yang baik.',
    English: 'Your trail run pace is very accurate! Maintaining consistency on varied terrain requires good control.'
  },
  trail_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target trail run. Nikmati pemandangan dan fokus pada keseimbangan.',
    English: 'Your pace is slightly slower than target trail run. Enjoy the scenery and focus on balance.'
  },
  trail_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target trail run. Hati-hati dengan medan yang tidak rata.',
    English: 'Your pace is slightly faster than target trail run. Be careful with uneven terrain.'
  },
  race_pace_correct: {
    Indonesia: 'Pace racemu sangat baik! Menjaga ritme yang konsisten adalah kunci kesuksesan di lomba.',
    English: 'Your race pace is very good! Maintaining a consistent rhythm is the key to success in the race.'
  },
  race_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target race. Jangan khawatir, kamu masih punya waktu untuk mengejar.',
    English: 'Your pace is slightly slower than target race. Don\'t worry, you still have time to catch up.'
  },
  race_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target race. Jaga ritme dan pastikan kamu bisa mempertahankannya.',
    English: 'Your pace is slightly faster than target race. Maintain rhythm and make sure you can sustain it.'
  },
  unknown_pace_correct: {
    Indonesia: 'Pace latihanmu sangat konsisten. ✅ Ini menunjukkan kontrol yang baik.',
    English: 'Your training pace is very consistent. ✅ This shows good control.'
  },
  unknown_pace_slow: {
    Indonesia: 'Pacemu sedikit lebih lambat dari target. Tapi tetap menjaga konsistensi adalah kuncinya.',
    English: 'Your pace is slightly slower than target. But maintaining consistency is still the key.'
  },
  unknown_pace_fast: {
    Indonesia: 'Pacemu sedikit lebih cepat dari target. Pastikan kamu tetap merasa nyaman.',
    English: 'Your pace is slightly faster than target. Make sure you still feel comfortable.'
  },
  // TrainingDescriptionUtils strings
  race_day_title: {
    Indonesia: 'Race Day (Hari Pertandingan)',
    English: 'Race Day'
  },
  race_day_description: {
    Indonesia: 'Hari pertandingan adalah momen puncak dari semua latihan yang telah Anda lakukan. Ini adalah kesempatan untuk memperlihatkan hasil dari berminggu-minggu persiapan. Strategi terbaik adalah menjalani perlombaan dengan pace yang telah direncanakan, tetap terhidrasi dengan baik, dan menikmati pengalaman berlari bersama ribuan pelari lainnya. Ingatlah bahwa setiap race adalah pengalaman belajar yang berharga, terlepas dari hasilnya.',
    English: 'Race day is the peak moment of all the training you\'ve done. It\'s an opportunity to showcase the results of weeks of preparation. The best strategy is to run the race with your planned pace, stay well hydrated, and enjoy the experience of running alongside thousands of other runners. Remember that every race is a valuable learning experience, regardless of the outcome.'
  },
  recovery_run_title: {
    Indonesia: 'Recovery Run (Lari Pemulihan)',
    English: 'Recovery Run'
  },
  recovery_run_description: {
    Indonesia: 'Bagian terpenting dari semua program latihan. Istirahat adalah saat di mana tubuh memperbaiki diri, membangun kembali jaringan otot yang rusak, dan menjadi lebih kuat. Tanpa istirahat yang cukup, risiko cedera dan kelelahan berlebih (overtraining) akan meningkat drastis.',
    English: 'The most important part of any training program. Rest is when the body repairs itself, rebuilds damaged muscle tissue, and becomes stronger. Without adequate rest, the risk of injury and overtraining will increase drastically.'
  },
  base_run_title: {
    Indonesia: 'Base Run (Lari Dasar)',
    English: 'Base Run'
  },
  base_run_description: {
    Indonesia: 'Lari dengan jarak pendek hingga menengah yang dilakukan dengan kecepatan alami dan nyaman (bisa sambil mengobrol). Latihan ini adalah fondasi utama dari program lari manapun, yang bertujuan untuk membangun daya tahan aerobik dan kebugaran dasar.',
    English: 'Running short to medium distances at a natural and comfortable pace (can be done while chatting). This exercise is the main foundation of any running program, aimed at building aerobic endurance and basic fitness.'
  },
  long_run_title: {
    Indonesia: 'Long Run (Lari Jarak Jauh)',
    English: 'Long Run'
  },
  long_run_description: {
    Indonesia: 'Sesi lari dengan jarak terpanjang dalam jadwal latihan mingguan. Dilakukan dengan kecepatan santai, tujuannya adalah untuk meningkatkan daya tahan (endurance), melatih tubuh menggunakan lemak sebagai sumber energi, dan membangun ketahanan mental.',
    English: 'A running session with the longest distance in the weekly training schedule. Done at an easy pace, its purpose is to increase endurance, train the body to use fat as an energy source, and build mental resilience.'
  },
  endurance_run_title: {
    Indonesia: 'Endurance Run (Lari Daya Tahan)',
    English: 'Endurance Run'
  },
  endurance_run_description: {
    Indonesia: 'Lari dengan kecepatan stabil dan terkendali yang bertujuan untuk membangun kapasitas aerobik dan meningkatkan efisiensi jantung serta paru-paru. Latihan ini merupakan fondasi penting untuk meningkatkan daya tahan tubuh dalam berlari jarak jauh.',
    English: 'Running at a stable and controlled speed aimed at building aerobic capacity and improving heart and lung efficiency. This exercise is an important foundation for increasing the body\'s endurance in long-distance running.'
  },
  steady_state_run_title: {
    Indonesia: 'Steady State Run (Lari Kecepatan Stabil)',
    English: 'Steady State Run'
  },
  steady_state_run_description: {
    Indonesia: 'Lari pada kecepatan konstan yang dapat dipertahankan dalam waktu lama, biasanya pada intensitas sedang (Zone 3). Latihan ini efektif untuk meningkatkan kapasitas aerobik tanpa memberi beban berlebih pada tubuh.',
    English: 'Running at a constant speed that can be maintained for a long time, usually at moderate intensity (Zone 3). This exercise is effective for increasing aerobic capacity without overloading the body.'
  },
  progression_run_title: {
    Indonesia: 'Progression Run (Lari Progresif)',
    English: 'Progression Run'
  },
  progression_run_description: {
    Indonesia: 'Lari yang dimulai dengan kecepatan santai, kemudian secara bertahap ditingkatkan hingga mencapai kecepatan yang lebih tinggi di akhir sesi. Latihan ini sangat baik untuk melatih tubuh agar terbiasa berlari lebih cepat saat sudah mulai lelah.',
    English: 'Running that starts at an easy pace, then gradually increases to a higher speed by the end of the session. This exercise is excellent for training the body to get used to running faster when it starts to get tired.'
  },
  tempo_run_title: {
    Indonesia: 'Tempo Run (Lari Tempo)',
    English: 'Tempo Run'
  },
  tempo_run_description: {
    Indonesia: 'Lari dengan kecepatan "cukup berat tapi masih terkendali" (comfortably hard) yang dipertahankan secara konstan selama periode waktu tertentu (misalnya 20-40 menit). Tujuannya adalah untuk meningkatkan ambang laktat (lactate threshold), sehingga Anda bisa berlari lebih cepat untuk waktu yang lebih lama.',
    English: 'Running at a "comfortably hard" pace that is maintained constantly for a certain period of time (e.g. 20-40 minutes). The purpose is to increase the lactate threshold, so you can run faster for longer periods.'
  },
  interval_run_title: {
    Indonesia: 'Interval Run (Lari Interval)',
    English: 'Interval Run'
  },
  interval_run_description: {
    Indonesia: 'Sesi latihan yang menyelingi antara lari dengan intensitas tinggi (sprint) dalam jarak atau waktu tertentu, dengan periode pemulihan berupa jogging pelan atau jalan kaki. Latihan ini sangat efektif untuk meningkatkan kecepatan, stamina, dan kapasitas VO2 max.',
    English: 'A training session that alternates between high-intensity running (sprints) for specific distances or times, with recovery periods of slow jogging or walking. This exercise is very effective for improving speed, stamina, and VO2 max capacity.'
  },
  fartlek_title: {
    Indonesia: 'Fartlek',
    English: 'Fartlek'
  },
  fartlek_description: {
    Indonesia: 'Berasal dari bahasa Swedia yang berarti \'permainan kecepatan\'. Ini adalah latihan interval yang tidak terstruktur. Anda bebas mengubah-ubah kecepatan lari, misalnya berlari cepat dari satu tiang listrik ke tiang berikutnya, lalu jogging santai, kemudian lari cepat lagi. Tujuannya untuk melatih kecepatan dan ketahanan dengan cara yang lebih fleksibel dan menyenangkan.',
    English: 'From Swedish meaning \'speed play\'. This is an unstructured interval training. You are free to change running speeds, for example running fast from one lamppost to the next, then slow jogging, then running fast again. The purpose is to train speed and endurance in a more flexible and enjoyable way.'
  },
  hill_repeats_title: {
    Indonesia: 'Hill Repeats (Lari Tanjakan Berulang)',
    English: 'Hill Repeats'
  },
  hill_repeats_description: {
    Indonesia: 'Latihan berlari menanjak secara berulang-ulang, dengan periode pemulihan berjalan atau jogging saat menuruni tanjakan. Latihan ini sangat baik untuk membangun kekuatan otot kaki, meningkatkan tenaga (power), dan memperbaiki efisiensi lari.',
    English: 'Running uphill repeatedly, with recovery periods of walking or jogging when descending the hill. This exercise is excellent for building leg muscle strength, increasing power, and improving running efficiency.'
  },
  strides_title: {
    Indonesia: 'Strides',
    English: 'Strides'
  },
  strides_description: {
    Indonesia: 'Lari cepat pendek (sekitar 100 meter) dengan akselerasi bertahap hingga mencapai sekitar 85-95% kecepatan maksimal, lalu melambat. Biasanya dilakukan setelah lari santai. Tujuannya untuk meningkatkan efisiensi neuromuskular dan memperbaiki postur lari tanpa membuat tubuh kelelahan.',
    English: 'Short fast runs (about 100 meters) with gradual acceleration up to about 85-95% of maximum speed, then slowing down. Usually done after an easy run. The purpose is to improve neuromuscular efficiency and correct running posture without exhausting the body.'
  },
  trail_run_title: {
    Indonesia: 'Trail Run (Lari Lintas Alam)',
    English: 'Trail Run'
  },
  trail_run_description: {
    Indonesia: 'Berlari di alam terbuka seperti perbukitan, hutan, atau pegunungan dengan medan yang tidak rata (tanah, bebatuan, lumpur). Latihan ini tidak hanya melatih kekuatan kaki dan keseimbangan, tetapi juga memberikan variasi dan tantangan yang berbeda dari lari di jalan raya.',
    English: 'Running in open nature such as hills, forests, or mountains with uneven terrain (soil, rocks, mud). This exercise not only trains leg strength and balance, but also provides variety and challenges different from road running.'
  },
  strength_training_title: {
    Indonesia: 'Strength Training (Latihan Kekuatan)',
    English: 'Strength Training'
  },
  strength_training_description: {
    Indonesia: 'Latihan beban atau menggunakan berat badan (seperti squat, lunges, push-up) untuk memperkuat otot-otot utama yang digunakan saat berlari (kaki, bokong, dan inti tubuh). Tujuannya adalah meningkatkan tenaga, efisiensi lari, dan mencegah cedera.',
    English: 'Weight training or using body weight (such as squats, lunges, push-ups) to strengthen the main muscles used when running (legs, glutes, and core). The purpose is to increase power, running efficiency, and prevent injury.'
  },
  stability_balance_title: {
    Indonesia: 'Stability & Balance (Latihan Stabilitas & Keseimbangan)',
    English: 'Stability & Balance'
  },
  stability_balance_description: {
    Indonesia: 'Latihan yang fokus untuk memperkuat otot-otot kecil penstabil di sekitar sendi, terutama pergelangan kaki, lutut, dan pinggul. Contohnya adalah berdiri dengan satu kaki atau menggunakan balance board. Ini sangat penting untuk mencegah cedera.',
    English: 'Exercises that focus on strengthening small stabilizing muscles around joints, especially ankles, knees, and hips. Examples include standing on one foot or using a balance board. This is very important for injury prevention.'
  },
  flexibility_mobility_title: {
    Indonesia: 'Flexibility & Mobility (Latihan Fleksibilitas & Mobilitas)',
    English: 'Flexibility & Mobility'
  },
  flexibility_mobility_description: {
    Indonesia: 'Aktivitas seperti peregangan (stretching), yoga, atau menggunakan foam roller untuk meningkatkan rentang gerak sendi dan kelenturan otot. Tujuannya adalah mengurangi kekakuan otot dan meningkatkan kenyamanan saat berlari.',
    English: 'Activities such as stretching, yoga, or using a foam roller to increase joint range of motion and muscle flexibility. The purpose is to reduce muscle stiffness and increase comfort when running.'
  },
  rest_title: {
    Indonesia: 'Rest (Istirahat)',
    English: 'Rest'
  },
  rest_description: {
    Indonesia: 'Bagian terpenting dari semua program latihan. Istirahat adalah saat di mana tubuh memperbaiki diri, membangun kembali jaringan otot yang rusak, dan menjadi lebih kuat. Tanpa istirahat yang cukup, risiko cedera dan kelelahan berlebih (overtraining) akan meningkat drastis.',
    English: 'The most important part of any training program. Rest is when the body repairs itself, rebuilds damaged muscle tissue, and becomes stronger. Without adequate rest, the risk of injury and overtraining will increase drastically.'
  },
  general_training_title: {
    Indonesia: 'Latihan Umum',
    English: 'General Training'
  },
  general_training_description: {
    Indonesia: 'Deskripsi latihan tidak tersedia.',
    English: 'Training description not available.'
  },
  // EffortUtils strings
  very_light_effort: {
    Indonesia: 'Sangat Ringan (Zone 2)',
    English: 'Very Light (Zone 2)'
  },
  light_effort: {
    Indonesia: 'Ringan (Zone 2-3)',
    English: 'Light (Zone 2-3)'
  },
  moderate_effort: {
    Indonesia: 'Sedang (Zone 3)',
    English: 'Moderate (Zone 3)'
  },
  heavy_effort: {
    Indonesia: 'Berat (Zone 4)',
    English: 'Heavy (Zone 4)'
  },
  very_heavy_effort: {
    Indonesia: 'Sangat Berat (Zone 5)',
    English: 'Very Heavy (Zone 5)'
  },
  default_effort: {
    Indonesia: 'Sangat Ringan (Zone 2)',
    English: 'Very Light (Zone 2)'
  },
  // PackageModal component
  package_management_title: {
    Indonesia: 'Manajemen Paket Langganan',
    English: 'Subscription Package Management'
  },
  free_trial_title: {
    Indonesia: 'Coba Gratis',
    English: 'Free Trial'
  },
  free_trial_description: {
    Indonesia: 'Dapatkan akses penuh ke semua fitur AI Coaching selama 2 minggu, tanpa biaya.',
    English: 'Get full access to all AI Coaching features for 2 weeks, no charge.'
  },
  trial_button_used: {
    Indonesia: 'Telah Digunakan',
    English: 'Already Used'
  },
  trial_button_start: {
    Indonesia: 'Mulai Percobaan 2 Minggu',
    English: 'Start 2-Week Trial'
  },
  subscription_title: {
    Indonesia: 'Berlangganan',
    English: 'Subscribe'
  },
  subscription_description: {
    Indonesia: 'Pilih paket yang paling sesuai untuk progres lari jangka panjangmu.',
    English: 'Choose the package that best suits your long-term running progress.'
  },
  payg_title: {
    Indonesia: 'Bayar Sesuai Pakai',
    English: 'Pay As You Go'
  },
  payg_description: {
    Indonesia: 'Fleksibilitas penuh. Pilih tanggal akhir dan bayar hanya untuk durasi setelah periode aktif berakhir.',
    English: 'Full flexibility. Choose an end date and pay only for the duration after your active period ends.'
  },
  select_end_date: {
    Indonesia: 'Pilih tanggal akhir',
    English: 'Select end date'
  },
  end_date_min_info: {
    Indonesia: 'Tanggal minimal: setelah periode aktif berakhir',
    English: 'Minimum date: after active period ends'
  },
  payg_button_select_date: {
    Indonesia: 'Pilih Tanggal Akhir',
    English: 'Select End Date'
  },
  payg_button_pay_now: {
    Indonesia: 'Bayar Sekarang',
    English: 'Pay Now'
  },
  coach_title: {
    Indonesia: 'Pelatih Bersertifikat',
    English: 'Certified Coach'
  },
  coach_description: {
    Indonesia: 'Dapatkan pelatihan personal dari pelatih bersertifikat untuk mencapai targetmu.',
    English: 'Get personal training from certified coaches to reach your goals.'
  },
  coming_soon: {
    Indonesia: 'Segera Hadir',
    English: 'Coming Soon'
  },
  sorry_title: {
    Indonesia: 'Maaf, pembayaran melalui aplikasi belum tersedia!',
    English: 'Sorry, in-app payment is not available yet!'
  },
  sorry_description: {
    Indonesia: 'Untuk sementara kamu bisa mengaktifkan paket latihan melalui website kami.',
    English: 'For now, you can activate training packages through our website.'
  },
  sorry_back_button: {
    Indonesia: 'Kembali',
    English: 'Back'
  },
  sorry_open_website_button: {
    Indonesia: 'Buka Website',
    English: 'Open Website'
  },
  trial_confirmation_title: {
    Indonesia: 'Apakah kamu yakin?',
    English: 'Are you sure?'
  },
  trial_confirmation_description: {
    Indonesia: 'Kamu hanya bisa menggunakan trial satu kali. Setelah aktivasi, kamu tidak bisa mengulang trial lagi.',
    English: 'You can only use the trial once. After activation, you cannot repeat the trial again.'
  },
  trial_confirmation_cancel_button: {
    Indonesia: 'Batal',
    English: 'Cancel'
  },
  trial_confirmation_confirm_button: {
    Indonesia: 'Yakin',
    English: 'Confirm'
  },
  trial_success_title: {
    Indonesia: 'Selamat! Trial kamu telah diaktifkan',
    English: 'Congratulations! Your trial has been activated'
  },
  trial_success_description: {
    Indonesia: 'Nikmati akses penuh ke semua fitur selama 2 minggu.',
    English: 'Enjoy full access to all features for 2 weeks.'
  },
  trial_success_close_button: {
    Indonesia: 'Tutup',
    English: 'Close'
  },
  one_month_cycle: {
    Indonesia: '1 Bulan',
    English: '1 Month'
  },
  six_month_cycle: {
    Indonesia: '6 Bulan',
    English: '6 Months'
  },
  twelve_month_cycle: {
    Indonesia: '12 Bulan',
    English: '12 Months'
  },
  price_unit: {
    Indonesia: '/bulan',
    English: '/month'
  },
  total_payment: {
    Indonesia: 'Total pembayaran',
    English: 'Total payment'
  },
  days_info: {
    Indonesia: 'Untuk',
    English: 'For'
  },
  calculation_info: {
    Indonesia: 'Dihitung mulai dari akhir periode aktif',
    English: 'Calculated starting from the end of active period'
  },
  select_package_button: {
    Indonesia: 'Pilih Paket',
    English: 'Select Package'
  },
  discount_text: {
    Indonesia: 'Diskon',
    English: 'Discount'
  },
  days: {
    Indonesia: 'hari',
    English: 'days'
  },
  // Training completion messages
  training_completed_title: {
    Indonesia: 'Latihan Selesai! 🎉',
    English: 'Training Completed! 🎉'
  },
  training_completed_rest_message: {
    Indonesia: 'Selamat atas latihan hari ini! Jangan lupa istirahat yang cukup agar tubuh bisa pulih dan kamu siap untuk sesi latihan berikutnya.',
    English: 'Congratulations on today\'s training! Don\'t forget to get proper rest so your body can recover and you\'ll be ready for the next training session.'
  }
};

// Function to get device language
export const getDeviceLanguage = (): SupportedLanguage => {
  let deviceLanguage: string;
  
  if (Platform.OS === 'ios') {
    deviceLanguage = NativeModules.SettingsManager.settings.AppleLocale ||
      NativeModules.SettingsManager.settings.AppleLanguages[0];
  } else {
    deviceLanguage = NativeModules.I18nManager.localeIdentifier;
  }
  
  // Check if device language is Indonesian, otherwise default to English
  if (deviceLanguage?.toLowerCase().includes('id')) {
    return 'Indonesia';
  } else {
    return 'English';
  }
};

// Custom hook to get localized strings
export const useLocalizedString = () => {
  const languageContext = useContext(LanguageContext);
  const currentLanguage = languageContext?.language || 'Indonesia';
  
  const getLocalizedString = (key: StringKeys): string => {
    return localizationStrings[key]?.[currentLanguage] || key;
  };
  
  return { getLocalizedString, currentLanguage };
};
