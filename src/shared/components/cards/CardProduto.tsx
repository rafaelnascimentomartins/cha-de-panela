"use client";

import { Gift, Check, Undo2, ShoppingBag } from "lucide-react";
import { siteResource } from "../../../core/resources/site";
import { Produto } from "../../../core/entities/produto";
import { useState } from "react";

interface CardProdutoProps {
  produto: Produto;
  currentVisitanteId?: string;
  onReservar: (produto: Produto) => void;
  onRemoverReserva: (produtoId: string) => void;
  onVerLinks: (produto: Produto) => void;
}

export function CardProduto({
  produto,
  currentVisitanteId,
  onReservar,
  onRemoverReserva,
  onVerLinks,
}: CardProdutoProps) {
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false);

  const isReserved = Boolean(produto.visitanteId);
  const isMine = Boolean(
    currentVisitanteId && produto.visitanteId === currentVisitanteId
  );
  const hasLinks = Boolean(produto.links && produto.links.length > 0);

  const precoFormatado = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(produto.preco);

  const handleUndoClick = () => {
    if (!confirmandoRemocao) {
      setConfirmandoRemocao(true);
      setTimeout(() => setConfirmandoRemocao(false), 3000);
      return;
    }

    setConfirmandoRemocao(false);
    onRemoverReserva(produto.id);
  };

  return (
    <article className="group bg-surface rounded-2xl border border-border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
      <div className="relative aspect-[4/3] w-full bg-white border-b border-border/60 overflow-hidden">
        <img
          src={produto.urlImagem}
          alt={produto.titulo}
          className={`w-full h-full object-contain p-3 transition-transform duration-300 ${
            isReserved && !isMine
              ? "opacity-45 grayscale"
              : "group-hover:scale-105"
          }`}
        />

        {isReserved && (
          <span
            className={`absolute top-3 right-3 text-white text-xs font-medium px-3 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-xs ${
              isMine ? "bg-primary" : "bg-ink/80"
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {isMine
              ? siteResource.rotulos.seloMinhaReserva
              : siteResource.rotulos.seloReservado}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-base font-semibold text-ink leading-snug">
          {produto.titulo}
        </h3>
        <p className="text-sm text-ink-muted mt-1.5 flex-1 line-clamp-2">
          {produto.descricao}
        </p>

        {isMine && hasLinks && (
          <button
            onClick={() => onVerLinks(produto)}
            className="mt-3 w-full py-2 px-3 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {siteResource.rotulos.botaoVerLinks}
          </button>
        )}

        <div className="mt-4 pt-4 border-t border-border/60 flex items-center justify-between gap-2">
          <span className="text-base font-bold text-ink">{precoFormatado}</span>

          {isMine ? (
            <button
              onClick={handleUndoClick}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 border transition-colors cursor-pointer ${
                confirmandoRemocao
                  ? "bg-danger text-white border-danger"
                  : "border-border text-ink-muted hover:text-danger hover:border-danger/40"
              }`}
            >
              <Undo2 className="w-4 h-4" />
              {confirmandoRemocao
                ? siteResource.rotulos.botaoConfirmarDesfazer
                : siteResource.rotulos.botaoDesfazer}
            </button>
          ) : (
            <button
              onClick={() => onReservar(produto)}
              disabled={isReserved}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition-colors ${
                isReserved
                  ? "bg-border/50 text-ink-muted cursor-not-allowed"
                  : "bg-primary hover:bg-primary-hover text-white cursor-pointer"
              }`}
            >
              <Gift className="w-4 h-4" />
              {isReserved
                ? siteResource.rotulos.botaoIndisponivel
                : siteResource.rotulos.botaoReservar}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}