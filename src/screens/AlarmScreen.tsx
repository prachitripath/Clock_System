import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  ScrollView,
  SafeAreaView,
  Switch,
} from 'react-native';
import { useClock, Alarm, ALARM_SOUNDS } from '../context/ClockContext';
import { theme } from '../theme';
import { Ionicons } from '@expo/vector-icons';

const DAYS_OF_WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const AlarmScreen: React.FC = () => {
  const {
    alarms,
    addAlarm,
    updateAlarm,
    deleteAlarm,
    toggleAlarm,
    colors,
    triggerHaptic,
  } = useClock();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);

  // Form State
  const [selectedHour, setSelectedHour] = useState(7);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');
  const [alarmLabel, setAlarmLabel] = useState('');
  const [repeatDays, setRepeatDays] = useState<number[]>([]); // 0-6
  const [snoozeDuration, setSnoozeDuration] = useState(9); // Default 9 mins
  const [selectedSound, setSelectedSound] = useState('radar');

  // Dynamically generate styles based on active colors
  const styles = useMemo(() => createStyles(colors), [colors]);

  const openAddModal = () => {
    triggerHaptic();
    setEditingAlarm(null);
    setSelectedHour(7);
    setSelectedMinute(0);
    setSelectedPeriod('AM');
    setAlarmLabel('');
    setRepeatDays([]);
    setSnoozeDuration(9);
    setSelectedSound('radar');
    setModalVisible(true);
  };

  const openEditModal = (alarm: Alarm) => {
    triggerHaptic();
    setEditingAlarm(alarm);
    
    // Parse 24h into 12h
    let hr = alarm.hour;
    const period = hr >= 12 ? 'PM' : 'AM';
    hr = hr % 12;
    hr = hr ? hr : 12; // 0 is 12

    setSelectedHour(hr);
    setSelectedMinute(alarm.minute);
    setSelectedPeriod(period);
    setAlarmLabel(alarm.label);
    setRepeatDays(alarm.repeat);
    setSnoozeDuration(alarm.snoozeDuration);
    setSelectedSound(alarm.sound);
    setModalVisible(true);
  };

  const saveAlarmForm = () => {
    triggerHaptic();
    // Convert 12h back to 24h
    let hr24 = selectedHour;
    if (selectedPeriod === 'PM' && hr24 < 12) hr24 += 12;
    if (selectedPeriod === 'AM' && hr24 === 12) hr24 = 0;

    const alarmData = {
      hour: hr24,
      minute: selectedMinute,
      label: alarmLabel.trim() || 'Alarm',
      enabled: true,
      repeat: repeatDays,
      snoozeDuration,
      sound: selectedSound,
    };

    if (editingAlarm) {
      updateAlarm(editingAlarm.id, alarmData);
    } else {
      addAlarm(alarmData);
    }

    setModalVisible(false);
  };

  const toggleDaySelection = (dayIndex: number) => {
    triggerHaptic();
    if (repeatDays.includes(dayIndex)) {
      setRepeatDays(prev => prev.filter(d => d !== dayIndex));
    } else {
      setRepeatDays(prev => [...prev, dayIndex].sort());
    }
  };

  const formatAlarmTime = (hour: number, minute: number) => {
    let hr = hour;
    const period = hr >= 12 ? 'PM' : 'AM';
    hr = hr % 12;
    hr = hr ? hr : 12;
    const minStr = String(minute).padStart(2, '0');
    return {
      timeStr: `${String(hr).padStart(2, '0')}:${minStr}`,
      period,
    };
  };

  const getRepeatDaysText = (repeat: number[]) => {
    if (repeat.length === 0) return 'Once';
    if (repeat.length === 7) return 'Every day';
    if (repeat.length === 5 && !repeat.includes(0) && !repeat.includes(6)) return 'Weekdays';
    if (repeat.length === 2 && repeat.includes(0) && repeat.includes(6)) return 'Weekends';

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return repeat.map(d => dayNames[d]).join(', ');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Alarms</Text>
      </View>

      {/* Alarm list */}
      <FlatList
        data={alarms}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => {
          const { timeStr, period } = formatAlarmTime(item.hour, item.minute);
          return (
            <View style={[styles.alarmCard, !item.enabled && styles.alarmCardDisabled]}>
              <TouchableOpacity
                style={styles.alarmTouchArea}
                onPress={() => openEditModal(item)}
              >
                <View style={styles.alarmTimeRow}>
                  <Text style={styles.alarmTimeText}>{timeStr}</Text>
                  <Text style={styles.alarmPeriodText}>{period}</Text>
                </View>
                <View style={styles.alarmMetaRow}>
                  <Text style={styles.alarmLabelText}>{item.label}</Text>
                  <Text style={styles.alarmRepeatText}>
                    {getRepeatDaysText(item.repeat)}
                  </Text>
                </View>
              </TouchableOpacity>
              
              <View style={styles.alarmControls}>
                <Switch
                  value={item.enabled}
                  onValueChange={() => toggleAlarm(item.id)}
                  trackColor={{ false: colors.border, true: colors.primary + '66' }}
                  thumbColor={item.enabled ? colors.primary : colors.textSecondary}
                />
                <TouchableOpacity
                  onPress={() => deleteAlarm(item.id)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Ionicons name="alarm-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No Alarms Created</Text>
            <Text style={styles.emptySubText}>Tap the + button to create a new alarm.</Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Ionicons name="add" size={28} color={colors.background} />
      </TouchableOpacity>

      {/* Add / Edit Alarm Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {editingAlarm ? 'Edit Alarm' : 'Add Alarm'}
              </Text>
              <TouchableOpacity onPress={saveAlarmForm}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} contentContainerStyle={styles.formContent}>
              {/* Custom Time Selector */}
              <View style={styles.timeSelectorContainer}>
                {/* Hours Slider Mock */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Hour</Text>
                  <View style={styles.pickerControls}>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic();
                        setSelectedHour(prev => (prev === 1 ? 12 : prev - 1));
                      }}
                      style={styles.pickerBtn}
                    >
                      <Ionicons name="chevron-up" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.pickerValue}>{String(selectedHour).padStart(2, '0')}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic();
                        setSelectedHour(prev => (prev === 12 ? 1 : prev + 1));
                      }}
                      style={styles.pickerBtn}
                    >
                      <Ionicons name="chevron-down" size={24} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Separator */}
                <Text style={styles.pickerColon}>:</Text>

                {/* Minutes Slider Mock */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Minute</Text>
                  <View style={styles.pickerControls}>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic();
                        setSelectedMinute(prev => (prev === 0 ? 59 : prev - 1));
                      }}
                      style={styles.pickerBtn}
                    >
                      <Ionicons name="chevron-up" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.pickerValue}>{String(selectedMinute).padStart(2, '0')}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic();
                        setSelectedMinute(prev => (prev === 59 ? 0 : prev + 1));
                      }}
                      style={styles.pickerBtn}
                    >
                      <Ionicons name="chevron-down" size={24} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* AM/PM Slider Mock */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Period</Text>
                  <View style={styles.pickerControls}>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic();
                        setSelectedPeriod(prev => (prev === 'AM' ? 'PM' : 'AM'));
                      }}
                      style={styles.pickerBtn}
                    >
                      <Ionicons name="chevron-up" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.pickerValue}>{selectedPeriod}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic();
                        setSelectedPeriod(prev => (prev === 'AM' ? 'PM' : 'AM'));
                      }}
                      style={styles.pickerBtn}
                    >
                      <Ionicons name="chevron-down" size={24} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Input Label */}
              <View style={styles.formRow}>
                <Text style={styles.rowLabel}>Label</Text>
                <TextInput
                  style={styles.rowInput}
                  placeholder="Alarm"
                  placeholderTextColor={colors.textMuted}
                  value={alarmLabel}
                  onChangeText={setAlarmLabel}
                  autoCorrect={false}
                />
              </View>

              {/* Repeat Options */}
              <View style={styles.repeatContainer}>
                <Text style={styles.rowLabel}>Repeat</Text>
                <View style={styles.daysRow}>
                  {DAYS_OF_WEEK.map((day, index) => {
                    const isSelected = repeatDays.includes(index);
                    return (
                      <TouchableOpacity
                        key={index}
                        onPress={() => toggleDaySelection(index)}
                        style={[
                          styles.dayButton,
                          isSelected && styles.dayButtonSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayButtonText,
                            isSelected && styles.dayButtonTextSelected,
                          ]}
                        >
                          {day}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Snooze Config */}
              <View style={styles.formRow}>
                <Text style={styles.rowLabel}>Snooze</Text>
                <View style={styles.snoozeOptions}>
                  {[5, 10, 15].map(min => (
                    <TouchableOpacity
                      key={min}
                      onPress={() => {
                        triggerHaptic();
                        setSnoozeDuration(min);
                      }}
                      style={[
                        styles.snoozeBtn,
                        snoozeDuration === min && styles.snoozeBtnSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.snoozeBtnText,
                          snoozeDuration === min && styles.snoozeBtnTextSelected,
                        ]}
                      >
                        {min} min
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Sound Config */}
              <View style={styles.soundSelectorSection}>
                <Text style={styles.soundHeaderLabel}>Alarm Sound</Text>
                {ALARM_SOUNDS.map(sound => {
                  const isSelected = selectedSound === sound.id;
                  return (
                    <TouchableOpacity
                      key={sound.id}
                      onPress={() => {
                        triggerHaptic();
                        setSelectedSound(sound.id);
                      }}
                      style={[
                        styles.soundOptionCard,
                        isSelected && styles.soundOptionCardSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.soundOptionText,
                          isSelected && styles.soundOptionTextSelected,
                        ]}
                      >
                        {sound.name}
                      </Text>
                      {isSelected && (
                        <Ionicons name="checkmark" size={18} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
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
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      fontSize: theme.typography.sizes.xl,
      fontWeight: 'bold',
      color: colors.text,
    },
    listContainer: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xxl + 40,
    },
    alarmCard: {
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
    alarmCardDisabled: {
      opacity: 0.5,
    },
    alarmTouchArea: {
      flex: 1,
    },
    alarmTimeRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    alarmTimeText: {
      fontSize: theme.typography.sizes.xl + 4,
      fontWeight: '300',
      color: colors.text,
      letterSpacing: 0.5,
    },
    alarmPeriodText: {
      fontSize: theme.typography.sizes.sm,
      fontWeight: '600',
      color: colors.primary,
      marginLeft: theme.spacing.xs,
    },
    alarmMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.xs,
    },
    alarmLabelText: {
      fontSize: theme.typography.sizes.sm,
      color: colors.text,
      marginRight: theme.spacing.sm,
    },
    alarmRepeatText: {
      fontSize: theme.typography.sizes.xs,
      color: colors.textSecondary,
    },
    alarmControls: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: theme.spacing.md,
    },
    deleteButton: {
      marginLeft: theme.spacing.md,
      padding: theme.spacing.xs,
    },
    emptyView: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xxl + 40,
    },
    emptyText: {
      fontSize: theme.typography.sizes.md,
      color: colors.textSecondary,
      fontWeight: '600',
      marginTop: theme.spacing.md,
    },
    emptySubText: {
      fontSize: theme.typography.sizes.sm,
      color: colors.textMuted,
      marginTop: theme.spacing.xs,
    },
    fab: {
      position: 'absolute',
      bottom: theme.spacing.lg,
      right: theme.spacing.lg,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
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
      fontSize: theme.typography.sizes.md + 2,
      fontWeight: 'bold',
      color: colors.text,
    },
    modalCancelText: {
      color: colors.error,
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
    },
    modalSaveText: {
      color: colors.primary,
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
    },
    modalForm: {
      flex: 1,
    },
    formContent: {
      padding: theme.spacing.lg,
    },
    timeSelectorContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.lg,
      paddingVertical: theme.spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: theme.spacing.lg,
    },
    pickerColumn: {
      alignItems: 'center',
      width: 70,
    },
    pickerLabel: {
      fontSize: theme.typography.sizes.xs - 2,
      color: colors.textSecondary,
      textTransform: 'uppercase',
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: theme.spacing.xs,
    },
    pickerControls: {
      alignItems: 'center',
    },
    pickerBtn: {
      padding: theme.spacing.xs,
    },
    pickerValue: {
      fontSize: theme.typography.sizes.xl + 4,
      color: colors.text,
      fontWeight: '300',
      marginVertical: theme.spacing.xs,
    },
    pickerColon: {
      fontSize: theme.typography.sizes.xl + 4,
      color: colors.textSecondary,
      fontWeight: '300',
      marginHorizontal: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
    },
    formRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: theme.spacing.md,
    },
    rowLabel: {
      fontSize: theme.typography.sizes.md,
      color: colors.text,
      fontWeight: '600',
    },
    rowInput: {
      flex: 1,
      color: colors.text,
      fontSize: theme.typography.sizes.md,
      textAlign: 'right',
      padding: 0,
      marginLeft: theme.spacing.md,
    },
    repeatContainer: {
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: theme.spacing.md,
    },
    daysRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: theme.spacing.md,
    },
    dayButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
    },
    dayButtonSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    dayButtonText: {
      color: colors.textSecondary,
      fontSize: theme.typography.sizes.sm,
      fontWeight: '600',
    },
    dayButtonTextSelected: {
      color: colors.background,
    },
    snoozeOptions: {
      flexDirection: 'row',
    },
    snoozeBtn: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.borderRadius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      marginLeft: theme.spacing.xs,
      backgroundColor: colors.background,
    },
    snoozeBtnSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    snoozeBtnText: {
      color: colors.textSecondary,
      fontSize: theme.typography.sizes.xs,
      fontWeight: '600',
    },
    snoozeBtnTextSelected: {
      color: colors.background,
    },
    soundSelectorSection: {
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: theme.spacing.xl,
    },
    soundHeaderLabel: {
      fontSize: theme.typography.sizes.md,
      color: colors.text,
      fontWeight: '600',
      marginBottom: theme.spacing.sm,
    },
    soundOptionCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    soundOptionCardSelected: {
      borderBottomColor: colors.primary + '40',
    },
    soundOptionText: {
      color: colors.textSecondary,
      fontSize: theme.typography.sizes.md - 2,
    },
    soundOptionTextSelected: {
      color: colors.primary,
      fontWeight: '600',
    },
  });
