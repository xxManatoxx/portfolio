import { type FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? 'fake-api-key',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'demo-portfolio',
};

let app: FirebaseApp;
let auth: Auth;

function initialize(): { app: FirebaseApp; auth: Auth } {
  if (getApps().length > 0) {
    app = getApps()[0];
    auth = getAuth(app);
    return { app, auth };
  }

  app = initializeApp(firebaseConfig);
  auth = getAuth(app);

  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
    const emulatorHost =
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL ?? 'http://localhost:9099';
    connectAuthEmulator(auth, emulatorHost, { disableWarnings: true });
  }

  return { app, auth };
}

export function getFirebaseAuth(): Auth {
  initialize();
  return auth;
}
