/**
 * server.js — Backend do Sistema de Enquete em Tempo Real
 * Utiliza Express + Socket.io para comunicação bidirecional
 */

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

// ─── Configuração do Socket.io ────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
  // Fallback para long-polling (necessário em ambientes serverless como Vercel)
  transports: ["websocket", "polling"],
});

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// ─── Estado Global da Enquete ─────────────────────────────────────────────────
// Em produção, substitua por um banco de dados (Redis, PostgreSQL, etc.)
const estadoEnquete = {
  pergunta: "Qual tecnologia você mais utiliza no trabalho atualmente?",
  opcoes: [
    { id: "react", texto: "React / Next.js", votos: 0 },
    { id: "vue", texto: "Vue / Nuxt.js", votos: 0 },
    { id: "angular", texto: "Angular", votos: 0 },
    { id: "svelte", texto: "Svelte / SvelteKit", votos: 0 },
  ],
  // Histórico dos últimos votos para o painel de atividade
  historicoVotos: [],
  totalVotos: 0,
};

// Controle de votos por sessão (evita votos duplicados)
const sessoesvotadas = new Set();

// ─── Rotas REST ───────────────────────────────────────────────────────────────

// Retorna o estado atual da enquete (para carregamento inicial)
app.get("/api/enquete", (req, res) => {
  res.json(estadoEnquete);
});

// Health check para deploys
app.get("/api/health", (req, res) => {
  res.json({ status: "online", timestamp: new Date().toISOString() });
});

// ─── Lógica de Votação (Socket.io) ───────────────────────────────────────────
io.on("connection", (socket) => {
  const totalConectados = io.engine.clientsCount;
  console.log(
    `[+] Usuário conectado: ${socket.id} | Total online: ${totalConectados}`
  );

  // Envia o estado atual para o novo cliente
  socket.emit("estado:inicial", {
    ...estadoEnquete,
    jaVotou: sessoesvotadas.has(socket.id),
    totalConectados,
  });

  // Notifica todos sobre o novo total de conectados
  io.emit("usuarios:atualizados", { totalConectados });

  // ── Recebe um novo voto ──────────────────────────────────────────────────
  socket.on("voto:novo", ({ opcaoId }) => {
    // Verifica se esta sessão já votou
    if (sessoesvotadas.has(socket.id)) {
      socket.emit("voto:erro", {
        mensagem: "Você já registrou seu voto nesta sessão.",
      });
      return;
    }

    // Valida se a opção existe
    const opcao = estadoEnquete.opcoes.find((o) => o.id === opcaoId);
    if (!opcao) {
      socket.emit("voto:erro", { mensagem: "Opção de voto inválida." });
      return;
    }

    // Registra o voto
    opcao.votos += 1;
    estadoEnquete.totalVotos += 1;
    sessoesvotadas.add(socket.id);

    // Adiciona ao histórico (mantém apenas os últimos 20)
    const registroVoto = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      opcaoId,
      opcaoTexto: opcao.texto,
      horario: new Date().toISOString(),
    };

    estadoEnquete.historicoVotos = [
      registroVoto,
      ...estadoEnquete.historicoVotos.slice(0, 19),
    ];

    console.log(
      `[VOTO] Opção: "${opcao.texto}" | Total: ${estadoEnquete.totalVotos}`
    );

    // Transmite a atualização para TODOS os clientes conectados
    io.emit("enquete:atualizada", {
      opcoes: estadoEnquete.opcoes,
      totalVotos: estadoEnquete.totalVotos,
      ultimoVoto: registroVoto,
      historicoVotos: estadoEnquete.historicoVotos,
    });

    // Confirma o voto para quem votou
    socket.emit("voto:confirmado", { opcaoId });
  });

  // ── Desconexão ───────────────────────────────────────────────────────────
  socket.on("disconnect", () => {
    const totalConectados = io.engine.clientsCount;
    console.log(
      `[-] Usuário desconectado: ${socket.id} | Total online: ${totalConectados}`
    );
    io.emit("usuarios:atualizados", { totalConectados });
  });
});

// ─── Inicialização do Servidor ────────────────────────────────────────────────
const PORTA = process.env.PORT || 3001;
httpServer.listen(PORTA, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORTA}`);
  console.log(`📡 Socket.io aguardando conexões...\n`);
});

export default app;
