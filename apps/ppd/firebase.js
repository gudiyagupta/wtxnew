// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'


const firebaseConfig = {
  apiKey: "AIzaSyBWKcZo3wdnJl6Ghaxy8756CTPodyiFM0k",
  authDomain: "wtx-ppd.firebaseapp.com",
  projectId: "wtx-ppd",
  storageBucket: "wtx-ppd.appspot.com",
  messagingSenderId: "599573114017",
  appId: "1:599573114017:web:f3f3b744702d1a2e5b94e0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const appleProvider = new OAuthProvider('apple.com');

export { auth, provider, appleProvider }