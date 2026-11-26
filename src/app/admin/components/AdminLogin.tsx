"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { adminService } from "../../../core/services/admin.service";
import { adminResource } from "../../../core/resources/admin";

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [hasLoginError, setHasLoginError] = useState(false);

  const { login } = adminResource;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isAutenticado = adminService.entrar(usuario, senha);

    if (!isAutenticado) {
      setHasLoginError(true);
      return;
    }

    setHasLoginError(false);
    sessionStorage.setItem("cha_admin_auth", "true");
    onSuccess();
  };

  return (
    <main className="min-h-screen bg-page text-ink flex items-center justify-center p-6">
      <div className="bg-surface border border-border rounded-2xl max-w-sm w-full p-7 shadow-md">
        <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
          <KeyRound className="w-5 h-5" />
        </div>

        <h1 className="text-xl font-serif font-semibold text-center text-ink">
          {login.titulo}
        </h1>
        <p className="text-xs text-ink-muted text-center mt-1">
          {login.subtitulo}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              {login.rotuloUsuario}
            </label>
            <input
              type="text"
              required
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              {login.rotuloSenha}
            </label>
            <input
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {hasLoginError && (
            <p className="text-xs text-danger text-center font-medium">
              {login.mensagemErro}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
          >
            {login.botaoEntrar}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs text-ink-muted hover:text-primary transition-colors"
          >
            ← {login.voltarParaSite}
          </Link>
        </div>
      </div>
    </main>
  );
}