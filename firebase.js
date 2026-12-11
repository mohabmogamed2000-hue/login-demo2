// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAVXzfGwJ9FlUFw5nUJ4StnCpigMKnSbfQ",
  authDomain: "login-68f34.firebaseapp.com",
  projectId: "login-68f34",
  storageBucket: "login-68f34.firebasestorage.app",
  messagingSenderId: "165768315574",
  appId: "1:165768315574:web:7c2edac9d8955212b99c17",
  measurementId: "G-74T7EFM1QN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
