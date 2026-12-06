/**
 * App.jsx — Componente raiz da aplicação de Enquete em Tempo Real
 * Orquestra todos os subcomponentes e gerencia o estado global via hook
 */

import { useRef, useEffect } from "react";
import { AlertCircle, Wifi, WifiOff, Loader2 } from "lucide-react";

import { useEnquete } from "./hooks/useEnquete";
import { StatusBar } from "./components/StatusBar";
import { OpcaoVoto } from "./components/OpcaoVoto";
import { HistoricoVotos } from "./components/HistoricoVotos";

import "./styles/global.css";
import css from "./App.module.css";

export default function App() {
  const {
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
    jaVotou,
  } = useEnquete();

  // Referência para rolar o histórico para o topo quando novo voto chegar
  const historicoRef = useRef(null);
  useEffect(() => {
    if (ultimoVoto && historicoRef.current) {
      historicoRef.current.scrollTop = 0;
    }
  }, [ultimoVoto]);

  // ── Estados de carregamento / conexão ──────────────────────────────────
  if (estadoConexao === "conectando" || !enquete) {
    return (
      <div className={css.centralizador}>
        <div className={css.carregando}>
          <Loader2 size={22} className={css.spinner} />
          <p>conectando ao servidor...</p>
        </div>
      </div>
    );
  }

  if (estadoConexao === "desconectado") {
    return (
      <div className={css.centralizador}>
        <div className={css.erroConexao}>
          <WifiOff size={24} />
          <p>Sem conexão com o servidor.</p>
          <span>Reconectando automaticamente...</span>
        </div>
      </div>
    );
  }

  // ── Layout Principal ────────────────────────────────────────────────────
  return (
    <div className={css.pagina}>
      {/* Barra de status superior */}
      <StatusBar
        estadoConexao={estadoConexao}
        totalConectados={totalConectados}
        totalVotos={enquete.totalVotos}
      />

      {/* Conteúdo central */}
      <main className={css.main}>
        <div className={css.grid}>

          {/* ── Coluna principal: pergunta + opções ── */}
          <section className={css.colunaPrincipal}>
            {/* Cabeçalho da enquete */}
            <div className={css.cabecalho}>
              <span className={css.label}>
                <Wifi size={11} />
                enquete ao vivo
              </span>
              <h1 className={css.pergunta}>{enquete.pergunta}</h1>
              <p className={css.subtexto}>
                {jaVotou
                  ? "Seu voto foi registrado. Acompanhe os resultados em tempo real."
                  : "Selecione uma opção abaixo para registrar seu voto."}
              </p>
            </div>

            {/* Notificação de erro */}
            {erroVoto && (
              <div className={css.alerta}>
                <AlertCircle size={14} />
                {erroVoto}
              </div>
            )}

            {/* Lista de opções */}
            <div className={css.listaOpcoes}>
              {enquete.opcoes.map((opcao, idx) => (
                <OpcaoVoto
                  key={opcao.id}
                  opcao={opcao}
                  porcentagem={calcularPorcentagem(opcao.votos)}
                  jaVotou={jaVotou}
                  selecionada={opcaoVotada === opcao.id}
                  animando={opcaoAnimando === opcao.id}
                  onVotar={votar}
                  delay={idx * 70}
                />
              ))}
            </div>

            {/* Rodapé com total */}
            <div className={css.rodape}>
              <span className={css.totalLabel}>Total de votos</span>
              <span className={css.totalNumero}>{enquete.totalVotos}</span>
            </div>
          </section>

          {/* ── Coluna lateral: histórico ── */}
          <aside className={css.colunaLateral} ref={historicoRef}>
            <HistoricoVotos
              historico={historicoVotos}
              ultimoVotoId={ultimoVoto?.id}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
