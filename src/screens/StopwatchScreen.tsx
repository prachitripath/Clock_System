import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { useClock } from '../context/ClockContext';
import { theme } from '../theme';

export const StopwatchScreen: React.FC = () => {
  const {
    stopwatchTime,
    stopwatchIsRunning,
    stopwatchLaps,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    recordLap,
    colors,
  } = useClock();

  // Dynamically generate styles based on active colors
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Helper to format milliseconds to MM:SS.cc (centiseconds, 2 digits)
  const formatTimeParts = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);

    return {
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
      centiseconds: String(centiseconds).padStart(2, '0'),
    };
  };

  const formattedMainTime = useMemo(() => {
    const parts = formatTimeParts(stopwatchTime);
    return `${parts.minutes}:${parts.seconds}.${parts.centiseconds}`;
  }, [stopwatchTime]);

  // Compute individual lap durations
  const lapDetails = useMemo(() => {
    if (stopwatchLaps.length === 0) return [];

    const chronoSplits = [...stopwatchLaps].reverse();
    
    const details = chronoSplits.map((splitTime, index) => {
      const prevSplit = index === 0 ? 0 : chronoSplits[index - 1];
      const duration = splitTime - prevSplit;
      return {
        lapIndex: index + 1,
        splitTime,
        duration,
      };
    });

    return details.reverse();
  }, [stopwatchLaps]);

  // Find min/max duration to highlight fastest and slowest
  const { fastestLapIndex, slowestLapIndex } = useMemo(() => {
    if (lapDetails.length < 2) {
      return { fastestLapIndex: -1, slowestLapIndex: -1 };
    }

    let minDuration = Infinity;
    let maxDuration = -Infinity;
    let minIdx = -1;
    let maxIdx = -1;

    lapDetails.forEach(lap => {
      if (lap.duration < minDuration) {
        minDuration = lap.duration;
        minIdx = lap.lapIndex;
      }
      if (lap.duration > maxDuration) {
        maxDuration = lap.duration;
        maxIdx = lap.lapIndex;
      }
    });

    if (minDuration === maxDuration) {
      return { fastestLapIndex: -1, slowestLapIndex: -1 };
    }

    return { fastestLapIndex: minIdx, slowestLapIndex: maxIdx };
  }, [lapDetails]);

  // Format helper for rendering a duration in list
  const formatDurationStr = (ms: number) => {
    const parts = formatTimeParts(ms);
    return `${parts.minutes}:${parts.seconds}.${parts.centiseconds}`;
  };

  const mainTimeParts = formatTimeParts(stopwatchTime);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Stopwatch</Text>
      </View>

      {/* Stopwatch Readout */}
      <View style={styles.readoutContainer}>
        <View style={styles.digitsRow}>
          <Text style={styles.digitsText}>
            {mainTimeParts.minutes}:{mainTimeParts.seconds}
          </Text>
          <Text style={styles.millisecondsText}>
            .{mainTimeParts.centiseconds}
          </Text>
        </View>
      </View>

      {/* Control Buttons */}
      <View style={styles.controlsRow}>
        {/* Lap / Reset Button */}
        {stopwatchIsRunning ? (
          <TouchableOpacity style={styles.controlButton} onPress={recordLap}>
            <Text style={styles.controlButtonText}>Lap</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.controlButton, stopwatchTime === 0 && styles.controlButtonDisabled]}
            disabled={stopwatchTime === 0}
            onPress={resetStopwatch}
          >
            <Text style={[styles.controlButtonText, stopwatchTime === 0 && styles.disabledText]}>
              Reset
            </Text>
          </TouchableOpacity>
        )}

        {/* Start / Pause Button */}
        {stopwatchIsRunning ? (
          <TouchableOpacity
            style={[styles.controlButton, styles.pauseButton]}
            onPress={pauseStopwatch}
          >
            <Text style={[styles.controlButtonText, styles.pauseButtonText]}>Pause</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.controlButton, styles.startButton]}
            onPress={startStopwatch}
          >
            <Text style={[styles.controlButtonText, styles.startButtonText]}>Start</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Laps List Header */}
      {lapDetails.length > 0 && (
        <View style={styles.lapsHeader}>
          <Text style={styles.lapsHeaderCol}>Lap</Text>
          <Text style={styles.lapsHeaderCol}>Lap Time</Text>
          <Text style={[styles.lapsHeaderCol, styles.textAlignRight]}>Overall Time</Text>
        </View>
      )}

      {/* Laps list */}
      <FlatList
        data={lapDetails}
        keyExtractor={item => item.lapIndex.toString()}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => {
          const isFastest = item.lapIndex === fastestLapIndex;
          const isSlowest = item.lapIndex === slowestLapIndex;

          let lapColor = colors.text;
          if (isFastest) lapColor = colors.success;
          if (isSlowest) lapColor = colors.error;

          return (
            <View style={styles.lapRow}>
              <Text style={[styles.lapText, { color: lapColor }]}>
                Lap {item.lapIndex}
                {isFastest && ' (Fastest)'}
                {isSlowest && ' (Slowest)'}
              </Text>
              <Text style={[styles.lapText, styles.lapTimeText, { color: lapColor }]}>
                {formatDurationStr(item.duration)}
              </Text>
              <Text style={[styles.lapText, styles.splitTimeText, styles.textAlignRight, { color: lapColor }]}>
                {formatDurationStr(item.splitTime)}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyText}>No Laps Recorded</Text>
          </View>
        }
      />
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
    readoutContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xxl + 10,
    },
    digitsRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    digitsText: {
      fontSize: theme.typography.sizes.giant + 10,
      fontWeight: '100',
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    millisecondsText: {
      fontSize: theme.typography.sizes.xxl,
      fontWeight: '200',
      color: colors.primary,
      fontVariant: ['tabular-nums'],
    },
    controlsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.xl,
      marginBottom: theme.spacing.xl,
    },
    controlButton: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    controlButtonDisabled: {
      opacity: 0.3,
    },
    controlButtonText: {
      fontSize: theme.typography.sizes.md - 1,
      fontWeight: '600',
      color: colors.text,
    },
    disabledText: {
      color: colors.textSecondary,
    },
    startButton: {
      backgroundColor: colors.success + '1A',
      borderColor: colors.success + '40',
    },
    startButtonText: {
      color: colors.success,
    },
    pauseButton: {
      backgroundColor: colors.warning + '1A',
      borderColor: colors.warning + '40',
    },
    pauseButtonText: {
      color: colors.warning,
    },
    lapsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg + 10,
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: theme.spacing.xs,
    },
    lapsHeaderCol: {
      flex: 1,
      fontSize: theme.typography.sizes.xs,
      color: colors.textSecondary,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    textAlignRight: {
      textAlign: 'right',
    },
    listContainer: {
      paddingHorizontal: theme.spacing.lg + 10,
      paddingBottom: theme.spacing.xl,
    },
    lapRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md - 2,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    lapText: {
      flex: 1,
      fontSize: theme.typography.sizes.md - 1,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    lapTimeText: {
      fontWeight: '400',
    },
    splitTimeText: {
      fontWeight: '300',
    },
    emptyView: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xxl,
    },
    emptyText: {
      fontSize: theme.typography.sizes.sm,
      color: colors.textMuted,
      fontWeight: '500',
    },
  });
