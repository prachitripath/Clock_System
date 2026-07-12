import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useClock } from '../context/ClockContext';
import { theme } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = width * 0.65;
const STROKE_WIDTH = 8;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const TimerScreen: React.FC = () => {
  const {
    timerDuration,
    timerTimeLeft,
    timerIsRunning,
    timerIsPaused,
    setTimer,
    startTimer,
    pauseTimer,
    cancelTimer,
    colors,
    triggerHaptic,
  } = useClock();

  // Picker values
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);

  // Dynamically generate styles based on active colors
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleStart = () => {
    triggerHaptic();
    if (hours === 0 && minutes === 0 && seconds === 0) return;
    setTimer(hours, minutes, seconds);
    setTimeout(() => {
      startTimer();
    }, 50);
  };

  const formatTimeRemaining = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    const hrsStr = hrs > 0 ? `${String(hrs).padStart(2, '0')}:` : '';
    const minsStr = `${String(mins).padStart(2, '0')}:`;
    const secsStr = String(secs).padStart(2, '0');

    return `${hrsStr}${minsStr}${secsStr}`;
  };

  const strokeDashoffset = timerDuration > 0
    ? CIRCUMFERENCE * (1 - timerTimeLeft / timerDuration)
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Timer</Text>
      </View>

      <View style={styles.contentContainer}>
        {/* State 1: Picker (Timer not active) */}
        {!timerIsRunning && !timerIsPaused && timerTimeLeft === 0 ? (
          <View style={styles.pickerContainer}>
            {/* Hours */}
            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>Hours</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setHours(prev => (prev === 23 ? 0 : prev + 1));
                }}
                style={styles.pickerBtn}
              >
                <Ionicons name="chevron-up" size={28} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.pickerValue}>{String(hours).padStart(2, '0')}</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setHours(prev => (prev === 0 ? 23 : prev - 1));
                }}
                style={styles.pickerBtn}
              >
                <Ionicons name="chevron-down" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Minutes */}
            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>Min</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setMinutes(prev => (prev === 59 ? 0 : prev + 1));
                }}
                style={styles.pickerBtn}
              >
                <Ionicons name="chevron-up" size={28} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.pickerValue}>{String(minutes).padStart(2, '0')}</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setMinutes(prev => (prev === 0 ? 59 : prev - 1));
                }}
                style={styles.pickerBtn}
              >
                <Ionicons name="chevron-down" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Seconds */}
            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>Sec</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setSeconds(prev => (prev === 59 ? 0 : prev + 1));
                }}
                style={styles.pickerBtn}
              >
                <Ionicons name="chevron-up" size={28} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.pickerValue}>{String(seconds).padStart(2, '0')}</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setSeconds(prev => (prev === 0 ? 59 : prev - 1));
                }}
                style={styles.pickerBtn}
              >
                <Ionicons name="chevron-down" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* State 2: Countdown Ring (Active/Paused) */
          <View style={styles.countdownContainer}>
            <View style={styles.ringWrapper}>
              <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
                {/* Background Ring */}
                <Circle
                  cx={CIRCLE_SIZE / 2}
                  cy={CIRCLE_SIZE / 2}
                  r={RADIUS}
                  stroke={colors.surface}
                  strokeWidth={STROKE_WIDTH}
                  fill="transparent"
                />
                {/* Progress Ring */}
                <Circle
                  cx={CIRCLE_SIZE / 2}
                  cy={CIRCLE_SIZE / 2}
                  r={RADIUS}
                  stroke={colors.primary}
                  strokeWidth={STROKE_WIDTH}
                  fill="transparent"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${CIRCLE_SIZE / 2} ${CIRCLE_SIZE / 2})`}
                />
              </Svg>
              {/* Digit Readout Overlay */}
              <View style={styles.digitsOverlay}>
                <Text style={styles.countdownText}>
                  {formatTimeRemaining(timerTimeLeft)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Buttons Control Row */}
        <View style={styles.controlsRow}>
          {/* Cancel Button */}
          {(timerIsRunning || timerIsPaused || timerTimeLeft > 0) && (
            <TouchableOpacity
              style={[styles.controlBtn, styles.cancelBtn]}
              onPress={cancelTimer}
            >
              <Text style={[styles.controlBtnText, styles.cancelBtnText]}>Cancel</Text>
            </TouchableOpacity>
          )}

          {/* Start / Pause / Resume Button */}
          {!timerIsRunning && !timerIsPaused && timerTimeLeft === 0 ? (
            <TouchableOpacity
              style={[styles.controlBtn, styles.startBtn]}
              onPress={handleStart}
            >
              <Text style={[styles.controlBtnText, styles.startBtnText]}>Start</Text>
            </TouchableOpacity>
          ) : timerIsRunning ? (
            <TouchableOpacity
              style={[styles.controlBtn, styles.pauseBtn]}
              onPress={pauseTimer}
            >
              <Text style={[styles.controlBtnText, styles.pauseBtnText]}>Pause</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.controlBtn, styles.startBtn]}
              onPress={startTimer}
            >
              <Text style={[styles.controlBtnText, styles.startBtnText]}>Resume</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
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
    contentContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.xxl,
    },
    pickerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.xl,
      paddingVertical: theme.spacing.xl,
      paddingHorizontal: theme.spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: theme.spacing.xl,
    },
    pickerCol: {
      alignItems: 'center',
      width: 80,
    },
    pickerLabel: {
      fontSize: theme.typography.sizes.xs - 2,
      color: colors.textSecondary,
      textTransform: 'uppercase',
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: theme.spacing.sm,
    },
    pickerValue: {
      fontSize: theme.typography.sizes.xxl - 4,
      color: colors.text,
      fontWeight: '300',
      marginVertical: theme.spacing.xs,
    },
    pickerBtn: {
      padding: theme.spacing.xs,
    },
    countdownContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: theme.spacing.xl,
    },
    ringWrapper: {
      position: 'relative',
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    digitsOverlay: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    countdownText: {
      fontSize: theme.typography.sizes.xxl + 8,
      fontWeight: '200',
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    controlsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.spacing.lg,
      width: '100%',
      paddingHorizontal: theme.spacing.xl,
      marginBottom: theme.spacing.md,
    },
    controlBtn: {
      flex: 1,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    controlBtnText: {
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
    },
    startBtn: {
      backgroundColor: colors.primary + '1A',
      borderColor: colors.primary + '40',
    },
    startBtnText: {
      color: colors.primary,
    },
    pauseBtn: {
      backgroundColor: colors.warning + '1A',
      borderColor: colors.warning + '40',
    },
    pauseBtnText: {
      color: colors.warning,
    },
    cancelBtn: {
      backgroundColor: colors.surfaceSecondary,
    },
    cancelBtnText: {
      color: colors.textSecondary,
    },
  });
