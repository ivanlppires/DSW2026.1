import 'dotenv/config'; // lê o arquivo .env, se ele existir
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import documentacao from './docs.js';

const app = express();
app.use(cors());         // no seu computador o frontend roda em outra porta (Live Server)
app.use(express.json()); // converte o corpo da requisição para JSON

// A porta vem do .env, que NÃO vai para o git: cada lugar tem o seu.
// No seu computador fica 3000; no servidor, a porta que estiver livre lá.
const PORT = process.env.PORT || 3000;

// Em produção a API fica no mesmo endereço do site, debaixo de /api.
// Por isso todas as rotas começam com /api (aqui e no seu computador).
const router = express.Router();

// Dados em memória: reiniciou o servidor, a lista volta a ser esta.
const produtos = [
    { id: 1, nome: 'Liquidificador', preco: 10.99 },
    { id: 2, nome: 'Batedeira', preco: 19.99 },
    { id: 3, nome: 'Ferro de passar', preco: 5.49 }
];
let proximoId = 4;
const LIMITE = 50; // API aberta na internet: não deixa a lista crescer sem fim

// Rota simples para testar se a API está no ar
router.get('/', (req, res) => {
    res.json({ status: 'API no ar', produtos: produtos.length });
});

/* #### CRUD PRODUTOS #### */
router.get('/produtos', (req, res) => {
    res.json(produtos);
});

router.get('/produtos/:id', (req, res) => {
    const produto = produtos.find(p => p.id === parseInt(req.params.id));
    if (!produto) return res.status(404).json({ message: 'Produto não encontrado' });
    res.json(produto);
});

const validar = (body) => {
    const nome = String(body?.nome ?? '').trim();
    const preco = Number(body?.preco);
    if (!nome || nome.length > 60 || !Number.isFinite(preco) || preco < 0) return null;
    return { nome, preco };
};

router.post('/produtos', (req, res) => {
    const dados = validar(req.body);
    if (!dados) return res.status(400).json({ message: 'Nome (até 60 letras) e preço são obrigatórios' });
    if (produtos.length >= LIMITE) return res.status(409).json({ message: 'Lista cheia: apague algum produto' });
    const novoProduto = { id: proximoId++, ...dados };
    produtos.push(novoProduto);
    res.status(201).json(novoProduto);
});

router.put('/produtos/:id', (req, res) => {
    const produto = produtos.find(p => p.id === parseInt(req.params.id));
    if (!produto) return res.status(404).json({ message: 'Produto não encontrado' });
    const dados = validar(req.body);
    if (!dados) return res.status(400).json({ message: 'Nome (até 60 letras) e preço são obrigatórios' });
    Object.assign(produto, dados);
    res.json(produto);
});

router.delete('/produtos/:id', (req, res) => {
    const index = produtos.findIndex(p => p.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ message: 'Produto não encontrado' });
    produtos.splice(index, 1);
    res.status(204).send();
});

// Documentação (Swagger, da aula 12): /api/docs/
router.use('/docs', swaggerUi.serve, swaggerUi.setup(documentacao));

app.use('/api', router);

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
