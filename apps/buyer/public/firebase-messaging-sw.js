// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyAagqE8CkficJ-IU2gOkAB5Za4IHCIAUIE",
    authDomain: "worldtradex-40f14.firebaseapp.com",
    projectId: "worldtradex-40f14",
    storageBucket: "worldtradex-40f14.appspot.com",
    messagingSenderId: "877892767478",
    appId: "1:877892767478:web:c93753145ce7819670e6d7"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('Received background message ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/firebase-logo.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
