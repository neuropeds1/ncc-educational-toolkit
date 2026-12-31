/*
  FIREBASE CONFIG: the one place to paste the web app config
  (Firebase console > Project settings > General > Your apps > Web app > SDK setup: "Config").
  This is not a secret: it is meant to sit in public web pages. Firestore security rules
  (firebase/firestore.rules) are what protect the data.
  While this is null, the toolkit uses the content bundled in content/*.js and the counter is off.
*/
window.NCC_FIREBASE = null;
/* Example:
window.NCC_FIREBASE = {
  apiKey: "...",
  authDomain: "ncc-educational-toolkit.firebaseapp.com",
  projectId: "ncc-educational-toolkit",
  storageBucket: "ncc-educational-toolkit.firebasestorage.app",
  messagingSenderId: "...",
  appId: "..."
};
*/
