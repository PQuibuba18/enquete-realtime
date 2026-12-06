/**
 * HistoricoVotos.jsx — Painel de atividade com os últimos votos registrados
 * Exibe opção votada + horário formatado + badge "novo" para o último voto
 */

import { BarChart2, CheckCircle } from "lucide-react";
import css from "./HistoricoVotos.module.css";

// Formata horário ISO → "HH:MM:SS"
function formatarHorario(isoString) {
  try {
    const data = new Date(isoString);
    return data.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "--:--:--";
  }
}

export function HistoricoVotos({ historico, ultimoVotoId }) {
  return (
    <div className={css.painel}>
      {/* Cabeçalho */}
      <div className={css.cabecalho}>
        <span className={css.titulo}>
          <BarChart2 size={12} />
          Atividade
        </span>
        <span className={css.contagem}>{historico.length} registros</span>
      </div>

      {/* Lista de votos */}
      {historico.length === 0 ? (
        <p className={css.vazio}>nenhum voto registrado ainda...</p>
      ) : (
        <ul className={css.lista}>
          {historico.map((voto, idx) => (
            <li key={voto.id} className={css.item}>
              {/* Ícone */}
              <div className={css.iconeOpcao}>
                <CheckCircle size={13} />
              </div>

              {/* Info */}
              <div className={css.info}>
                <div className={css.nomeOpcao}>{voto.opcaoTexto}</div>
                <div className={css.horario}>{formatarHorario(voto.horario)}</div>
              </div>

              {/* Badge "novo" para o voto mais recente */}
              {idx === 0 && voto.id === ultimoVotoId && (
                <span className={css.badgeNovo}>NOVO</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
