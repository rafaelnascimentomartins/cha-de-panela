"use client";

import { useState } from "react";
import { X, Copy, Check, QrCode } from "lucide-react";
import { modalPixResource as resource } from "../../../core/resources/modal-pix.resource";
import { AdminConfiguracao } from "../../../core/entities/admin-configuracao";

interface ModalPixProps {
  isOpen: boolean;
  configuracao: AdminConfiguracao;
  onClose: () => void;
}

export function ModalPix({ isOpen, configuracao, onClose }: ModalPixProps) {
  const [copiado, setCopiado] = useState(false);

  if (!isOpen) return null;

  const manipularCopia = async () => {
    await navigator.clipboard.writeText(configuracao.chavePix);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4">
      <div className="bg-surface border border-border rounded-2xl max-w-sm w-full p-6 shadow-xl relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-ink-muted hover:text-ink cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-11 h-11 rounded-full bg-accent-soft text-accent flex items-center justify-center mx-auto mb-3">
          <QrCode className="w-5 h-5" />
        </div>

        <h2 className="text-xl font-semibold text-ink">
          {resource.titulo}
        </h2>
        <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
          {resource.subtitulo}
        </p>

        {configuracao.urlQrCodePix && (
          <div className="my-5 p-3 bg-white border border-border rounded-2xl inline-block shadow-2xs">
            <img
              src={configuracao.urlQrCodePix}
              alt="QR Code Pix"
              className="w-44 h-44 object-contain"
            />
          </div>
        )}

        <div className="bg-page/70 border border-border rounded-xl p-3 text-left mb-4">
          <span className="text-[11px] uppercase tracking-wider text-ink-muted font-medium">
            {resource.rotuloChave} ({configuracao.tipoChavePix})
          </span>
          <div className="flex items-center justify-between gap-2 mt-1">
            <code className="text-xs font-mono text-ink truncate">
              {configuracao.chavePix}
            </code>
            <button
              onClick={manipularCopia}
              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
            >
              {copiado ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  {resource.botaoCopiado}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {resource.botaoCopiar}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="text-xs text-ink-muted space-y-0.5">
          <p>
            <strong className="text-ink">
              {resource.rotuloFavorecido}:
            </strong>{" "}
            {configuracao.nomeFavorecidoPix}
          </p>
          <p>
            <strong className="text-ink">
              {resource.rotuloBanco}:
            </strong>{" "}
            {configuracao.bancoPix}
          </p>
        </div>
      </div>
    </div>
  );
}