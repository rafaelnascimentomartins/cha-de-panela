"use client";

import { Visitante } from "../../../core/entities/visitante";
import { Produto } from "../../../core/entities/produto";
import { reservaModalResource } from "../../../core/resources/reserva-modal.resource";
import { siteResource } from "../../../core/resources/site";
import { CheckCircle2, ExternalLink, Heart, X } from "lucide-react";
import { useState } from "react";

interface ModalReservaProps {
  produto: Produto | null;
  visitante: Visitante | null;
  initialShowLinks?: boolean;
  onClose: () => void;
  onLogin: (nome: string, telefone: string) => Promise<void>;
  onConfirm: (produtoId: string, mensagem: string) => Promise<boolean>;
}

export function ModalReserva({
  produto,
  visitante,
  initialShowLinks = false,
  onClose,
  onLogin,
  onConfirm,
}: ModalReservaProps) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!produto) return null;

  const { identificacao, confirmacao, sucesso } = reservaModalResource;
  const showSuccessStep = confirmed || initialShowLinks;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim() || !telefone.trim()) return;

    await onLogin(nome.trim(), telefone.trim());
  };

  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const sucesso = await onConfirm(produto.id, mensagem.trim());
    setIsSubmitting(false);

    if (sucesso) {
      setConfirmed(true);
    }
  };

  const handleClose = () => {
    setMensagem("");
    setConfirmed(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4">
      <div className="bg-surface border border-border rounded-2xl max-w-md w-full p-6 shadow-xl relative">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-ink-muted hover:text-ink cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ETAPA 1: Login simples */}
        {!visitante && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-ink">
                {identificacao.titulo}
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                {identificacao.subtitulo(produto.titulo)}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                {identificacao.rotuloNome}
              </label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={identificacao.placeholderNome}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                {identificacao.rotuloTelefone}
              </label>
              <input
                type="tel"
                required
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder={identificacao.placeholderTelefone}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
            >
              {identificacao.botaoEnviar}
            </button>
          </form>
        )}

        {/* ETAPA 2: Confirmar reserva + mensagem */}
        {visitante && !showSuccessStep && (
          <form onSubmit={handleReserveSubmit} className="space-y-4">
            <div>
              <span className="text-xs font-medium text-primary uppercase tracking-wider">
                {siteResource.autenticacao.saudacao(visitante.nome)}
              </span>
              <h2 className="text-xl font-semibold text-ink mt-1">
                {confirmacao.titulo}
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                {confirmacao.subtitulo(produto.titulo)}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                {confirmacao.rotuloMensagem}
              </label>
              <textarea
                rows={3}
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder={confirmacao.placeholderMensagem}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4" />
              {confirmacao.botaoEnviar}
            </button>
          </form>
        )}

        {/* ETAPA 3: Sucesso + Links */}
        {visitante && showSuccessStep && (
          <div className="text-center space-y-4 py-2">
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
            <div>
              <h2 className="text-xl font-semibold text-ink">
                {sucesso.titulo}
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                {sucesso.subtitulo(visitante.nome)}
              </p>
            </div>

            {produto.links && produto.links.length > 0 && (
              <div className="space-y-2 pt-2">
                {produto.links.map((link, index) => (
                  <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-border hover:border-primary hover:bg-page text-sm font-medium text-ink transition-colors"
                  >
                    <span>
                      {sucesso.prefixoLink} {link.tipo}
                    </span>
                    <ExternalLink className="w-4 h-4 text-primary" />
                  </a>
                ))}
              </div>
            )}

            <button
              onClick={handleClose}
              className="w-full mt-2 bg-border/60 hover:bg-border text-ink font-medium py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
            >
              {sucesso.botaoVoltar}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}