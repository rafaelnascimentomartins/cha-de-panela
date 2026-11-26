"use client";

import { useState } from "react";
import { X, UserCheck } from "lucide-react";

interface ModalIdentificacaoVisitanteProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (nome: string, telefone: string) => Promise<void>;
}

export function ModalIdentificacaoVisitante({
  isOpen,
  onClose,
  onLogin,
}: ModalIdentificacaoVisitanteProps) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !telefone.trim()) return;

    try {
      setIsSubmitting(true);
      await onLogin(nome.trim(), telefone.trim());
      setNome("");
      setTelefone("");
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4">
      <div className="bg-surface border border-border rounded-2xl max-w-sm w-full p-6 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-ink-muted hover:text-ink cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
          <UserCheck className="w-5 h-5" />
        </div>

        <h2 className="text-lg font-semibold text-ink">
          Identificar-se na lista
        </h2>
        <p className="text-xs text-ink-muted mt-1 leading-relaxed">
          Informe seu nome e WhatsApp para visualizar ou gerenciar os presentes
          que você já reservou.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Seu nome completo
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Maria Silva"
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              WhatsApp (com DDD)
            </label>
            <input
              type="tel"
              required
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="Ex: (21) 99999-9999"
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Entrando..." : "Continuar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}