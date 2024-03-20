// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from 'firebase/auth'


const firebaseConfig = {
    apiKey: "AIzaSyCeA02fQ1dCwPNkt2l2uqTiFkVkBEk2o0w",
    authDomain: "wtx-web.firebaseapp.com",
    projectId: "wtx-web",
    storageBucket: "wtx-web.appspot.com",
    messagingSenderId: "478053147509",
    appId: "1:478053147509:web:9d1199ac115afd70e4693c",
    measurementId: "G-Y97CCNPRGX"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()

export { auth, provider }