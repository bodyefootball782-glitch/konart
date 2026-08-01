// Firebase App
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

// Firestore
import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Storage
import {
  getStorage
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// Authentication
import {
  getAuth
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBSMdNLIUSqbYOp2mkyoe0daf4MY660n1M",
  authDomain: "konart-880ef.firebaseapp.com",
  projectId: "konart-880ef",
storageBucket: "konart-880ef.appspot.com",
  messagingSenderId: "1005574828148",
  appId: "1:1005574828148:web:68e2fd008c53f1598e2121",
  measurementId: "G-QB3M5503LB"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, storage, auth };