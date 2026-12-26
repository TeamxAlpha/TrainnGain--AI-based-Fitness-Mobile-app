<div align="center">

  <h2 align="center">React Native Fitness App</h2>

  In this project, I have created a Fitness App, The project is built using Expo, React Native, and React Native Navigation.

</div>

## Get Started

The project has two parts: the mobile app in this folder, and the server in `backend/`. You need Node.js 24 LTS, a MongoDB database, and the Expo Go app for Expo SDK 58 on your phone.

### 1. Start the server

```
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in the values. Never commit `.env`.

```
npm run migrate
npm run dev
```

`npm run migrate` is only needed once, for a database created before the `backend/` folder existed.

Run the server tests with `npm test`. They use a temporary database, which is downloaded the first time.

### 2. Start the app

In a second terminal, from the main folder:

```
npm install
npm start
```

In development, the app finds the server on the computer running Expo, so your phone must be on the same Wi-Fi. For release builds, set `EXPO_PUBLIC_API_URL` (see `.env.example`).

Runs your app in development mode.

Open it in the [Expo app](https://expo.io) on your phone to view it. It will reload if you save edits to your files, and you will see build errors and logs in the terminal.

#### `npm run ios`

Like `npm start` / `yarn start`, but also attempts to open your app in the iOS Simulator if you're on a Mac and have it installed.

#### `npm run android`

Like `npm start` / `yarn start`, but also attempts to open your app on a connected Android device or emulator. Requires an installation of Android build tools (see [React Native docs](https://facebook.github.io/react-native/docs/getting-started.html) for detailed setup).

