import React, { useState, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ClockProvider, useClock } from './src/context/ClockContext';
import { theme } from './src/theme';
import { WorldClockScreen } from './src/screens/WorldClockScreen';
import { AlarmScreen } from './src/screens/AlarmScreen';
import { StopwatchScreen } from './src/screens/StopwatchScreen';
import { TimerScreen } from './src/screens/TimerScreen';
import { AlarmOverlay } from './src/components/AlarmOverlay';
import { TimerOverlay } from './src/components/TimerOverlay';
import { Ionicons } from '@expo/vector-icons';

type Tab = 'clock' | 'alarm' | 'stopwatch' | 'timer';

const MainShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('clock');
  const { triggerHaptic, colors } = useClock();

  const handleTabChange = (tab: Tab) => {
    triggerHaptic();
    setActiveTab(tab);
  };

  const renderScreen = () => {
    switch (activeTab) {
      case 'clock':
        return <WorldClockScreen />;
      case 'alarm':
        return <AlarmScreen />;
      case 'stopwatch':
        return <StopwatchScreen />;
      case 'timer':
        return <TimerScreen />;
      default:
        return <WorldClockScreen />;
    }
  };

  const styles = useMemo(() => createStyles(colors), [colors]);
  const statusStyle = colors.text === '#FFFFFF' ? 'light' : 'dark';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style={statusStyle} />
      
      {/* Active Screen Area */}
      <View style={styles.screenContainer}>{renderScreen()}</View>

      {/* Custom Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {/* World Clock Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabChange('clock')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'clock' ? 'time' : 'time-outline'}
            size={24}
            color={activeTab === 'clock' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'clock' && styles.tabLabelActive,
            ]}
          >
            Clock
          </Text>
          {activeTab === 'clock' && <View style={styles.activeDot} />}
        </TouchableOpacity>

        {/* Alarms Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabChange('alarm')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'alarm' ? 'alarm' : 'alarm-outline'}
            size={24}
            color={activeTab === 'alarm' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'alarm' && styles.tabLabelActive,
            ]}
          >
            Alarms
          </Text>
          {activeTab === 'alarm' && <View style={styles.activeDot} />}
        </TouchableOpacity>

        {/* Stopwatch Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabChange('stopwatch')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'stopwatch' ? 'stopwatch' : 'stopwatch-outline'}
            size={24}
            color={activeTab === 'stopwatch' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'stopwatch' && styles.tabLabelActive,
            ]}
          >
            Stopwatch
          </Text>
          {activeTab === 'stopwatch' && <View style={styles.activeDot} />}
        </TouchableOpacity>

        {/* Timer Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabChange('timer')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'timer' ? 'hourglass' : 'hourglass-outline'}
            size={24}
            color={activeTab === 'timer' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'timer' && styles.tabLabelActive,
            ]}
          >
            Timer
          </Text>
          {activeTab === 'timer' && <View style={styles.activeDot} />}
        </TouchableOpacity>
      </View>

      {/* Global Modals/Overlays */}
      <AlarmOverlay />
      <TimerOverlay />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <ClockProvider>
      <MainShell />
    </ClockProvider>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    screenContainer: {
      flex: 1,
    },
    tabBar: {
      flexDirection: 'row',
      height: 64,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingBottom: 6,
      paddingTop: 8,
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    tabItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    tabLabel: {
      fontSize: theme.typography.sizes.xs - 2,
      color: colors.textSecondary,
      marginTop: 4,
      fontWeight: '500',
      letterSpacing: 0.5,
    },
    tabLabelActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    activeDot: {
      position: 'absolute',
      bottom: -2,
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.primary,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 4,
    },
  });
