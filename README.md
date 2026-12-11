# Focus — Student Study Dashboard

Focus is an offline-first student study companion built for Keneni, designed around a **dark navy glass theme** (`#050A14` / `#07101F` / `#0B1626`) with **electric blue** (`#2E7CF6` / `#3B82F6`) and **warm amber/orange** (`#FF8A3D` / `#F59E0B`) glowing accents, alongside a full **Light mode** toggle.

All data persists locally on the device using `localStorage` with safe versioned schemas, requiring zero external database setup, zero server subscriptions, and zero paid API keys.

---

## Complete Features

1. **Home / Today Bento Dashboard**
   - Personal greeting: *"Good [Morning/Afternoon/Evening], Keneni"* with live time chip and glowing blue weekly focus wave.
   - Real date card with daily study goal tracker (`75m studied today · 63% of goal`) and active consecutive day streak badge (no fake weather).
   - Productivity card with cyan-to-purple glowing percentage ring (`tasksCompleted / totalTasks`) and Today / All Tasks view.
   - Focus Timer card with glowing warm orange ring (`25:00`, `Deep Work`), quick `15 / 25 / 45 / 60` min chips, and live Start/Pause/Finish/Reset controls.
   - Tasks checklist with glowing blue checkmark circles and `Completed`, `In Progress`, and `Pending` status chips.
   - Current Focus card with luminous wave curve and distraction level monitor.
   - Weekly Activity card featuring Mon–Sun electric blue glowing capsule bars with interactive hours tooltip (e.g. `1.8h`).
   - Shortcuts frosted tiles jumping directly to Notes, Courses, Exams, Plan, Progress, and Study Chat.
   - Upcoming Events feed showing next study blocks, exams, and task deadlines with date badges.
   - Study Status panel with multi-metric progress bars (Tasks, Study Time, Streak).

2. **Focus Timer (Study)**
   - Large glowing orange timer ring with 3D glass depth and drift-free countdown.
   - Quick preset duration chips (`15m`, `25m`, `45m`, `60m`).
   - Subject picker assigning sessions to Mathematics, Biology, Computer Science, or History.
   - Start, Pause, Resume, Reset, and Finish & Save actions.
   - Automatic 5-minute break mode with relaxing timer countdown.
   - Web Audio API background sounds (Rain, Library, Soft Noise, Calm Tone, or Quiet).
   - Finished sessions automatically update daily study stats, Weekly Activity bars, and streak.

3. **Academic Tasks**
   - Simple 4-field Add Task modal (What, Subject, When defaulting to Today, How long chips `15 / 25 / 45 / 60` min — all valid).
   - Clear status labels: `Pending`, `In Progress`, and `Completed`.
   - Tap any circle to toggle status; inline status dropdown to cycle states.
   - Full edit and delete with confirmation dialog and one-tap undo toast.
   - Filter tabs: All, Pending, In Progress, Completed.

4. **Study Plan & Schedule**
   - 7-day upcoming timetable strip with day-by-day filter.
   - Add, edit, and delete scheduled study sessions with subject color-coding.
   - Smart schedule conflict and time-overlap detection warning.
   - One-tap **Start** button on any session to load it directly into the Focus Timer.

5. **Notes & Flashcards**
   - Study Notes: Rich notes with pin-to-top, real-time search, subject tags, and edit/delete.
   - Flashcards: Question & Answer revision cards with interactive tap-to-flip.
   - Spaced review intervals (SM-2 algorithm: Hard, Good, Easy) scheduling cards due today.

6. **Courses & Subjects**
   - Manage subjects with custom color accents and weekly study goal hours.
   - Glowing circular progress rings and horizontal progress bars comparing logged study hours against goals.
   - Tracks total completed tasks per course.

7. **Exams & Review**
   - Live day countdowns for upcoming tests and quizzes.
   - Topic-by-topic revision checklist with interactive confidence ratings (1 to 5 stars).
   - "Review Cards Due Today" carousel with immediate flip-and-rate buttons.

8. **Progress & Insights**
   - Overall productivity percentage ring.
   - Total accumulated study hours and current/longest streak records.
   - 7-day weekly activity bar chart and study momentum wave graph.
   - Subject-by-subject time breakdown comparing actual hours to goals.

9. **Study Chat**
   - Study prompt inbox to draft questions, paste study reminders, or plan review blocks.
   - One-tap "Save question to Notes" button to move prompts into study notes.
   - **Honest AI Notice**: Explicitly states live Gemini AI replies are offline when no server API key/quota is configured—never fabricates or fakes AI answers.

10. **Settings & Preferences**
    - Editable student name (default: `Keneni`).
    - Default Focus Timer duration (`15 / 25 / 45 / 60` min).
    - Daily study goal targets (`60 / 90 / 120 / 180` min).
    - Light / Dark theme selector (Dark navy glass default).
    - Daily study reminder & completion chime toggles.
    - JSON Backup: One-click export and restore to keep your data safe.
    - Fresh sample data reset option.

11. **About / App Info**
    - Moved from the old main menu into **More → About / App info** (and linked from Settings).
    - Complete architecture disclosure and ready-to-compile Android Studio Kotlin + Jetpack Compose source blueprint (in `android/`).

12. **Installable PWA**
    - Offline-capable service worker with `manifest.webmanifest`.
    - Dark navy, electric blue, and warm orange application icons (`192x192`, `512x512`, maskable `512x512`, and `apple-touch-icon.png`).
    - Standalone fullscreen mobile display.

---

## Running Locally

### Prerequisites
- Node.js 18+ (tested on Node.js 22)
- npm

### Development Server
```bash
npm install
npm run dev
```
The app runs on `http://localhost:3000`.

### Type-Check & Unit Tests
```bash
npm run lint
npx tsx --test src/utils/rules.test.ts
```

### Production Build
```bash
npm run build
```
Creates an optimized, standalone web build in `dist/`.

---

## Free Debug APK for Samsung Galaxy A17 ($0, No Play Store)

This web application is 100% self-contained (all assets, fonts, icons, and `localStorage` persistence run locally in the browser/webview without any remote server or database dependency). You can package it into a native Android `.apk` file for free using **Capacitor** in under 5 minutes:

### Steps to Build a Debug APK:

1. **Build the production web assets:**
   ```bash
   npm run build
   ```

2. **Install Capacitor in your project:**
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   ```

3. **Initialize Capacitor:**
   ```bash
   npx cap init Focus com.focus.app --web-dir dist
   ```

4. **Add the Android platform:**
   ```bash
   npx cap add android
   ```

5. **Sync web build assets into the Android wrapper:**
   ```bash
   npx cap sync
   ```

6. **Generate the Debug APK:**
   - **Option A (Command line with Gradle):**
     ```bash
     cd android && ./gradlew assembleDebug
     ```
     The compiled binary will be generated at:
     `android/app/build/outputs/apk/debug/app-debug.apk`
   - **Option B (Android Studio GUI):**
     ```bash
     npx cap open android
     ```
     In Android Studio, click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

7. **Install on Samsung Galaxy A17:**
   - Transfer `app-debug.apk` to your phone via USB cable, Google Drive, or Quick Share.
   - On your Samsung A17, open **My Files → Downloads**, tap `app-debug.apk`.
   - If prompted, toggle **Allow from this source** (Settings → Install unknown apps).
   - Tap **Install**. Focus will launch full-screen with its dark navy & orange icon, saving all data offline on your device with **$0 cost** and **no Google Play Store account required**.
