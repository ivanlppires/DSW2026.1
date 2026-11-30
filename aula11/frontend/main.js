import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

const firebaseConfig = {
    apiKey: "AIzaSyAmHMWLjA3sB59BcxwFD-AMSuVMkJXEhXI",
    authDomain: "dsw20262.firebaseapp.com",
    projectId: "dsw20262",
    storageBucket: "dsw20262.firebasestorage.app",
    messagingSenderId: "215865145358",
    appId: "1:215865145358:web:7c1d9b81baad72217fe45f"
};
const app = initializeApp(firebaseConfig);

const btnGoogle = document.querySelector('#google');

btnGoogle.addEventListener('click', async () => {
    const result = await app.auth().signInWithPopup(new app.auth.GoogleAuthProvider());
    console.log(result);    
})
