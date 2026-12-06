/**
 * OpcaoVoto.jsx — Card individual de cada opção da enquete
 * Inclui barra de progresso animada, microinterações e estado de seleção
 */

import { Check } from "lucide-react";
import css from "./OpcaoVoto.module.css";

export function OpcaoVoto({
  opcao,
  porcentagem,
  jaVotou,
  selecionada,
  animando,
  onVotar,
  delay = 0,
}) {
  const desabilitado = jaVotou;

  return (
    <div
      className={[
        css.container,
        selecionada ? css.selecionado : "",
        desabilitado ? css.desabilitado : "",
        animando ? css.pulsando : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ animationDelay: `${delay}ms` }}
      onClick={() => !desabilitado && onVotar(opcao.id)}
      role="button"
      tabIndex={desabilitado ? -1 : 0}
      onKeyDown={(e) => e.key === "Enter" && !desabilitado && onVotar(opcao.id)}
      aria-label={`Votar em ${opcao.texto}`}
      aria-disabled={desabilitado}
    >
      {/* Barra de progresso animada no fundo */}
      <div
        className={css.barraFundo}
        style={{ transform: `scaleX(${porcentagem / 100})` }}
        aria-hidden="true"
      />

      {/* Conteúdo */}
      <div className={css.conteudo}>
        {/* Esquerda: checkbox + texto */}
        <div className={css.lado}>
          <div className={`${css.check} ${selecionada ? css.marcado : ""}`}>
            <Check size={11} strokeWidth={3} />
          </div>
          <span className={css.texto}>{opcao.texto}</span>
        </div>

        {/* Direita: porcentagem ou botão votar */}
        <div className={css.direita}>
          {jaVotou ? (
            <>
              <span className={css.badge}>{opcao.votos}v</span>
              <span className={css.porcentagem}>{porcentagem}%</span>
            </>
          ) : (
            <button className={css.botaoCta} tabIndex={-1} aria-hidden="true">
              Votar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
