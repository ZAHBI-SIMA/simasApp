import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import { firebaseAuth, googleProvider } from '@/config/firebase';
import api from './api';
import type { ApiResponse, User } from '@/types';

interface BackendSession {
  user: User;
  token: string;
}

const exchangeIdToken = async (idToken: string): Promise<ApiResponse<BackendSession>> => {
  return api.post('/auth/firebase', { idToken });
};

const getIdTokenFromCredential = async (cred: UserCredential): Promise<string> => {
  return cred.user.getIdToken();
};

export const firebaseAuthService = {
  async signInWithGoogle(): Promise<ApiResponse<BackendSession>> {
    const cred = await signInWithPopup(firebaseAuth, googleProvider);
    const idToken = await getIdTokenFromCredential(cred);
    return exchangeIdToken(idToken);
  },

  async signInWithEmail(email: string, password: string): Promise<ApiResponse<BackendSession>> {
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const idToken = await getIdTokenFromCredential(cred);
    return exchangeIdToken(idToken);
  },

  async registerWithEmail(email: string, password: string): Promise<ApiResponse<BackendSession>> {
    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    const idToken = await getIdTokenFromCredential(cred);
    return exchangeIdToken(idToken);
  },

  async signOut(): Promise<void> {
    await signOut(firebaseAuth);
  },
};
