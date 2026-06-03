import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDT2YCoDSYREWSaXOQGPt-zNSwOAJjzJag",
  authDomain: "fojhymnal.firebaseapp.com",
  projectId: "fojhymnal",
  storageBucket: "fojhymnal.firebasestorage.app",
  messagingSenderId: "654173290822",
  appId: "1:654173290822:web:d19379b5516e1d3992e547",
  measurementId: "G-8J65WPG7EG",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
