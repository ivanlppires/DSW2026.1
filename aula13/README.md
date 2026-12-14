# Aula 13 — Deploy: frontend e backend no ar

Até agora tudo rodava no seu computador (`localhost`).
**Deploy** é colocar o projeto num servidor ligado 24 horas, com um endereço que qualquer pessoa consegue abrir.

Vamos publicar a **API de produtos da aula 12** (com o Swagger) e um **frontend** que lista, cadastra e exclui produtos
numa **VPS**: um computador alugado (aqui, na Contabo), com Ubuntu, que a gente acessa pelo terminal.

Resultado: **https://dsw.ivanpires.dev**

## Como fica no servidor

```
                        ┌──────────────── VPS ─────────────────┐
navegador ──https────▶  │  Nginx (portas 80 e 443)             │
                        │    ├── /        → arquivos do frontend (/var/www/dsw)
                        │    └── /api/... → backend Node (porta 3010)
                        │                      ▲               │
                        │                 PM2 mantém vivo      │
                        └──────────────────────────────────────┘
```

| Ferramenta  | O que faz |
|-------------|-----------|
| **PM2**     | mantém o backend rodando: reinicia se ele cair e sobe sozinho quando o servidor liga |
| **Nginx**   | recebe quem chega pelo navegador: entrega o frontend e repassa o `/api` para o backend |
| **Certbot** | instala o certificado do **https** (o cadeado), de graça |

## Arquivos

```
aula13/
├── backend/
│   ├── server.js      → a API da aula 12, com as rotas em /api e a porta vinda do .env
│   ├── docs.js        → a documentação do Swagger (separada do server.js)
│   └── .env.example   → modelo do .env
├── frontend/          → HTML, CSS e JS puros (sem build)
└── deploy/
    └── nginx.conf     → a configuração do site no Nginx
```

## O que mudou no código para ir para produção

**1. Backend: a porta sai do código e vai para o `.env`**

```js
import 'dotenv/config';
const PORT = process.env.PORT || 3000;
```

No servidor, outras aplicações já usam a porta 3000. Cada lugar tem o seu `.env`, e o `.env` não vai para o git.

**2. Backend: todas as rotas começam com `/api`**

```js
const router = express.Router();
router.get('/produtos', ...);
app.use('/api', router);      // GET /api/produtos, /api/docs/ ...
```

No servidor, o site e a API ficam no **mesmo endereço**. O `/api` é o que separa um do outro.

**3. Frontend: o endereço da API deixa de ser fixo**

```js
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = local ? 'http://localhost:3000/api' : '/api';
```

No servidor não existe `localhost:3000` para quem está acessando de casa:
o `localhost` do navegador é o computador **do visitante**.

> E o `textContent` no lugar do `innerHTML` na lista: o site vai para a internet, e qualquer pessoa pode
> cadastrar um produto chamado `<img src=x onerror=alert(1)>`. Com `textContent`, isso aparece como texto.

### Rodando no seu computador

```bash
cd backend
npm install
cp .env.example .env      # no Windows: copy .env.example .env
npm run dev               # http://localhost:3000/api/produtos e http://localhost:3000/api/docs/
```

Abra o `frontend/index.html` com o Live Server.

---

# Passo a passo do deploy

Nos comandos abaixo, troque `dsw.ivanpires.dev` pelo seu domínio, `/var/www/dsw` pela sua pasta e `3010` por uma porta livre no seu servidor.

## 0. Preparar a VPS (uma vez só)

> Na VPS usada em aula isso já estava feito, só faltava o domínio. Numa VPS nova (Ubuntu), você faz uma vez.

**Apontar o domínio.** No painel onde você comprou o domínio, crie um registro do tipo **A**:

| Tipo | Nome  | Valor           |
|------|-------|-----------------|
| A    | `dsw` | o IP da sua VPS |

Para conferir (tem que aparecer o IP): `ping dsw.ivanpires.dev`

**Instalar os programas:**

```bash
ssh root@IP_DA_VPS

apt update
apt install -y nginx git

# Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

# PM2 e Certbot
npm install -g pm2
apt install -y certbot python3-certbot-nginx

# Firewall: só SSH (22) e o site (80 e 443) ficam abertos
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

Assim a porta 3010 do backend não fica exposta na internet. Só o Nginx fala com ela.

> No mercado: crie um usuário seu (`adduser`), entre por chave SSH (`ssh-copy-id`) e desligue o login do root por senha.

## 1. Levar o código para o servidor

```bash
ssh root@dsw.ivanpires.dev

mkdir -p ~/apps && cd ~/apps
git clone https://github.com/ivanlppires/DSW2026.1.git dsw
cd dsw/aula13
```

## 2. Subir o backend com o PM2

```bash
cd ~/apps/dsw/aula13/backend
npm ci --omit=dev          # instala exatamente o package-lock, sem o nodemon
cp .env.example .env
nano .env                  # PORT=3010   (Ctrl+O salva, Ctrl+X sai)

pm2 start server.js --name dsw-api
pm2 status                 # tem que estar "online"
pm2 logs dsw-api           # Ctrl+C sai
curl http://localhost:3010/api/     # {"status":"API no ar","produtos":3}
```

**Por que não `node server.js`?** Pegue o `pid` no `pm2 status` e mate o processo:

```bash
kill -9 NUMERO_DO_PID
pm2 status       # online de novo, outro pid, e a coluna ↺ (reinícios) aumentou
```

Para o PM2 subir junto com o servidor:

```bash
pm2 save         # guarda a lista de processos
pm2 startup      # só na primeira vez da VPS: mostra um comando, copie e rode
```

## 3. Publicar o frontend

Aqui **não tem build**: HTML, CSS e JS já são o que o navegador entende. É só copiar para a pasta que o Nginx vai servir.

```bash
mkdir -p /var/www/dsw
cp -r ~/apps/dsw/aula13/frontend/* /var/www/dsw/
ls /var/www/dsw            # index.html  main.css  main.js
```

> Por que copiar e não apontar o Nginx direto para `~/apps`? O Nginx roda com o usuário `www-data`,
> que não tem permissão para ler a pasta `/root`. Resultado: **403 Forbidden**.

## 4. Configurar o Nginx

```bash
nano /etc/nginx/sites-available/dsw.ivanpires.dev     # cole o conteúdo de deploy/nginx.conf
```

```nginx
server {
    listen 80;
    server_name dsw.ivanpires.dev;

    root /var/www/dsw;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3010;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

| Trecho           | Significado |
|------------------|-------------|
| `server_name`    | para qual domínio esta configuração vale |
| `root`           | a pasta onde estão os arquivos do frontend |
| `location /api/` | o que começa com `/api/` é repassado para o backend |
| `proxy_pass`     | **sem** barra no final: `/api/produtos` chega no backend como `/api/produtos` |

Ative o site, **teste** e só então recarregue:

```bash
ln -s /etc/nginx/sites-available/dsw.ivanpires.dev /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

curl http://dsw.ivanpires.dev/api/      # {"status":"API no ar",...}
```

> Sempre `nginx -t` antes. E `reload`, não `restart`: no mesmo Nginx há outros sites,
> e um `restart` com erro derruba todos.

## 5. Ligar o https

```bash
certbot --nginx -d dsw.ivanpires.dev
cat /etc/nginx/sites-available/dsw.ivanpires.dev     # veja o que ele acrescentou
```

O Certbot pede o certificado, altera sozinho o arquivo do Nginx e renova automaticamente.
Domínios `.dev` só abrem com **https** no navegador; por isso o teste anterior foi pelo `curl`.

## 6. Testar

1. Abra **https://dsw.ivanpires.dev** no computador e no celular.
2. Cadastre um produto pelo celular e atualize a página no computador: os dois falam com a mesma API.
3. Abra **https://dsw.ivanpires.dev/api/docs/**: o Swagger, passando pelo Nginx.

## 7. Publicar uma alteração

Depois do `git push` no seu computador, no servidor:

```bash
cd ~/apps/dsw && git pull

# mudou o backend
cd ~/apps/dsw/aula13/backend
npm ci --omit=dev
pm2 restart dsw-api

# mudou o frontend
cp -r ~/apps/dsw/aula13/frontend/* /var/www/dsw/
```

> Repare: depois do `pm2 restart`, os produtos cadastrados somem. Os dados estão **em memória**.
> Para guardar de verdade, é preciso um banco (MySQL, como nas aulas 8 e 9) ou um arquivo.

---

## Comandos do PM2

| Comando                 | O que faz |
|-------------------------|-----------|
| `pm2 status`            | lista os processos |
| `pm2 logs dsw-api`      | mostra os logs ao vivo |
| `pm2 restart dsw-api`   | reinicia (depois de atualizar o código ou o `.env`) |
| `pm2 stop dsw-api`      | para, mas mantém na lista |
| `pm2 delete dsw-api`    | para e tira da lista |
| `pm2 save`              | guarda a lista atual para o próximo boot |

> Num servidor com outros projetos, **nunca** `pm2 kill` nem `pm2 delete all`.

## Deu erro?

| O que aparece | Causa mais provável | Como resolver |
|---------------|---------------------|---------------|
| **502 Bad Gateway** no `/api` | o backend não está rodando, ou a porta do `.env` é outra | `pm2 status`, `pm2 logs dsw-api` e conferir a porta do `proxy_pass` |
| PM2 mostra **errored** | erro no código ou dependência faltando | `pm2 logs dsw-api`; `npm ci --omit=dev` |
| A lista não carrega; o console (F12) mostra `localhost:3000` | o site foi aberto como `localhost`, ou o `main.js` está com o endereço fixo | conferir a constante `API` |
| **404** em `/api/produtos` | `proxy_pass` com barra no final (tirou o `/api`) | `proxy_pass http://127.0.0.1:3010;` |
| **403 Forbidden** | o Nginx não consegue ler a pasta | arquivos em `/var/www/dsw`? |
| Certbot falha | o domínio ainda não aponta para a VPS | conferir o registro A com `ping` |
| Mudei o código e nada mudou | faltou `pm2 restart` (backend) ou copiar de novo (frontend) | passo 7 |

## Exercício

1. Mude o preço do Liquidificador no `backend/server.js`, faça `git push` e publique a alteração (passo 7).
2. Rode `pm2 stop dsw-api` e atualize o site. O que aparece no console (F12)? E em `https://dsw.ivanpires.dev/api/`? Depois `pm2 start dsw-api`.
3. Coloque uma barra no final do `proxy_pass`, rode `nginx -t` e `systemctl reload nginx`. O que acontece com `/api/produtos`? Por quê? Desfaça.
