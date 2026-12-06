# pulso.live — Sistema de Enquete em Tempo Real

Stack: **Node.js + Express + Socket.io** (backend) · **React + Vite** (frontend)

Leia com atenção
---

## Estrutura de Arquivos

```
enquete-realtime/
├── server.js               ← Backend: Express + Socket.io
├── package.json            ← Dependências do servidor
├── .env.example
├── .gitignore
└── client/                 ← Frontend: React + Vite
    ├── index.html
    ├── vite.config.js
    ├── package.json        ← Dependências do cliente
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.module.css
        ├── hooks/
        │   └── useEnquete.js       ← Toda a lógica de Socket.io
        ├── components/
        │   ├── StatusBar.jsx       ← Barra de status superior
        │   ├── StatusBar.module.css
        │   ├── OpcaoVoto.jsx       ← Card de cada opção
        │   ├── OpcaoVoto.module.css
        │   ├── HistoricoVotos.jsx  ← Painel de atividade
        │   └── HistoricoVotos.module.css
        └── styles/
            └── global.css          ← Tokens de design, animações
```

---

## Rodando Localmente (VS Code)

### Pré-requisitos
- Node.js **≥ 18** instalado
- Terminal integrado do VS Code (`Ctrl+`` `)

### Passo 1 — Clone ou copie os arquivos

Se estiver usando Git:
```bash
git clone <seu-repositorio>
cd enquete-realtime
```

Ou simplesmente crie a pasta `enquete-realtime/` e coloque todos os arquivos conforme a estrutura acima.

---

### Passo 2 — Instale as dependências

Abra **dois terminais** no VS Code (ou use `Split Terminal`).

**Terminal 1 — Backend:**
```bash
cd enquete-realtime
npm install
```

**Terminal 2 — Frontend:**
```bash
cd enquete-realtime/client
npm install
```

---

### Passo 3 — Configure as variáveis de ambiente

**Backend:**
```bash
# Na raiz do projeto
cp .env.example .env
# O arquivo .env já vem configurado para desenvolvimento — não precisa editar
```

**Frontend:**
```bash
# Dentro de /client
cp .env.example .env
# O VITE_SERVER_URL padrão é http://localhost:3001
```

---

### Passo 4 — Inicie os servidores

**Terminal 1 — Backend (porta 3001):**
```bash
cd enquete-realtime
npm run dev:server
```
Você verá: `🚀 Servidor rodando em http://localhost:3001`

**Terminal 2 — Frontend (porta 5173):**
```bash
cd enquete-realtime/client
npm run dev
```
Você verá: `➜ Local: http://localhost:5173`

---

### Passo 5 — Teste em tempo real

1. Abra `http://localhost:5173` no **Chrome**
2. Abra `http://localhost:5173` em outra **aba ou janela**
3. Vote em uma aba → veja o gráfico atualizar instantaneamente na outra ✅

---

## Deploy em Produção

> ⚠️ **Atenção Vercel:** A Vercel usa infraestrutura **serverless**, onde WebSockets persistentes não funcionam nativamente. Há duas estratégias:

---

### Estratégia A — Railway (Recomendada para WebSocket real)

O **Railway** suporta servidores Node.js com WebSocket nativo. É a opção mais simples.

**1. Backend no Railway:**
```bash
# Instale o CLI do Railway
npm install -g @railway/cli

# Login e deploy
railway login
railway init
railway up
```

Copie a URL gerada (ex: `https://enquete-abc.railway.app`).

**2. Frontend na Vercel:**

No arquivo `client/.env.production`:
```
VITE_SERVER_URL=https://enquete-abc.railway.app
```

Deploy do frontend:
```bash
cd client
npm run build
# Faça upload da pasta /dist na Vercel via dashboard ou CLI:
npx vercel --prod
```

---

### Estratégia B — Vercel com Long Polling (Socket.io adaptado)

O Socket.io **já inclui fallback para long polling** automaticamente. Para funcionar na Vercel como função serverless, crie o arquivo `api/socket.js`:

```js
// api/socket.js — Adapter para Vercel Serverless
import { Server } from "socket.io";

// Importa a lógica do server.js adaptada
let io;

export default function handler(req, res) {
  if (!res.socket.server.io) {
    io = new Server(res.socket.server, {
      path: "/api/socket",
      transports: ["polling"], // WebSocket não funciona em serverless
      cors: { origin: "*" },
    });

    // Cole aqui a lógica dos eventos do server.js
    io.on("connection", (socket) => {
      // ... mesma lógica do server.js
    });

    res.socket.server.io = io;
  }
  res.end();
}
```

> 💡 Para projetos maiores com Vercel + WebSocket real, considere o **Pusher** (serviço gerenciado de WebSocket) ou o **Ably** como alternativa ao Socket.io.

---

## Variáveis de Ambiente em Produção

| Arquivo | Variável | Valor |
|---|---|---|
| `.env` (backend) | `PORT` | Definido pelo host automaticamente |
| `.env` (backend) | `CLIENT_URL` | URL do seu frontend em produção |
| `client/.env` (frontend) | `VITE_SERVER_URL` | URL do seu backend em produção |

---

## Personalizar a Enquete

Para trocar a pergunta e as opções, edite o objeto `estadoEnquete` no início do `server.js`:

```js
const estadoEnquete = {
  pergunta: "Qual é o seu framework favorito?",
  opcoes: [
    { id: "react", texto: "React", votos: 0 },
    { id: "vue", texto: "Vue", votos: 0 },
    { id: "svelte", texto: "Svelte", votos: 0 },
    // Adicione ou remova opções livremente
  ],
  historicoVotos: [],
  totalVotos: 0,
};
```

---

## Scripts Disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev:server` | Inicia o backend com hot-reload |
| `npm run dev:client` | Inicia o frontend Vite |
| `npm run dev` | Inicia ambos simultaneamente (requer `concurrently`) |
| `npm run build` | Compila o frontend para produção |
| `npm start` | Inicia o backend em modo produção |
