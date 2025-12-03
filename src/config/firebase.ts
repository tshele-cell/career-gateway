import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDYSnkLq5AO-BGD1pRvmCax9snMVQ7oQ1k",
  authDomain: "destruction-boys-app.firebaseapp.com",
  projectId: "destruction-boys-app",
  storageBucket: "destruction-boys-app.firebasestorage.app",
  messagingSenderId: "875975239526",
  appId: "1:875975239526:web:1777ec7090a07f44f4caa7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
