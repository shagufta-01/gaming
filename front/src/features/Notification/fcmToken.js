// // src/fcmToken.js
// import { messaging } from './firebase';
// import { getToken } from "firebase/messaging";

// export async function getFcmToken() {
//   try {
//     const permission = await Notification.requestPermission();
//     if (permission === 'granted') {
//       const token = await getToken(messaging, {
//         vapidKey: 'BJCBDYUxDawlmmR9iDIaE7YHaLVO17QMJ3KQyGfY3BIiKxOlYsKxsS0am-wy2ggRRYTx2mZcgmCi22hdJD-_pjA'
//       });
//       console.log("FCM Token:", token);

//       // Send token to your backend
//       await fetch('/api/save-token', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ token })
//       });
//     } else {
//       console.error("Notification permission denied.");
//     }
//   } catch (err) {
//     console.error("FCM token error:", err);
//   }
// }

import { messaging } from './firebase';
import { getToken } from "firebase/messaging";

export async function getFcmToken() {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const token = await getToken(messaging, {
         vapidKey: 'BJCBDYUxDawlmmR9iDIaE7YHaLVO17QMJ3KQyGfY3BIiKxOlYsKxsS0am-wy2ggRRYTx2mZcgmCi22hdJD-_pjA',
        serviceWorkerRegistration: await navigator.serviceWorker.register('/firebase-messaging-sw.js'),
      });

      console.log("FCM Token:", token);

      await fetch('https://backend.rkrun.com/api/save-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
    } else {
      console.error("Notification permission denied.");
    }
  } catch (err) {
    console.error("FCM token error:", err);
  }
}

