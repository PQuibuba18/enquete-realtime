/**
 * StatusBar.jsx — Barra superior com status de conexão e usuários online
 */

import { Activity, Radio, Users } from "lucide-react";
import css from "./StatusBar.module.css";

export function StatusBar({ estadoConexao, totalConectados, totalVotos }) {
  const conectado = estadoConexao === "conectado";

  return (
    <header className={css.barra}>
      <div className={css.logo}>
        <Radio className={css.logoIcone} size={16} />
        pulso<span style={{ color: "var(--cor-texto-mudo)" }}>.live</span>
      </div>

      <div className={css.indicadores}>
        {/* Total de votos */}
        <div className={css.chip}>
          <Activity size={11} />
          {totalVotos ?? 0} votos
        </div>

        {/* Usuários online */}
        <div className={`${css.chip} ${conectado ? css.chipOnline : ""}`}>
          <span
            className={`${css.pontinho} ${conectado ? css.online : ""}`}
          />
          {conectado
            ? `${totalConectados} online`
            : estadoConexao === "conectando"
            ? "conectando..."
            : "sem conexão"}
        </div>
      </div>
    </header>
  );
}
