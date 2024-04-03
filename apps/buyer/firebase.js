// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'


const firebaseConfig = {
  apiKey: "AIzaSyCn4_C045E7LXy9ST4Z5Fw7kLh93lFHEC8",
  authDomain: "wtx-buyer-6d3fe.firebaseapp.com",
  projectId: "wtx-buyer-6d3fe",
  storageBucket: "wtx-buyer-6d3fe.appspot.com",
  messagingSenderId: "184370609123",
  appId: "1:184370609123:web:49cf1fb65e17f13396bed6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const appleProvider = new OAuthProvider('apple.com');

export { auth, provider, appleProvider }