// Give the service worker access to Firebase Messaging.
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyD8GhAvVZKaAjHotTJX4ELtFojLGQaENgk",
  authDomain: "we7-expense-tracker.firebaseapp.com",
  projectId: "we7-expense-tracker",
  storageBucket: "we7-expense-tracker.firebasestorage.app",
  messagingSenderId: "700792484630",
  appId: "1:700792484630:web:aeddd38512a8257d859637",
  measurementId: "G-T6MP7F1LGK"
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/pwa-192x192.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
