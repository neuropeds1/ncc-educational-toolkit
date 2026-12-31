/*
  FIREBASE CONFIG: the one place for the web app config
  (Firebase console > Project settings > General > Your apps > Web app > Config).
  This is not a secret: it is meant to sit in public web pages. Firestore security rules
  (firebase/firestore.rules) are what protect the data.
  If set to null, the toolkit falls back to the content bundled in content/*.js and the counter is off.
*/
window.NCC_FIREBASE = {
  apiKey: "AIzaSyACIVhNOjCXBbZopEdA5OCO1nCmbFnc2zA",
  authDomain: "ncc-educational-toolkit.firebaseapp.com",
  projectId: "ncc-educational-toolkit",
  storageBucket: "ncc-educational-toolkit.firebasestorage.app",
  messagingSenderId: "553342688062",
  appId: "1:553342688062:web:d6711f73bf4b35d3636a6f", measurementId: "G-G1FKEWEWWW"
};
