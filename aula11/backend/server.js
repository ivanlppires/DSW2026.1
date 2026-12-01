import express from 'express';
import cors from 'cors';
import { checkToken } from './firebase/firebase.js'; 
const app = express();
app.use(cors());
const aluno = [
    { id: 1, nome: 'João', email: 'joao@email.com' },
    { id: 2, nome: 'Maria', email: 'maria@email.com' },
    { id: 3, nome: 'Pedro', email: 'pedro@email.com' },
];

app.get('/alunos', checkToken, (req, res) => {
    res.json(aluno);
});


app.listen(3000, () => {
    console.log('Server is running on port 3000');
});