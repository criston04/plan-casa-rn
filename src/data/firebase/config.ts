import type { FirebaseOptions } from 'firebase/app';

/**
 * Expo solo incrusta las variables EXPO_PUBLIC_* cuando se leen así, una por una.
 * Los valores van en `.env` (no se sube al repositorio); ver `.env.example`.
 */
const options: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const REQUIRED: (keyof FirebaseOptions)[] = ['apiKey', 'authDomain', 'projectId', 'appId'];

export function firebaseOptions(): FirebaseOptions | null {
  const complete = REQUIRED.every((key) => Boolean(options[key]));
  return complete ? options : null;
}
