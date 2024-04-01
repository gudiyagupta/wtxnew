// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'


const firebaseConfig = {
  apiKey: "AIzaSyAH2au_p7ZmQVYpjhaQ_PjDD36HM7jeerk",
  authDomain: "wtxapps-7ad7d.firebaseapp.com",
  projectId: "wtxapps-7ad7d",
  storageBucket: "wtxapps-7ad7d.appspot.com",
  messagingSenderId: "608431094145",
  appId: "1:608431094145:web:8d768f1e624de7aba11080"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const appleProvider = new OAuthProvider('apple.com');

export { auth, provider, appleProvider }