import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Firebase configuration for MAMU project
const firebaseConfig = {
  apiKey: "AIzaSyB75YQ5yzrsw3dFifNbMaKJxB4iXddRcuQ",
  authDomain: "mamu-9fecd.firebaseapp.com",
  projectId: "mamu-9fecd",
  storageBucket: "mamu-9fecd.firebasestorage.app",
  messagingSenderId: "875731767774",
  appId: "1:875731767774:web:b363dc97863d77b7b5cd4f",
  measurementId: "G-H5KGLWRDX7",
};

// Initialize or reuse Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Authentication with AsyncStorage persistence on mobile
let auth: Auth;

if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    const { initializeAuth, getReactNativePersistence } = require('firebase/auth');
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (_e) {
    // If already initialized (e.g. during fast-refresh)
    auth = getAuth(app);
  }
}

// Initialize Cloud Firestore
const db = getFirestore(app);

export { app, auth, db };
