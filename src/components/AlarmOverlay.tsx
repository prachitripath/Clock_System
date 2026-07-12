import React, { useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  Easing,
} from 'react-native';
import { useClock } from '../context/ClockContext';
import { theme } from '../theme';
import { Ionicons } from '@expo/vector-icons';

export const AlarmOverlay: React.FC = () => {
  const { activeAlarm, snoozeAlarm, dismissAlarm, colors } = useClock();

  // Dynamic stylesheet
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (activeAlarm) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 1000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: -1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [activeAlarm]);

  if (!activeAlarm) return null;

  let hr = activeAlarm.hour;
  const period = hr >= 12 ? 'PM' : 'AM';
  hr = hr % 12;
  hr = hr ? hr : 12;
  const minStr = String(activeAlarm.minute).padStart(2, '0');
  const alarmTimeStr = `${String(hr).padStart(2, '0')}:${minStr} ${period}`;

  const shakeInterpolate = shakeAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-10, 10],
  });

  return (
    <Modal animationType="fade" transparent={true} visible={true}>
      <View style={styles.overlayContainer}>
        {/* Animated ringing waves */}
        <View style={styles.animationContainer}>
          <Animated.View
            style={[
              styles.pulseCircle,
              {
                transform: [{ scale: pulseAnim }],
                opacity: pulseAnim.interpolate({
                  inputRange: [1, 1.2],
                  outputRange: [0.6, 0.1],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.iconWrapper,
              {
                transform: [{ translateX: shakeInterpolate }],
              },
            ]}
          >
            <Ionicons name="alarm" size={80} color={colors.error} />
          </Animated.View>
        </View>

        {/* Alarm Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.alarmTime}>{alarmTimeStr}</Text>
          <Text style={styles.alarmLabel}>{activeAlarm.label || 'Alarm'}</Text>
          <Text style={styles.wakeUpText}>Wake up!</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          {/* Snooze Button */}
          <TouchableOpacity
            style={styles.snoozeButton}
            onPress={snoozeAlarm}
            activeOpacity={0.8}
          >
            <Text style={styles.snoozeButtonText}>
              Snooze ({activeAlarm.snoozeDuration}m)
            </Text>
          </TouchableOpacity>

          {/* Dismiss Button */}
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={dismissAlarm}
            activeOpacity={0.8}
          >
            <Text style={styles.dismissButtonText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (colors: any) =>
  StyleSheet.create({
    overlayContainer: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingVertical: theme.spacing.xxl,
    },
    animationContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      height: 200,
      width: 200,
    },
    pulseCircle: {
      position: 'absolute',
      width: 220,
      height: 220,
      borderRadius: 110,
      borderWidth: 2,
      borderColor: colors.error,
      backgroundColor: colors.error + '10',
    },
    iconWrapper: {
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.error + '40',
      elevation: 4,
      shadowColor: colors.error,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 15,
    },
    detailsContainer: {
      alignItems: 'center',
    },
    alarmTime: {
      fontSize: theme.typography.sizes.giant - 10,
      fontWeight: '200',
      color: colors.text,
      letterSpacing: 1,
    },
    alarmLabel: {
      fontSize: theme.typography.sizes.xl - 4,
      fontWeight: '600',
      color: colors.primary,
      marginTop: theme.spacing.sm,
      letterSpacing: 0.5,
    },
    wakeUpText: {
      fontSize: theme.typography.sizes.md,
      color: colors.textSecondary,
      marginTop: theme.spacing.xs,
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    actionsContainer: {
      width: '100%',
      paddingHorizontal: theme.spacing.xl,
      gap: theme.spacing.md,
    },
    snoozeButton: {
      width: '100%',
      paddingVertical: theme.spacing.md + 2,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    snoozeButtonText: {
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
      color: colors.text,
      letterSpacing: 0.5,
    },
    dismissButton: {
      width: '100%',
      paddingVertical: theme.spacing.md + 2,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: colors.error,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 4,
      shadowColor: colors.error,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
    },
    dismissButtonText: {
      fontSize: theme.typography.sizes.md,
      fontWeight: 'bold',
      color: '#FFFFFF',
      letterSpacing: 1,
    },
  });
