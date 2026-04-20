import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyC4Kx0aS0B74GCMmRsvFQCj5BR_7uBJypA',
  authDomain: 'simas-a581f.firebaseapp.com',
  projectId: 'simas-a581f',
  storageBucket: 'simas-a581f.firebasestorage.app',
  messagingSenderId: '721972865966',
  appId: '1:721972865966:web:fe52175c8abe62d5f0f63f',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
