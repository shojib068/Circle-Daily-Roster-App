// firebaseConfig.js
// Firebase setup for React Native (Expo).
// Uses initializeAuth + AsyncStorage so login sessions persist between app restarts.

import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};
// NOTE: getAnalytics() is intentionally left out — Firebase Analytics is a
// web-only SDK and does not work inside a React Native / Expo app.

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Auth must be initialized once with AsyncStorage persistence.
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  // initializeAuth throws if it was already called once (e.g. Fast Refresh) — reuse the existing instance.
  auth = getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };
