// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from 'firebase/auth'


const firebaseConfig = {
  apiKey: "AIzaSyDa1RuWvl3ibJ4A5tWqdHQ8rHpxxFFFGDM",
  authDomain: "wtx-dev-94bea.firebaseapp.com",
  projectId: "wtx-dev-94bea",
  storageBucket: "wtx-dev-94bea.appspot.com",
  messagingSenderId: "543031460276",
  appId: "1:543031460276:web:7f18bb4526bda0184372e1",
  measurementId: "G-4376QF7NCM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()

export { auth, provider }