import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Vibration, useColorScheme } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { theme, ThemeColors } from '../theme';

// Interfaces
export interface City {
  id: string;
  name: string;
  country: string;
  timezone: string;
}

export interface Alarm {
  id: string;
  hour: number;      // 0-23
  minute: number;    // 0-59
  label: string;
  enabled: boolean;
  repeat: number[];  // 0-6 (0 is Sunday, 1 is Monday...)
  snoozeDuration: number; // in minutes (5, 10, 15)
  sound: string;     // Sound name
}

interface ClockContextType {
  // Appearance Theme Settings
  themePreference: 'light' | 'dark' | 'system';
  setThemePreference: (val: 'light' | 'dark' | 'system') => void;
  colors: ThemeColors;

  // World Clock
  is24Hour: boolean;
  setIs24Hour: (val: boolean) => void;
  addedCities: City[];
  addCity: (city: City) => void;
  removeCity: (id: string) => void;
  currentTime: Date;
  
  // Alarms
  alarms: Alarm[];
  addAlarm: (alarm: Omit<Alarm, 'id'>) => void;
  updateAlarm: (id: string, alarm: Partial<Alarm>) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  activeAlarm: Alarm | null;
  snoozeAlarm: () => void;
  dismissAlarm: () => void;
  
  // Stopwatch
  stopwatchTime: number; // ms
  stopwatchIsRunning: boolean;
  stopwatchLaps: number[]; // lap times in ms
  startStopwatch: () => void;
  pauseStopwatch: () => void;
  resetStopwatch: () => void;
  recordLap: () => void;
  
  // Timer
  timerDuration: number; // total set seconds
  timerTimeLeft: number; // remaining seconds
  timerIsRunning: boolean;
  timerIsPaused: boolean;
  setTimer: (hours: number, minutes: number, seconds: number) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  cancelTimer: () => void;
  timerFinished: boolean;
  dismissTimerFinished: () => void;
  
  // Audio settings & utilities
  triggerHaptic: () => void;
}

const ClockContext = createContext<ClockContextType | undefined>(undefined);

// Available Alarm Sounds
export const ALARM_SOUNDS = [
  { id: 'custom', name: 'My Custom Music', requireFile: require('../../assets/my_music.mp3') },
  { id: 'radar', name: 'Digital Radar', url: 'https://assets.mixkit.co/active_storage/sfx/1017/1017-200.wav' },
  { id: 'chimes', name: 'Soft Chimes', url: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-200.wav' },
  { id: 'bell', name: 'Classic Bell', url: 'https://assets.mixkit.co/active_storage/sfx/911/911-200.wav' },
  { id: 'digital', name: 'Retro Beeps', url: 'https://assets.mixkit.co/active_storage/sfx/2190/2190-200.wav' },
];

export const ClockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- Haptic Feedback Utility ---
  const triggerHaptic = () => {
    if (Platform.OS === 'web') {
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  };

  // --- Appearance Settings ---
  const systemScheme = useColorScheme();
  const [themePreference, setThemePreferenceState] = useState<'light' | 'dark' | 'system'>('dark');

  // Compute active colors dynamically
  const colors = useMemo<ThemeColors>(() => {
    const activeMode = themePreference === 'system' 
      ? (systemScheme || 'dark') 
      : themePreference;
    const baseColors = activeMode === 'light' ? theme.colors.light : theme.colors.dark;
    return {
      ...baseColors,
      primary: theme.colors.primary,
      accent: theme.colors.accent,
      success: theme.colors.success,
      error: theme.colors.error,
      warning: theme.colors.warning,
      cardShadow: theme.colors.cardShadow,
    };
  }, [themePreference, systemScheme]);

  const setThemePreference = (val: 'light' | 'dark' | 'system') => {
    triggerHaptic();
    setThemePreferenceState(val);
  };

  // --- World Clock State ---
  const [is24Hour, setIs24Hour] = useState<boolean>(false);
  const [addedCities, setAddedCities] = useState<City[]>([]);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Tick the current local time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Alarm Clock State ---
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [activeAlarm, setActiveAlarm] = useState<Alarm | null>(null);
  const [snoozeTimers, setSnoozeTimers] = useState<{ [alarmId: string]: any }>({});
  
  // Alarm Ringing Audio & Vibration Ref
  const soundObjectRef = useRef<Audio.Sound | null>(null);
  const vibrationIntervalRef = useRef<any>(null);

  // --- Stopwatch State ---
  const [stopwatchTime, setStopwatchTime] = useState<number>(0);
  const [stopwatchIsRunning, setStopwatchIsRunning] = useState<boolean>(false);
  const [stopwatchLaps, setStopwatchLaps] = useState<number[]>([]);
  const stopwatchStartTimeRef = useRef<number>(0);
  const stopwatchAccumulatedTimeRef = useRef<number>(0);
  const stopwatchIntervalRef = useRef<any>(null);

  // --- Timer State ---
  const [timerDuration, setTimerDuration] = useState<number>(0);
  const [timerTimeLeft, setTimerTimeLeft] = useState<number>(0);
  const [timerIsRunning, setTimerIsRunning] = useState<boolean>(false);
  const [timerIsPaused, setTimerIsPaused] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);
  const timerIntervalRef = useRef<any>(null);
  const timerTargetTimeRef = useRef<number | null>(null);
  const timerSoundObjectRef = useRef<any>(null);

  // --- Persistence: Load initial data ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem('themePreference');
        if (storedTheme !== null) {
          setThemePreferenceState(JSON.parse(storedTheme));
        }

        const stored24h = await AsyncStorage.getItem('is24Hour');
        if (stored24h !== null) {
          setIs24Hour(JSON.parse(stored24h));
        }
        
        const storedCities = await AsyncStorage.getItem('addedCities');
        if (storedCities !== null) {
          setAddedCities(JSON.parse(storedCities));
        } else {
          // Pre-populate with a few default cities
          const defaults: City[] = [
            { id: '1', name: 'London', country: 'United Kingdom', timezone: 'Europe/London' },
            { id: '2', name: 'New York', country: 'United States', timezone: 'America/New_York' },
            { id: '3', name: 'Tokyo', country: 'Japan', timezone: 'Asia/Tokyo' },
          ];
          setAddedCities(defaults);
          await AsyncStorage.setItem('addedCities', JSON.stringify(defaults));
        }

        const storedAlarms = await AsyncStorage.getItem('alarms');
        if (storedAlarms !== null) {
          setAlarms(JSON.parse(storedAlarms));
        }
      } catch (error) {
        console.error('Error loading clock settings:', error);
      }
    };
    loadData();
  }, []);

  // --- Save states on change ---
  useEffect(() => {
    AsyncStorage.setItem('is24Hour', JSON.stringify(is24Hour)).catch(console.error);
  }, [is24Hour]);

  useEffect(() => {
    AsyncStorage.setItem('themePreference', JSON.stringify(themePreference)).catch(console.error);
  }, [themePreference]);

  const saveCities = async (cities: City[]) => {
    try {
      await AsyncStorage.setItem('addedCities', JSON.stringify(cities));
    } catch (error) {
      console.error(error);
    }
  };

  const saveAlarms = async (updatedAlarms: Alarm[]) => {
    try {
      await AsyncStorage.setItem('alarms', JSON.stringify(updatedAlarms));
    } catch (error) {
      console.error(error);
    }
  };

  // --- World Clock Helpers ---
  const addCity = (city: City) => {
    triggerHaptic();
    if (addedCities.find(c => c.timezone === city.timezone)) return;
    const newCities = [...addedCities, city];
    setAddedCities(newCities);
    saveCities(newCities);
  };

  const removeCity = (id: string) => {
    triggerHaptic();
    const newCities = addedCities.filter(c => c.id !== id);
    setAddedCities(newCities);
    saveCities(newCities);
  };

  // --- Alarm Clock Functions ---
  const addAlarm = (newAlarmData: Omit<Alarm, 'id'>) => {
    triggerHaptic();
    const newAlarm: Alarm = {
      ...newAlarmData,
      id: Date.now().toString(),
    };
    const updated = [...alarms, newAlarm].sort((a, b) => {
      const aVal = a.hour * 60 + a.minute;
      const bVal = b.hour * 60 + b.minute;
      return aVal - bVal;
    });
    setAlarms(updated);
    saveAlarms(updated);
  };

  const updateAlarm = (id: string, updatedFields: Partial<Alarm>) => {
    triggerHaptic();
    const updated = alarms.map(alarm => {
      if (alarm.id === id) {
        return { ...alarm, ...updatedFields };
      }
      return alarm;
    });
    setAlarms(updated);
    saveAlarms(updated);
  };

  const deleteAlarm = (id: string) => {
    triggerHaptic();
    const updated = alarms.filter(alarm => alarm.id !== id);
    setAlarms(updated);
    saveAlarms(updated);
    
    // Clear snooze timers if any
    if (snoozeTimers[id]) {
      clearTimeout(snoozeTimers[id]);
      const copy = { ...snoozeTimers };
      delete copy[id];
      setSnoozeTimers(copy);
    }
  };

  const toggleAlarm = (id: string) => {
    triggerHaptic();
    const updated = alarms.map(alarm => {
      if (alarm.id === id) {
        return { ...alarm, enabled: !alarm.enabled };
      }
      return alarm;
    });
    setAlarms(updated);
    saveAlarms(updated);
    
    // Cancel snooze if disabled
    const target = alarms.find(a => a.id === id);
    if (target && target.enabled && snoozeTimers[id]) {
      clearTimeout(snoozeTimers[id]);
      const copy = { ...snoozeTimers };
      delete copy[id];
      setSnoozeTimers(copy);
    }
  };

  // --- Audio / Vibration Player for Alarm Ringing ---
  const startAlarmEffects = async () => {
    try {
      // Audio Loop
      if (Platform.OS === 'web') {
        const alarmSoundInfo = ALARM_SOUNDS.find(s => s.id === activeAlarm?.sound) || ALARM_SOUNDS[0];
        const sourceUrl = alarmSoundInfo.requireFile ? alarmSoundInfo.requireFile : alarmSoundInfo.url;
        
        const audio = new window.Audio(sourceUrl);
        audio.loop = true;

        const playWebBeep = () => {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const playTone = () => {
            if (!activeAlarm && !soundObjectRef.current) return;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.setValueAtTime(880, ctx.currentTime); // Beep frequency
            gain.gain.setValueAtTime(0.5, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + 0.15);
            
            // Loop beep every 1 second
            setTimeout(playTone, 1000);
          };
          playTone();
        };

        audio.play().catch(() => {
          playWebBeep();
        });

        soundObjectRef.current = { 
          stopAsync: async () => { audio.pause(); } 
        } as any;
      } else {
        // Expo Native AV Player
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
        });

        const alarmSoundInfo = ALARM_SOUNDS.find(s => s.id === activeAlarm?.sound) || ALARM_SOUNDS[0];
        const audioSource = alarmSoundInfo.requireFile ? alarmSoundInfo.requireFile : { uri: alarmSoundInfo.url };
        const { sound } = await Audio.Sound.createAsync(
          audioSource,
          { shouldPlay: true, isLooping: true }
        );
        soundObjectRef.current = sound;
      }

      // Vibration Loop
      if (Platform.OS === 'web') {
        if ('vibrate' in navigator) {
          navigator.vibrate([500, 500]);
          vibrationIntervalRef.current = setInterval(() => {
            navigator.vibrate([500, 500]);
          }, 1000);
        }
      } else {
        Vibration.vibrate([500, 500], true);
        vibrationIntervalRef.current = 'native_active';
      }
    } catch (e) {
      console.warn('Error starting alarm effects:', e);
    }
  };

  const stopAlarmEffects = async () => {
    try {
      if (soundObjectRef.current) {
        if (Platform.OS !== 'web') {
          await soundObjectRef.current.stopAsync();
          await soundObjectRef.current.unloadAsync();
        } else {
          try {
            await soundObjectRef.current.stopAsync();
          } catch (e) {}
        }
        soundObjectRef.current = null;
      }
      if (vibrationIntervalRef.current) {
        if (Platform.OS === 'web') {
          clearInterval(vibrationIntervalRef.current);
          if ('vibrate' in navigator) {
            navigator.vibrate(0); // Stop vibration
          }
        } else {
          Vibration.cancel();
        }
        vibrationIntervalRef.current = null;
      }
    } catch (e) {
      console.warn('Error stopping alarm effects:', e);
    }
  };

  // Check Alarms background tick (every second)
  useEffect(() => {
    if (activeAlarm) return; // Already ringing

    const now = new Date();
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const currentSec = now.getSeconds();
    const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday...

    if (currentSec !== 0) return; // Check only at the start of a minute

    const triggered = alarms.find(alarm => {
      if (!alarm.enabled) return false;
      
      // Match hour and minute
      const timeMatches = alarm.hour === currentHour && alarm.minute === currentMin;
      if (!timeMatches) return false;

      // Match repeat days. If repeat list is empty, treat as standard one-off alarm (triggers once, then disables)
      if (alarm.repeat.length === 0) {
        return true;
      }
      return alarm.repeat.includes(currentDay);
    });

    if (triggered) {
      setActiveAlarm(triggered);
      // If one-off alarm, disable it for future days
      if (triggered.repeat.length === 0) {
        updateAlarm(triggered.id, { enabled: false });
      }
    }
  }, [currentTime, alarms, activeAlarm]);

  // When activeAlarm is set, trigger audio & vibration
  useEffect(() => {
    if (activeAlarm) {
      startAlarmEffects();
    } else {
      stopAlarmEffects();
    }
    return () => {
      stopAlarmEffects();
    };
  }, [activeAlarm]);

  const snoozeAlarm = () => {
    if (!activeAlarm) return;
    triggerHaptic();
    const snoozingId = activeAlarm.id;
    const durationMs = activeAlarm.snoozeDuration * 60 * 1000;
    
    // Set a timeout to ring again
    const timeout = setTimeout(() => {
      const target = alarms.find(a => a.id === snoozingId);
      if (target) {
        setActiveAlarm(target);
      }
    }, durationMs);

    setSnoozeTimers(prev => ({
      ...prev,
      [snoozingId]: timeout,
    }));

    setActiveAlarm(null);
  };

  const dismissAlarm = () => {
    triggerHaptic();
    setActiveAlarm(null);
  };

  // --- Stopwatch Functions ---
  const startStopwatch = () => {
    triggerHaptic();
    if (stopwatchIsRunning) return;

    setStopwatchIsRunning(true);
    stopwatchStartTimeRef.current = Date.now() - stopwatchAccumulatedTimeRef.current;
    
    stopwatchIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - stopwatchStartTimeRef.current;
      setStopwatchTime(elapsed);
    }, 10); // Update every 10ms for millisecond accuracy
  };

  const pauseStopwatch = () => {
    triggerHaptic();
    if (!stopwatchIsRunning) return;

    setStopwatchIsRunning(false);
    clearInterval(stopwatchIntervalRef.current);
    stopwatchAccumulatedTimeRef.current = stopwatchTime;
  };

  const resetStopwatch = () => {
    triggerHaptic();
    setStopwatchIsRunning(false);
    clearInterval(stopwatchIntervalRef.current);
    stopwatchAccumulatedTimeRef.current = 0;
    setStopwatchTime(0);
    setStopwatchLaps([]);
  };

  const recordLap = () => {
    triggerHaptic();
    setStopwatchLaps(prev => [stopwatchTime, ...prev]);
  };

  // --- Timer Functions ---
  const setTimer = (h: number, m: number, s: number) => {
    triggerHaptic();
    const seconds = h * 3600 + m * 60 + s;
    setTimerDuration(seconds);
    setTimerTimeLeft(seconds);
    setTimerIsRunning(false);
    setTimerIsPaused(false);
    setTimerFinished(false);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
  };

  const startTimer = () => {
    triggerHaptic();
    if (timerIsRunning) return;
    if (timerTimeLeft <= 0) return;

    setTimerIsRunning(true);
    setTimerIsPaused(false);
    setTimerFinished(false);

    timerTargetTimeRef.current = Date.now() + (timerTimeLeft * 1000);

    timerIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const remainingMs = (timerTargetTimeRef.current || 0) - now;
      const remainingSecs = Math.max(0, Math.ceil(remainingMs / 1000));
      
      setTimerTimeLeft(remainingSecs);

      if (remainingSecs <= 0) {
        clearInterval(timerIntervalRef.current);
        timerTargetTimeRef.current = null;
        setTimerIsRunning(false);
        setTimerFinished(true);
        triggerTimerNotification();
      }
    }, 200);
  };

  const pauseTimer = () => {
    triggerHaptic();
    if (!timerIsRunning) return;
    setTimerIsRunning(false);
    setTimerIsPaused(true);
    clearInterval(timerIntervalRef.current);

    const remainingMs = (timerTargetTimeRef.current || 0) - Date.now();
    const remainingSecs = Math.max(0, Math.ceil(remainingMs / 1000));
    setTimerTimeLeft(remainingSecs);

    timerTargetTimeRef.current = null;
  };

  const cancelTimer = () => {
    triggerHaptic();
    setTimerIsRunning(false);
    setTimerIsPaused(false);
    setTimerFinished(false);
    setTimerTimeLeft(0);
    setTimerDuration(0);
    clearInterval(timerIntervalRef.current);
    timerTargetTimeRef.current = null;
    
    // Stop timer music
    if (timerSoundObjectRef.current) {
      if (Platform.OS === 'web') {
        try { timerSoundObjectRef.current.pause(); } catch (e) {}
      } else {
        try {
          timerSoundObjectRef.current.stopAsync();
          timerSoundObjectRef.current.unloadAsync();
        } catch (e) {}
      }
      timerSoundObjectRef.current = null;
    }
    
    // Stop vibration
    if (Platform.OS === 'web') {
      if ('vibrate' in navigator) {
        navigator.vibrate(0);
      }
    } else {
      Vibration.cancel();
    }
  };

  const dismissTimerFinished = () => {
    triggerHaptic();
    setTimerFinished(false);
    
    // Stop timer music
    if (timerSoundObjectRef.current) {
      if (Platform.OS === 'web') {
        try {
          timerSoundObjectRef.current.pause();
        } catch (e) {}
      } else {
        try {
          timerSoundObjectRef.current.stopAsync();
          timerSoundObjectRef.current.unloadAsync();
        } catch (e) {}
      }
      timerSoundObjectRef.current = null;
    }

    // Stop vibration
    if (Platform.OS === 'web') {
      if ('vibrate' in navigator) {
        navigator.vibrate(0);
      }
    } else {
      Vibration.cancel();
    }
  };

  const triggerTimerNotification = async () => {
    // Play timer sound tone and vibrate device
    try {
      if (Platform.OS === 'web') {
        const timerSoundInfo = ALARM_SOUNDS.find(s => s.id === 'custom') || ALARM_SOUNDS[0];
        const sourceUrl = timerSoundInfo.requireFile ? timerSoundInfo.requireFile : timerSoundInfo.url;
        const audio = new window.Audio(sourceUrl);
        audio.loop = true; // Loop audio until dismissed

        const playWebSynthBeep = () => {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 note
          osc.frequency.setValueAtTime(880, ctx.currentTime + 0.3); // A5 note
          gain.gain.setValueAtTime(0.5, ctx.currentTime);
          osc.start();
          osc.stop(ctx.currentTime + 0.6);
        };

        audio.play().catch(() => {
          playWebSynthBeep();
        });

        // Save reference to stop later
        timerSoundObjectRef.current = audio;
        
        if ('vibrate' in navigator) {
          navigator.vibrate([1000, 500, 1000]);
        }
      } else {
        // Native Sound
        const timerSoundInfo = ALARM_SOUNDS.find(s => s.id === 'custom') || ALARM_SOUNDS[0];
        const audioSource = timerSoundInfo.requireFile ? timerSoundInfo.requireFile : { uri: timerSoundInfo.url };
        const { sound } = await Audio.Sound.createAsync(
          audioSource,
          { shouldPlay: true, isLooping: true } // Loop audio until dismissed
        );
        
        // Save reference to stop later
        timerSoundObjectRef.current = sound;

        Vibration.vibrate([0, 500, 200, 500], true); // Loop vibration
      }
    } catch (e) {
      console.warn('Error playing timer tone:', e);
    }
  };

  return (
    <ClockContext.Provider
      value={{
        themePreference,
        setThemePreference,
        colors,
        is24Hour,
        setIs24Hour,
        addedCities,
        addCity,
        removeCity,
        currentTime,
        
        alarms,
        addAlarm,
        updateAlarm,
        deleteAlarm,
        toggleAlarm,
        activeAlarm,
        snoozeAlarm,
        dismissAlarm,
        
        stopwatchTime,
        stopwatchIsRunning,
        stopwatchLaps,
        startStopwatch,
        pauseStopwatch,
        resetStopwatch,
        recordLap,
        
        timerDuration,
        timerTimeLeft,
        timerIsRunning,
        timerIsPaused,
        setTimer,
        startTimer,
        pauseTimer,
        cancelTimer,
        timerFinished,
        dismissTimerFinished,
        
        triggerHaptic,
      }}
    >
      {children}
    </ClockContext.Provider>
  );
};

export const useClock = () => {
  const context = useContext(ClockContext);
  if (!context) {
    throw new Error('useClock must be used within a ClockProvider');
  }
  return context;
};
