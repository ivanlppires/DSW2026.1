// ENDEREÇO DA API
// No seu computador o backend roda em http://localhost:3000.
// No servidor, o Nginx entrega o site e a API no MESMO endereço: a API fica em /api.
// (Não dá para deixar "localhost" fixo: no servidor, o localhost do navegador
//  é o computador de quem está visitando, não a VPS.)
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = local ? 'http://localhost:3000/api' : '/api';

const form = document.querySelector('#form-produto');
const lista = document.querySelector('#lista');
const mensagem = document.querySelector('#mensagem');
document.querySelector('#api').textContent = API;
document.querySelector('#docs').href = `${API}/docs/`;

const real = (valor) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

async function carregarProdutos() {
    try {
        const resposta = await fetch(`${API}/produtos`);
        const produtos = await resposta.json();
        lista.innerHTML = '';
        produtos.forEach(produto => {
            const li = document.createElement('li');
            // textContent, e não innerHTML: o site está na internet e qualquer um
            // pode cadastrar um "nome" com <script>. textContent mostra como texto.
            li.textContent = `${produto.nome} — ${real(produto.preco)} `;
            const botao = document.createElement('button');
            botao.textContent = 'Excluir';
            botao.addEventListener('click', () => excluirProduto(produto.id));
            li.append(botao);
            lista.append(li);
        });
    } catch (erro) {
        mensagem.textContent = 'Não consegui falar com a API. O backend está no ar?';
        console.error(erro);
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const resposta = await fetch(`${API}/produtos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: form.nome.value, preco: Number(form.preco.value) })
    });
    const dados = await resposta.json();
    mensagem.textContent = resposta.ok ? `"${dados.nome}" cadastrado!` : dados.message;
    if (resposta.ok) form.reset();
    carregarProdutos();
});

async function excluirProduto(id) {
    await fetch(`${API}/produtos/${id}`, { method: 'DELETE' });
    carregarProdutos();
}

carregarProdutos();
