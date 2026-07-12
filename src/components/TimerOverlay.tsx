import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useClock } from '../context/ClockContext';
import { theme } from '../theme';
import { Ionicons } from '@expo/vector-icons';

export const TimerOverlay: React.FC = () => {
  const { timerFinished, dismissTimerFinished, colors } = useClock();

  // Dynamic stylesheet
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!timerFinished) return null;

  return (
    <Modal animationType="fade" transparent={true} visible={true}>
      <View style={styles.overlayContainer}>
        <View style={styles.dialogBox}>
          <View style={styles.iconWrapper}>
            <Ionicons name="timer" size={44} color={colors.primary} />
          </View>
          <Text style={styles.title}>Time's Up</Text>
          <Text style={styles.message}>Your countdown timer has completed.</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={dismissTimerFinished}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>OK</Text>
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
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
    },
    dialogBox: {
      width: '90%',
      maxWidth: 320,
      backgroundColor: colors.surface,
      borderRadius: theme.borderRadius.xl,
      padding: theme.spacing.lg,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 10,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
    },
    iconWrapper: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary + '10',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: colors.primary + '30',
    },
    title: {
      fontSize: theme.typography.sizes.xl - 4,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: theme.spacing.sm,
      letterSpacing: 0.5,
    },
    message: {
      fontSize: theme.typography.sizes.md - 1,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: theme.spacing.lg,
    },
    button: {
      width: '100%',
      paddingVertical: theme.spacing.md - 2,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonText: {
      fontSize: theme.typography.sizes.md,
      fontWeight: 'bold',
      color: colors.background,
      letterSpacing: 0.5,
    },
  });
