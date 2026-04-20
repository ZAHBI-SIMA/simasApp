import admin from 'firebase-admin';
import { ENV } from './env';
import logger from '../shared/logger';

let initialized = false;

export const getFirebaseAdmin = (): admin.app.App => {
  if (initialized) return admin.app();

  if (!ENV.FIREBASE_SERVICE_ACCOUNT_JSON) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_JSON manquant — requis pour vérifier les ID tokens Firebase'
    );
  }

  const credentials = JSON.parse(ENV.FIREBASE_SERVICE_ACCOUNT_JSON);
  admin.initializeApp({
    credential: admin.credential.cert(credentials),
  });

  initialized = true;
  logger.info({ projectId: credentials.project_id }, '🔐 Firebase Admin initialisé');
  return admin.app();
};

export const verifyFirebaseIdToken = async (idToken: string) => {
  const app = getFirebaseAdmin();
  return app.auth().verifyIdToken(idToken);
};
