// Firebase Configuration
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// TODO: Replace with your Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyBQNFSr06Z4bisbOEEN_8adnjGgB-8LopU",
    authDomain: "openverse-870c3.firebaseapp.com",
    projectId: "openverse-870c3",
    storageBucket: "openverse-870c3.appspot.com",
    messagingSenderId: "647739756748",
    appId: "1:647739756748:web:337e24d3d00b7488b4f269",
    // If you have another appId or fields, replace above values accordingly.
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
