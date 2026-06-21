# Fitness Tracker

A full-stack fitness tracking mobile app built with React Native (Expo) and a real Express + PostgreSQL backend. Log workouts set-by-set, track progress over time, and unlock achievements as you build consistency.

Companion backend: [fitness-tracker-api](https://github.com/pexelhd/fitness-tracker-api)

## Features

- **Authentication** — secure signup/login with JWT access + refresh tokens
- **Log Workout** — pick an exercise, log individual sets with reps/weight, and use a built-in rest timer with audio cues between sets
- **History** — chronological log of every workout, grouped by date
- **Stats** — total workouts, weekly activity, total volume lifted, and muscle-group breakdown
- **Progress** — streak tracking and weekly consistency charts
- **Exercises** — browse and filter exercises by muscle group, pulled live from the backend
- **Achievements** — unlockable milestone badges based on training consistency
- **Settings** — customizable accent color theming
- **Profile** — real account details, member-since date, and premium status

## Tech Stack

- **Expo Router** + **TypeScript** — file-based navigation, type safety
- **NativeWind** (Tailwind for React Native) — styling
- **expo-audio** — rest timer sound cues
- **expo-secure-store** — secure JWT token storage
- A real **Express + Prisma + PostgreSQL** backend (see [fitness-tracker-api](https://github.com/pexelhd/fitness-tracker-api)) — no mock data, no AsyncStorage; every workout, exercise, and achievement is persisted to a real database

## Screenshots

| | | |
|---|---|---|
| ![Log Workout](screenshots/logworkout.jpg) | ![History](screenshots/history.jpg) | ![Stats](screenshots/stats.jpg) |
| Log Workout | History | Stats |
| ![Progress](screenshots/progress.jpg) | ![Exercises](screenshots/exercises.jpg) | ![Achievements](screenshots/achievements.jpg) |
| Progress | Exercises | Achievements |
| ![Profile](screenshots/profile.jpg) | ![Settings](screenshots/settings.jpg) | ![Menu](screenshots/menusidebar.jpg) |
| Profile | Settings | Side Menu |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up the backend

This app requires the [fitness-tracker-api](https://github.com/pexelhd/fitness-tracker-api) backend running and reachable. Follow that repo's README to get it running locally or deployed.

### 3. Configure the API URL

```bash
cp .env.example .env
```

Edit `.env` and set `EXPO_PUBLIC_API_URL` to your backend's URL (e.g. `http://YOUR_LAN_IP:4000/api` for local development on a physical device, or your deployed backend URL).

### 4. Run the app

```bash
npx expo start
```

Scan the QR code with [Expo Go](https://expo.dev/go) on your phone, or press `w` for web / `a` for Android emulator / `i` for iOS simulator.

## Architecture Notes

- All data access goes through a thin storage abstraction (`lib/storage.ts`), which calls the real backend API (`lib/api/`) rather than touching `fetch` directly in components — this keeps screens simple and makes the API layer easy to test or swap.
- Auth tokens are stored in `expo-secure-store` (not AsyncStorage), with automatic refresh-on-expiry handled transparently by the API client.
- Workouts are stored with full per-set detail (reps and weight per individual set, not just a count) — the data model matches what real lifting-tracker apps use.
