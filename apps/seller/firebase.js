// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'


const firebaseConfig = {
  apiKey: "AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4",
  authDomain: "wtx-dev.firebaseapp.com",
  projectId: "wtx-dev",
  storageBucket: "wtx-dev.appspot.com",
  messagingSenderId: "354920912153",
  appId: "1:354920912153:web:16594bcc89165af4e0a188",
  measurementId: "G-VMGGL1DC44"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const messaging = getMessaging(app);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const appleProvider = new OAuthProvider('apple.com');

export { auth, provider, appleProvider }