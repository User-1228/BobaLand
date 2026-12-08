// Firebase Configuration (kept separate from gameplay logic)
// Uses Firebase JS SDK v10 compat libraries loaded in index.html

const firebaseConfig = {
  apiKey: "AIzaSyBJBiB3ag70JJ2R0sBJiJ79zrj7E3H36XU",
  authDomain: "bobaland-ee13f.firebaseapp.com",
  databaseURL: "https://bobaland-ee13f-default-rtdb.firebaseio.com",
  projectId: "bobaland-ee13f",
  storageBucket: "bobaland-ee13f.firebasestorage.app",
  messagingSenderId: "828123765628",
  appId: "1:828123765628:web:52e6233c224a2ce5ff62f9",
  measurementId: "G-6DFYT8RGB6"
};

window.FIREBASE_INIT_ERROR = null;

if (typeof firebase === 'undefined') {
  window.FIREBASE_INIT_ERROR = 'Firebase SDK scripts failed to load (check network or ad-blocker).';
  if (typeof console !== 'undefined') console.error(window.FIREBASE_INIT_ERROR);
} else if (!firebase.apps.length) {
  try {
    firebase.initializeApp(firebaseConfig);
  } catch (err) {
    window.FIREBASE_INIT_ERROR = `Firebase initialization failed: ${err && err.message ? err.message : err}`;
    if (typeof console !== 'undefined') console.error(window.FIREBASE_INIT_ERROR, err);
  }
}
