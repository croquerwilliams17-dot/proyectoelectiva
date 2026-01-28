import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signInWithRedirect, 
    getRedirectResult,
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    updateProfile,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { 
    getFirestore, collection, addDoc, getDocs, query, where, deleteDoc, doc, updateDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBITRWjnyq4sFk6y4ay_YwpL9fBKzgkqDw",
    authDomain: "registroylogueo-4f8a6.firebaseapp.com",
    projectId: "registroylogueo-4f8a6",
    storageBucket: "registroylogueo-4f8a6.firebasestorage.app",
    messagingSenderId: "811155568184",
    appId: "1:811155568184:web:965b6a4502b6543c6618cd"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

export { 
    auth, provider, db, 
    collection, addDoc, getDocs, query, where, deleteDoc, doc, updateDoc,
    signInWithPopup, signInWithRedirect, getRedirectResult, 
    createUserWithEmailAndPassword, signInWithEmailAndPassword, 
    updateProfile, signOut, 
    onAuthStateChanged
};