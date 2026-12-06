/**
 * useEnquete.js — Hook customizado para gerenciar toda a lógica de Socket.io
 * Encapsula conexão, estado e eventos da enquete em tempo real
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { io } from "socket.io-client";

// URL do servidor — usa variável de ambiente em produção
const URL_SERVIDOR =
  import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

export function useEnquete() {
  const socketRef = useRef(null);

  const [estadoConexao, setEstadoConexao] = useState("conectando"); // conectando | conectado | desconectado
  const [enquete, setEnquete] = useState(null);
  const [opcaoVotada, setOpcaoVotada] = useState(null);
  const [totalConectados, setTotalConectados] = useState(0);
  const [ultimoVoto, setUltimoVoto] = useState(null);
  const [historicoVotos, setHistoricoVotos] = useState([]);
  const [erroVoto, setErroVoto] = useState(null);
  const [opcaoAnimando, setOpcaoAnimando] = useState(null); // para microinteração no voto recebido

  // ── Inicializa conexão Socket.io ─────────────────────────────────────────
  useEffect(() => {
    const socket = io(URL_SERVIDOR, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    // Recebe estado inicial ao conectar
    socket.on("estado:inicial", (dados) => {
      setEnquete({
        pergunta: dados.pergunta,
        opcoes: dados.opcoes,
        totalVotos: dados.totalVotos,
      });
      setHistoricoVotos(dados.historicoVotos || []);
      setTotalConectados(dados.totalConectados);
      if (dados.jaVotou) {
        // Recupera opção votada do sessionStorage
        const salvo = sessionStorage.getItem("opcaoVotada");
        if (salvo) setOpcaoVotada(salvo);
      }
      setEstadoConexao("conectado");
    });

    // Recebe atualizações de votos em tempo real
    socket.on("enquete:atualizada", (dados) => {
      setEnquete((prev) => ({
        ...prev,
        opcoes: dados.opcoes,
        totalVotos: dados.totalVotos,
      }));
      setUltimoVoto(dados.ultimoVoto);
      setHistoricoVotos(dados.historicoVotos);

      // Aciona animação na opção que recebeu voto
      setOpcaoAnimando(dados.ultimoVoto.opcaoId);
      setTimeout(() => setOpcaoAnimando(null), 600);
    });

    // Confirma voto do usuário atual
    socket.on("voto:confirmado", ({ opcaoId }) => {
      setOpcaoVotada(opcaoId);
      sessionStorage.setItem("opcaoVotada", opcaoId);
    });

    // Erro ao votar
    socket.on("voto:erro", ({ mensagem }) => {
      setErroVoto(mensagem);
      setTimeout(() => setErroVoto(null), 3000);
    });

    // Atualiza total de usuários online
    socket.on("usuarios:atualizados", ({ totalConectados }) => {
      setTotalConectados(totalConectados);
    });

    // Gerencia estados de conexão
    socket.on("connect", () => setEstadoConexao("conectado"));
    socket.on("disconnect", () => setEstadoConexao("desconectado"));
    socket.on("connect_error", () => setEstadoConexao("desconectado"));

    return () => {
      socket.disconnect();
    };
  }, []);

  // ── Função para emitir voto ──────────────────────────────────────────────
  const votar = useCallback((opcaoId) => {
    if (!socketRef.current || opcaoVotada) return;
    socketRef.current.emit("voto:novo", { opcaoId });
  }, [opcaoVotada]);

  // ── Calcula porcentagem de cada opção ────────────────────────────────────
  const calcularPorcentagem = useCallback(
    (votos) => {
      if (!enquete?.totalVotos || enquete.totalVotos === 0) return 0;
      return Math.round((votos / enquete.totalVotos) * 100);
    },
    [enquete?.totalVotos]
  );

  return {
    estadoConexao,
    enquete,
    opcaoVotada,
    totalConectados,
    ultimoVoto,
    historicoVotos,
    erroVoto,
    opcaoAnimando,
    votar,
    calcularPorcentagem,
    jaVotou: !!opcaoVotada,
  };
}
