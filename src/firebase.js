// Authentication, App Check and callable Functions only. Never import DB/Storage here.
import { createSessionObserver } from './auth-session.js';

const nodeEnv = typeof process === 'undefined' ? {} : (process.env || {});
const readEnv = (viteVal, processVal) => viteVal ?? processVal;

let authPromise;
let loadedAuth = null;
let backendPromise;
let verification;
const config = {
  apiKey: readEnv(import.meta.env?.VITE_FIREBASE_API_KEY, nodeEnv.VITE_FIREBASE_API_KEY),
  authDomain: readEnv(import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN, nodeEnv.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: readEnv(import.meta.env?.VITE_FIREBASE_PROJECT_ID, nodeEnv.VITE_FIREBASE_PROJECT_ID),
  appId: readEnv(import.meta.env?.VITE_FIREBASE_APP_ID, nodeEnv.VITE_FIREBASE_APP_ID),
};
export const authConfigured = () => Object.values(config).every(v => typeof v === 'string' && v.trim());

async function loadAuth() {
  if (!authConfigured()) throw new Error('AUTH_NOT_CONFIGURED');
  if (loadedAuth) return loadedAuth;
  if (!authPromise) {
    authPromise = Promise.all([import('firebase/app'), import('firebase/auth')]).then(async ([app, sdk]) => {
      const instance = app.getApps().length ? app.getApp() : app.initializeApp(config);
      // Restoring a session does not need Google's popup iframe on mobile.
      const auth = sdk.initializeAuth(instance, {
        persistence: [sdk.browserLocalPersistence, sdk.indexedDBLocalPersistence, sdk.inMemoryPersistence],
      });
      auth.languageCode = 'tr';

      loadedAuth = { sdk, auth };
      return loadedAuth;
    }).catch(error => { loadedAuth = null; authPromise = undefined; throw error; });
  }
  return authPromise;
}

export function warmAuth() {
  if (!authConfigured() || loadedAuth) return;
  loadAuth().catch(() => {});
}

function createGoogleProvider(sdk) {
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export async function observeSession(onChange, onError) {
  if (!authConfigured()) {
    onChange({ user: null, admin: false, providerId: null, loading: false, error: null });
    return () => {};
  }
  const { sdk, auth } = await loadAuth();
  const refreshed = new Set();
  return createSessionObserver({
    subscribe: callback => sdk.onIdTokenChanged(auth, user => {
      if (!user) refreshed.clear();
      callback(user);
    }),
    tokenResult: user => {
      // Once per restored identity. Set before refreshing to avoid observer loops.
      const force = !refreshed.has(user.uid);
      refreshed.add(user.uid);
      return sdk.getIdTokenResult(user, force);
    },
    onChange, onError,
  });
}

// SDK dependency boundary for sign-in and account deletion tests.
export function createAuthActions({
  loadAuth: resolveAuth,
  getLoadedAuth = () => null,
  hasAuthLoader = () => true,
}) {
  const resolveContext = () => getLoadedAuth() || resolveAuth();

  async function googleSignIn() {
    const { sdk, auth } = await resolveContext();
    return (await sdk.signInWithPopup(auth, createGoogleProvider(sdk), sdk.browserPopupRedirectResolver)).user;
  }

  async function signOutCurrent() {
    if (!hasAuthLoader() && !getLoadedAuth()) return;
    const { sdk, auth } = await resolveContext();
    await sdk.signOut(auth);
  }

  async function reauthenticateForDeletion(expectedUid) {
    const { sdk, auth } = await resolveContext();
    const user = auth.currentUser;
    if (!user) throw Object.assign(new Error('NO_USER'), { code: 'auth/user-token-expired' });
    if (!expectedUid || user.uid !== expectedUid) throw new Error('ACCOUNT_CHANGED');

    const result = await sdk.reauthenticateWithPopup(user, createGoogleProvider(sdk), sdk.browserPopupRedirectResolver);
    if (result?.user?.uid !== expectedUid || auth.currentUser?.uid !== expectedUid) {
      throw new Error('ACCOUNT_CHANGED');
    }
    await sdk.getIdToken(user, true);
    if (auth.currentUser?.uid !== expectedUid) throw new Error('ACCOUNT_CHANGED');
    return expectedUid;
  }

  async function deleteCurrentAccount(expectedUid) {
    const { sdk, auth } = await resolveContext();
    if (!expectedUid || auth.currentUser?.uid !== expectedUid) throw new Error('ACCOUNT_CHANGED');
    await sdk.deleteUser(auth.currentUser);
  }

  return {
    googleSignIn,
    signOutCurrent,
    reauthenticateForDeletion,
    deleteCurrentAccount,
  };
}

const defaultAuthActions = createAuthActions({
  loadAuth,
  getLoadedAuth: () => loadedAuth,
  hasAuthLoader: () => Boolean(authPromise || loadedAuth),
});

export const {
  googleSignIn,
  signOutCurrent,
  reauthenticateForDeletion,
  deleteCurrentAccount,
} = defaultAuthActions;

export const backendEnabled = () => readEnv(import.meta.env?.VITE_SOFRA_BACKEND_ENABLED, nodeEnv.VITE_SOFRA_BACKEND_ENABLED) === 'true';

export const ALLOWED_CALLABLE_FUNCTIONS = Object.freeze([
  'getPublicContent',
  'submitComment',
  'nightTable',
  'getAdminDashboard',
  'manageContent',
  'uploadArtwork',
  'getArtwork',
  'generateEditorial',
  'manageMyData'
]);

function initializeBackend() {
  if (!backendEnabled()) throw Object.assign(new Error('BACKEND_DISABLED'), { code: 'functions/unavailable' });
  const siteKey = readEnv(import.meta.env?.VITE_FIREBASE_APPCHECK_SITE_KEY, nodeEnv.VITE_FIREBASE_APPCHECK_SITE_KEY);
  if (!siteKey) throw Object.assign(new Error('APPCHECK_NOT_CONFIGURED'), { code: 'functions/unavailable' });
  if (!backendPromise) {
    backendPromise = Promise.all([loadAuth(), import('firebase/app-check'), import('firebase/functions')])
      .then(([{ auth }, check, functions]) => {
        const appCheck = check.initializeAppCheck(auth.app, { provider: new check.ReCaptchaEnterpriseProvider(siteKey), isTokenAutoRefreshEnabled: true });
        return { appCheck, check, functions, instance: functions.getFunctions(auth.app, 'europe-west1') };
      }).catch(error => { backendPromise = undefined; throw error; });
  }
  return backendPromise;
}

// Let the SDK load Enterprise once. An attestation failure must stop the callable.
export async function callFunction(name, data) {
  if (!ALLOWED_CALLABLE_FUNCTIONS.includes(name)) throw new Error('UNKNOWN_OPERATION');
  const { appCheck, check, functions, instance } = await initializeBackend();
  verification ??= check.getToken(appCheck).finally(() => { verification = undefined; });
  await verification;
  const timeout = name === 'uploadArtwork' ? 120000 : 30000;
  return (await functions.httpsCallable(instance, name, { timeout })(data)).data;
}
