// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'


const firebaseConfig = {
  apiKey: "AIzaSyBc7fq1xJDzVO_yTzC3Af4SQAUZPKH2kmk",
  authDomain: "wtx-logistics.firebaseapp.com",
  projectId: "wtx-logistics",
  storageBucket: "wtx-logistics.appspot.com",
  messagingSenderId: "169499954120",
  appId: "1:169499954120:web:4a760b8f8188f2b3480efd"
};


// Initialize Firebase (reuse the existing app if it was already initialized,
// e.g. when this module is evaluated more than once during SSR/prerender —
// otherwise Firebase throws "duplicate-app").
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const appleProvider = new OAuthProvider('apple.com');

export { auth, provider, appleProvider }