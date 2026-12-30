import { initializeApp, setLogLevel, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

setLogLevel('silent');

const FIREBASE_CONFIG = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDI6_ZNI1LRweyEu_4wdC04Hfj69NYJAcc',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'organization-place-2026.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'organization-place-2026',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'organization-place-2026.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '621934277084',
  appId: env.VITE_FIREBASE_APP_ID || '1:621934277084:web:0499b8fb4173ad531c5f19',
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);
export const firebaseAuth = getAuth(firebaseApp);
export const firestoreDb = getFirestore(firebaseApp);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
