import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAhDJk8hBekOhB1HRlxKY6D_5tKssWtHKg",
  authDomain: "sse3308week6-381e5.firebaseapp.com",
  projectId: "sse3308week6-381e5",
  storageBucket: "sse3308week6-381e5.firebasestorage.app",
  messagingSenderId: "584746789474",
  appId: "1:584746789474:web:8b18a89561a891d01eff3b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
