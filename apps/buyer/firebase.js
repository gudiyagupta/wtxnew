// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'
import { getMessaging, getToken } from "firebase/messaging";
import { useEffect } from "react";


const firebaseConfig = {
  apiKey: "AIzaSyAagqE8CkficJ-IU2gOkAB5Za4IHCIAUIE",
  authDomain: "worldtradex-40f14.firebaseapp.com",
  projectId: "worldtradex-40f14",
  storageBucket: "worldtradex-40f14.appspot.com",
  messagingSenderId: "877892767478",
  appId: "1:877892767478:web:c93753145ce7819670e6d7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const appleProvider = new OAuthProvider('apple.com');

export { auth, provider, appleProvider ,getToken,messaging }