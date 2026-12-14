// import React, { useState, useEffect } from 'react';

// const RefreshWorkers = () => {
//   const [waitingWorker, setWaitingWorker] = useState(null);
//   const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);

//   useEffect(() => {
//     const handleUpdateWaiting = (event) => {
//       console.log('Update waiting event received', event);
//       setWaitingWorker(event.detail);
//       setIsUpdateAvailable(true);
//       localStorage.setItem('isUpdateAvailable', 'true');
//     };

//     const storedUpdateStatus = localStorage.getItem('isUpdateAvailable');
//     if (storedUpdateStatus === 'true') {
//       setIsUpdateAvailable(true);
//     }

//     window.addEventListener('serviceWorkerUpdateWaiting', handleUpdateWaiting);

//     return () => {
//       window.removeEventListener('serviceWorkerUpdateWaiting', handleUpdateWaiting);
//     };
//   }, []);

//   const updateServiceWorker = () => {
//     if (waitingWorker) {
//       waitingWorker.addEventListener('controlling', () => {
//         window.location.reload(true);
//       });

//       waitingWorker.postMessage({ type: 'SKIP_WAITING' });
//       setWaitingWorker(null);
//       setIsUpdateAvailable(false);
//       localStorage.removeItem('isUpdateAvailable');
//     }
//   };

//   return (
//     <>
//       {isUpdateAvailable && (
//         <div className="pwa-toast" role="alert">
//           <div className="message">
//             <span>New Update Available!</span>
//           </div>
//           <button onClick={updateServiceWorker}>Update</button>
//         </div>
//       )}
//     </>
//   );
// };

// export default RefreshWorkers;