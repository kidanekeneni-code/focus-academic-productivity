# Focus — Academic Productivity

A simple, colorful study app for students. Focus helps you plan your day, study with a timer, finish tasks, and see your progress — with big clear buttons and simple words, so you understand it in seconds.

Built by Keneni Kidane in Google AI Studio:
https://aistudio.google.com/apps/1d3acd12-45ce-473c-b52c-e1e87ef031f0

## What it does

- **Today** — see your day, your next tasks, and one big "Start studying" button.
- **Study timer** — pick a subject, pick 15 / 25 / 45 minutes, start, pause, and finish. Your study minutes are saved.
- **Tasks** — add, edit, delete, and tick off homework and assignments. Simple form: what, subject, when, how long.
- **Plan** — a simple week plan for classes and study time.
- **Notes** — quick notes and flashcards for revision.
- **Courses** — your subjects, teachers, credits, and grades.
- **Exams** — exam dates with countdowns so nothing surprises you.
- **Progress** — study minutes, streaks, finished tasks, and simple charts.
- **Offline & installable** — data is saved on your device (localStorage). Install it on your phone home screen like a real app (PWA).

## Design

Warm, joyful, solid colors — no boring grey, no generic gradient:

| Color | Hex | Used for |
| --- | --- | --- |
| Cream paper | `#FFF6E9` | Background |
| Ink | `#1A2E28` | Text |
| Deep teal | `#0E7C6B` | Primary, headers, progress |
| Coral | `#FF6B4A` | Main action buttons |
| Sun yellow | `#FFC53D` | Highlights, streaks |
| Berry | `#9B2C5F` | Accents, exams |
| Mint | `#D9F0E6` | Soft cards |

Rounded cards, chunky borders, big readable text, 48px+ tap targets, one main action per screen, and only five main tabs: Today, Study, Tasks, Plan, More. On mobile the tabs sit at the bottom, easy for your thumb.

Hero illustration and app icon (open book + sun) were generated with Gemini Nano Banana 3 in Google AI Studio in the same palette.

## Run it

```bash
npm install
npm run dev
```

Then open the local address Vite prints (usually http://localhost:5173).

Build for production:

```bash
npm run build
```

## Install on your phone

1. Open the app in Chrome on Android (or Safari on iPhone).
2. Tap the browser menu.
3. Tap "Add to Home screen" / "Install app".
4. Focus now opens full-screen with its own icon.

## Tech

React + TypeScript + Vite, Tailwind CSS, localStorage persistence, PWA manifest. An `android/` folder holds the native Android structure. No account needed, no data leaves your device.

## Status

Redesign in progress (Dec 2026): new palette, simpler 5-tab layout, fixed task form, fresh sample data relative to today, lighter timer. If AI Studio shows a quota message, wait for the daily limit to reset, then ask Gemini to continue and finish wiring the new screens.
