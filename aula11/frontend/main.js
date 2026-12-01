/* *** LOGIN **** */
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
const divLogado = document.querySelector('#logado');
const btnGoogle = document.querySelector('#google');
const user = { name: '', email: '', accessToken: '', image:'' };
btnGoogle.addEventListener('click', async () => {
    try {
        const result = await signInWithPopup(auth, new GoogleAuthProvider());
        const data = await result.user;
        user.name = data.displayName;
        user.email = data.email;
        user.accessToken = data.accessToken;
        user.image = data.photoURL;
        divLogado.style.display = 'block';
        document.querySelector('#username').innerHTML =  `<img src="${user.image}" width="30" height="30" style="border-radius: 50%;"> `;
        document.querySelector('#username').innerHTML += user.name;
    } catch (error) {
        console.log(error);
    }
})

/* **** BUSCAR DADOS AUTENTICADOS **** */
const listaAlunos = document.querySelector('#alunos');
const btnAlunos = document.querySelector('#verAlunos');
btnAlunos.addEventListener('click', async () => {
    const result = await fetch('http://localhost:3000/alunos', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${user.accessToken}`
        }
    });
    const data = await result.json();
    listaAlunos.innerHTML = '';
    data.forEach(aluno => {
        listaAlunos.innerHTML += `<li>${aluno.nome} - ${aluno.email}</li>`;
    });
});