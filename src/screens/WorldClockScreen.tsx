import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { useClock, City } from '../context/ClockContext';
import { theme } from '../theme';
import { Ionicons } from '@expo/vector-icons';

// Database of cities to search from
const ALL_CITIES: City[] = [
  { id: 'lon', name: 'London', country: 'United Kingdom', timezone: 'Europe/London' },
  { id: 'par', name: 'Paris', country: 'France', timezone: 'Europe/Paris' },
  { id: 'dxb', name: 'Dubai', country: 'United Arab Emirates', timezone: 'Asia/Dubai' },
  { id: 'mum', name: 'Mumbai', country: 'India', timezone: 'Asia/Kolkata' },
  { id: 'sgp', name: 'Singapore', country: 'Singapore', timezone: 'Asia/Singapore' },
  { id: 'tok', name: 'Tokyo', country: 'Japan', timezone: 'Asia/Tokyo' },
  { id: 'syd', name: 'Sydney', country: 'Australia', timezone: 'Australia/Sydney' },
  { id: 'nyc', name: 'New York', country: 'United States', timezone: 'America/New_York' },
  { id: 'lax', name: 'Los Angeles', country: 'United States', timezone: 'America/Los_Angeles' },
  { id: 'chi', name: 'Chicago', country: 'United States', timezone: 'America/Chicago' },
  { id: 'sao', name: 'São Paulo', country: 'Brazil', timezone: 'America/Sao_Paulo' },
  { id: 'cai', name: 'Cairo', country: 'Egypt', timezone: 'Africa/Cairo' },
  { id: 'jnb', name: 'Johannesburg', country: 'South Africa', timezone: 'Africa/Johannesburg' },
  { id: 'nbo', name: 'Nairobi', country: 'Kenya', timezone: 'Africa/Nairobi' },
  { id: 'mow', name: 'Moscow', country: 'Russia', timezone: 'Europe/Moscow' },
  { id: 'sel', name: 'Seoul', country: 'South Korea', timezone: 'Asia/Seoul' },
  { id: 'hkg', name: 'Hong Kong', country: 'Hong Kong', timezone: 'Asia/Hong_Kong' },
  { id: 'bkk', name: 'Bangkok', country: 'Thailand', timezone: 'Asia/Bangkok' },
  { id: 'akl', name: 'Auckland', country: 'New Zealand', timezone: 'Pacific/Auckland' },
  { id: 'sha', name: 'Shanghai', country: 'China', timezone: 'Asia/Shanghai' },
];

export const WorldClockScreen: React.FC = () => {
  const {
    currentTime,
    is24Hour,
    setIs24Hour,
    addedCities,
    addCity,
    removeCity,
    themePreference,
    setThemePreference,
    colors,
    triggerHaptic,
  } = useClock();

  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dynamically generate styles based on active colors
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Format local date
  const formatLocalDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    };
    return date.toLocaleDateString(undefined, options);
  };

  // Format time for main display
  const formatTime = (date: Date, showSeconds = true) => {
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    let ampm = '';

    if (!is24Hour) {
      ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 should be 12
    }

    const hrStr = String(hours).padStart(2, '0');

    return {
      timeStr: showSeconds ? `${hrStr}:${minutes}:${seconds}` : `${hrStr}:${minutes}`,
      ampm,
    };
  };

  // Format city time
  const getCityTime = (timezone: string) => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: !is24Hour,
      };
      const formatted = new Intl.DateTimeFormat('en-US', options).format(currentTime);
      return formatted;
    } catch (e) {
      return '--:--';
    }
  };

  // Calculate timezone offset difference compared to local time
  const getTimeDifference = (timezone: string) => {
    try {
      const now = new Date();
      const localStr = now.toLocaleString('en-US');
      const targetStr = now.toLocaleString('en-US', { timeZone: timezone });
      
      const localDate = new Date(localStr);
      const targetDate = new Date(targetStr);
      
      const diffMs = targetDate.getTime() - localDate.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      const roundedDiff = Math.round(diffHours * 2) / 2;

      if (roundedDiff === 0) return 'Same time';
      const absDiff = Math.abs(roundedDiff);
      const formattedHours = Number.isInteger(absDiff) ? absDiff : absDiff.toFixed(1);
      return `${formattedHours}h ${roundedDiff > 0 ? 'ahead' : 'behind'}`;
    } catch (e) {
      return '';
    }
  };

  const filteredCities = ALL_CITIES.filter(
    city =>
      city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const localTimeData = formatTime(currentTime);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Clock</Text>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => {
            triggerHaptic();
            setSettingsModalVisible(true);
          }}
        >
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Main Digital Clock */}
      <View style={styles.mainClockContainer}>
        <View style={styles.timeWrapper}>
          <Text style={styles.timeText}>{localTimeData.timeStr}</Text>
          {!is24Hour && <Text style={styles.ampmText}>{localTimeData.ampm}</Text>}
        </View>
        <Text style={styles.dateText}>{formatLocalDate(currentTime)}</Text>
      </View>

      {/* Subheader for added cities */}
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>World Clock</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            triggerHaptic();
            setSearchQuery('');
            setCityModalVisible(true);
          }}
        >
          <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
          <Text style={styles.addButtonText}>Add City</Text>
        </TouchableOpacity>
      </View>

      {/* Cities list */}
      <FlatList
        data={addedCities}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <View style={styles.cityCard}>
            <View style={styles.cityInfo}>
              <Text style={styles.cityName}>{item.name}</Text>
              <Text style={styles.cityCountry}>{item.country}</Text>
              <Text style={styles.timeDiffText}>{getTimeDifference(item.timezone)}</Text>
            </View>
            <View style={styles.cityTimeWrapper}>
              <Text style={styles.cityTimeText}>{getCityTime(item.timezone)}</Text>
              <TouchableOpacity
                onPress={() => removeCity(item.id)}
                style={styles.deleteButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="trash-outline" size={18} color={colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyText}>No world clocks added.</Text>
            <Text style={styles.emptySubText}>Tap "Add City" to track global times.</Text>
          </View>
        }
      />

      {/* Search City Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={cityModalVisible}
        onRequestClose={() => setCityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose City</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setCityModalVisible(false);
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search City or Country"
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            {/* Search List */}
            <FlatList
              data={filteredCities}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.searchList}
              renderItem={({ item }) => {
                const isAdded = addedCities.some(c => c.timezone === item.timezone);
                return (
                  <TouchableOpacity
                    style={[styles.searchItem, isAdded && styles.searchItemDisabled]}
                    disabled={isAdded}
                    onPress={() => {
                      addCity(item);
                      setCityModalVisible(false);
                    }}
                  >
                    <View>
                      <Text style={styles.searchItemName}>{item.name}</Text>
                      <Text style={styles.searchItemCountry}>{item.country}</Text>
                    </View>
                    {isAdded ? (
                      <Text style={styles.addedLabel}>Added</Text>
                    ) : (
                      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyView}>
                  <Text style={styles.emptyText}>No cities match your search.</Text>
                </View>
              }
            />
          </SafeAreaView>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={settingsModalVisible}
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.settingsModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setSettingsModalVisible(false);
                }}
              >
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.settingsForm}>
              {/* Appearance Selection */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Appearance</Text>
                <View style={styles.appearanceToggleRow}>
                  {(['light', 'dark', 'system'] as const).map(option => {
                    const isSelected = themePreference === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.appearanceBtn,
                          isSelected && styles.appearanceBtnSelected,
                        ]}
                        onPress={() => setThemePreference(option)}
                      >
                        <Text
                          style={[
                            styles.appearanceBtnText,
                            isSelected && styles.appearanceBtnTextSelected,
                          ]}
                        >
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Time Format Selector */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Time Format</Text>
                <View style={styles.appearanceToggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.appearanceBtn,
                      !is24Hour && styles.appearanceBtnSelected,
                    ]}
                    onPress={() => {
                      triggerHaptic();
                      setIs24Hour(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.appearanceBtnText,
                        !is24Hour && styles.appearanceBtnTextSelected,
                      ]}
                    >
                      12-Hour
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.appearanceBtn,
                      is24Hour && styles.appearanceBtnSelected,
                    ]}
                    onPress={() => {
                      triggerHaptic();
                      setIs24Hour(true);
                    }}
                  >
                    <Text
                      style={[
                        styles.appearanceBtnText,
                        is24Hour && styles.appearanceBtnTextSelected,
                      ]}
                    >
                      24-Hour
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    headerTitle: {
      fontSize: theme.typography.sizes.xl,
      fontWeight: 'bold',
      color: colors.text,
    },
    settingsButton: {
      padding: theme.spacing.xs,
    },
    mainClockContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xl,
      marginHorizontal: theme.spacing.lg,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: theme.spacing.lg,
    },
    timeWrapper: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    timeText: {
      fontSize: theme.typography.sizes.giant - 8,
      fontWeight: '200',
      color: colors.text,
      letterSpacing: 1,
    },
    ampmText: {
      fontSize: theme.typography.sizes.lg,
      fontWeight: '600',
      color: colors.primary,
      marginLeft: theme.spacing.sm,
    },
    dateText: {
      fontSize: theme.typography.sizes.md,
      color: colors.textSecondary,
      marginTop: theme.spacing.sm,
      letterSpacing: 0.5,
    },
    subHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    subHeaderTitle: {
      fontSize: theme.typography.sizes.lg,
      fontWeight: '700',
      color: colors.text,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    addButtonText: {
      color: colors.primary,
      fontWeight: '600',
      fontSize: theme.typography.sizes.sm,
      marginLeft: theme.spacing.xs,
    },
    listContainer: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.xl,
    },
    cityCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cityInfo: {
      flex: 1,
    },
    cityName: {
      fontSize: theme.typography.sizes.lg - 2,
      fontWeight: '600',
      color: colors.text,
    },
    cityCountry: {
      fontSize: theme.typography.sizes.xs,
      color: colors.textSecondary,
      marginTop: 2,
    },
    timeDiffText: {
      fontSize: theme.typography.sizes.xs,
      color: colors.primary,
      marginTop: 4,
      fontWeight: '500',
    },
    cityTimeWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    cityTimeText: {
      fontSize: theme.typography.sizes.xl - 4,
      fontWeight: '300',
      color: colors.text,
      marginRight: theme.spacing.md,
    },
    deleteButton: {
      padding: theme.spacing.xs,
    },
    emptyView: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xxl,
    },
    emptyText: {
      fontSize: theme.typography.sizes.md,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    emptySubText: {
      fontSize: theme.typography.sizes.sm,
      color: colors.textMuted,
      marginTop: theme.spacing.xs,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      flex: 1,
      backgroundColor: colors.background,
    },
    settingsModalContent: {
      height: 380,
      backgroundColor: colors.background,
      borderTopLeftRadius: theme.borderRadius.lg,
      borderTopRightRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: theme.typography.sizes.lg,
      fontWeight: 'bold',
      color: colors.text,
    },
    cancelText: {
      color: colors.error,
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
    },
    doneText: {
      color: colors.primary,
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      marginHorizontal: theme.spacing.lg,
      marginVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm - 2,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchIcon: {
      marginRight: theme.spacing.sm,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: theme.typography.sizes.md,
      padding: 0,
    },
    searchList: {
      paddingHorizontal: theme.spacing.lg,
    },
    searchItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    searchItemDisabled: {
      opacity: 0.5,
    },
    searchItemName: {
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
      color: colors.text,
    },
    searchItemCountry: {
      fontSize: theme.typography.sizes.xs,
      color: colors.textSecondary,
      marginTop: 2,
    },
    addedLabel: {
      color: colors.textSecondary,
      fontSize: theme.typography.sizes.xs,
      fontWeight: '600',
    },
    settingsForm: {
      padding: theme.spacing.lg,
    },
    settingsSection: {
      marginBottom: theme.spacing.lg,
    },
    settingsSectionTitle: {
      fontSize: theme.typography.sizes.xs,
      color: colors.textSecondary,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: theme.spacing.sm,
    },
    appearanceToggleRow: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    appearanceBtn: {
      flex: 1,
      paddingVertical: theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.borderRadius.sm,
    },
    appearanceBtnSelected: {
      backgroundColor: colors.primary,
    },
    appearanceBtnText: {
      fontSize: theme.typography.sizes.sm,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    appearanceBtnTextSelected: {
      color: colors.background,
      fontWeight: '700',
    },
    settingsCardRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md - 2,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    settingsCardLabel: {
      fontSize: theme.typography.sizes.md,
      color: colors.text,
      fontWeight: '500',
    },
    toggleFormatBtn: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.borderRadius.sm,
      backgroundColor: colors.surfaceSecondary,
    },
    toggleFormatBtnActive: {
      backgroundColor: colors.primary + '20',
    },
    toggleFormatBtnText: {
      color: colors.textSecondary,
      fontSize: theme.typography.sizes.xs,
      fontWeight: '600',
    },
    toggleFormatBtnTextActive: {
      color: colors.primary,
    },
  });
