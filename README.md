# Minimalist Clock Application (Mobile & Desktop)

A beautifully designed, minimalist, and feature-rich Clock Application built using React Native (Expo) and TypeScript. It is optimized for **iOS**, **Android**, **Web**, and runs as a native **Windows Desktop Application** via Electron.

---

## 📱 Features

1. **World Clock (Home Screen)**
   - Displays local time in a clean, prominent digital readout (supporting 12-hour/24-hour switching).
   - Track multiple global time zones in real-time.
   - Computes time differences dynamically (e.g. "5.5h ahead", "3h behind").
   - Sleek **Settings Modal** to configure display preferences.

2. **Alarm Clock**
   - Toggle switch controls to easily enable or disable multiple saved alarms.
   - Clean native-style time dial pickers.
   - Loops custom alarm music (`my_music.mp3`) continuously until dismissed.
   - Configurable snooze triggers (5, 10, or 15 minutes).

3. **Stopwatch**
   - Precise millisecond reading.
   - Lap tracker listing lap times and cumulative splits.
   - **Smart Highlighting**: Automatically highlights the fastest lap in green and the slowest lap in red.

4. **Countdown Timer**
   - Hours, minutes, and seconds dial selectors.
   - Clean animated **SVG circular progress countdown**.
   - Loops timer sound continuously until the user clicks **OK** on the alert overlay.

5. **Theme Selection**
   - Dynamic **Appearance Settings** accessible via the Settings cog in the Clock header.
   - Select between **Light Mode** (soft grey/white), **Dark Mode** (charcoal black), or **System Default**.
   - Recolors the status bar, icons, and menus automatically.

---

## 🛠️ Tech Stack
- **Framework**: Expo (React Native Web)
- **Language**: TypeScript
- **State Management**: React Context (`ClockProvider`)
- **Audio Engine**: Expo AV (for mobile) / Web Audio API (for web/desktop)
- **Desktop Wrapper**: Electron

---

## 🚀 Command Reference

Ensure you install dependencies first:
```bash
npm install
```

### 1. Web Development
Run the app in your browser locally:
```bash
npm run web
```

### 2. Mobile App (Expo Go)
Start the Expo packager and scan the QR code using the Expo Go client app:
```bash
npm run start
```

### 3. Build Android App (`.apk`) in the Cloud
Generates a downloadable Android app installer without installing Android SDK locally:
```bash
# 1. Login to your Expo account
npx eas-cli login

# 2. Build the APK
npx eas-cli build --platform android --profile preview
```

### 4. Desktop App (Windows)
- **Run local desktop preview**:
  ```bash
  npm run desktop:run
  ```
- **Compile to standalone `.exe` installer folder**:
  ```bash
  npm run desktop:package
  ```
  *Outputs your standalone application folder to `dist-desktop/`.*

---

## 📁 Repository Structure
- `App.tsx` - Main navigation tab shell and modal provider.
- `/src/context/ClockContext.tsx` - Global state provider (handling tick intervals, alarm triggers, and theme preference).
- `/src/screens/` - Contain tab screens (`WorldClockScreen.tsx`, `AlarmScreen.tsx`, etc.).
- `/src/components/` - Ring overlays for dismissing active alarms and timers.
- `/src/theme.ts` - Style configurations holding light/dark color definitions.
- `build-desktop.js` - Compiles React Native Web code and triggers Electron Packager.
- `electron-main.js` - Electron startup configuration launching a local static server to serve web assets.
