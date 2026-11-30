import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


const firebaseConfig = {
    apiKey: "AIzaSyAmHMWLjA3sB59BcxwFD-AMSuVMkJXEhXI",
    authDomain: "dsw20262.firebaseapp.com",
    projectId: "dsw20262",
    storageBucket: "dsw20262.firebasestorage.app",
    messagingSenderId: "215865145358",
    appId: "1:215865145358:web:7c1d9b81baad72217fe45f"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);


const btnGoogle = document.querySelector('#google');

btnGoogle.addEventListener('click', async () => {
    alert('chamando o login do Google');
    const result = await signInWithPopup(auth, new GoogleAuthProvider());
    console.log(result);    
})
