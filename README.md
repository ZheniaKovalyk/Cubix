# Cubix

Cubix is a retro handheld browser Tetris-style game built with React + TypeScript and styled only with plain CSS.

## Features
- Retro handheld console UI with matte black / dark gray finish
- Playable Tetris gameplay with W/A/S/D controls
- Physical-looking on-screen controls and pause button
- Animated starry night background
- Menu, name entry, gameplay, pause, game over, and leaderboard screens
- Sound effects and lightweight generated background music
- Firebase Firestore leaderboard with local fallback when env keys are missing

## Getting started
```bash
npm install
npm run dev
```

## Firebase setup
1. Create a Firebase project.
2. Enable **Firestore Database** in production or test mode.
3. Copy `.env.example` to `.env`.
4. Fill in your Firebase web app credentials.
5. Restart the dev server.

### Suggested Firestore collection
The app writes score entries into a collection called:
- `cubixScores`

Each document stores:
- `playerName`
- `finalScore`
- `levelReached`
- `survivedTimeMs`
- `datePlayed`
- `createdAt`

## Controls
- `W` rotate
- `A` move left
- `D` move right
- `S` soft drop
- Pause only from the handheld pause button

## Notes
- If Firebase env variables are not present, the leaderboard still works locally using `localStorage`.
- Sound is generated with the Web Audio API, so no extra audio assets are required.
