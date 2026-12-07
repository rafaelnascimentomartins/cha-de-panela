"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  ExternalLink,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  QrCode,
  RefreshCw,
  UserCheck,
  X,
} from "lucide-react";
import { CardProduto } from "../../shared/components/cards/CardProduto";
import { ModalReserva } from "../../shared/components/modals/ModalReserva";
import { ModalPix } from "../../shared/components/modals/ModalPix";
import { ModalIdentificacaoVisitante } from "../../shared/components/modals/ModalIdentificacaoVisitante";
import { AplicadorTemaSite } from "@/shared/components/AplicadorTemaSite";
import { siteResource } from "../../core/resources/site";
import { modalPixResource } from "../../core/resources/modal-pix.resource";
import { useVitrine, OpcaoOrdenacao } from "./hooks/useVitrine";

export default function Home() {
  const {
    isLoading,
    totalProdutos,
    produtosExibidos,
    configuracao,
    visitante,
    filtroAtual,
    setFiltroAtivo,
    isOnlyAvailable,
    setIsOnlyAvailable,
    ordenacao,
    setOrdenacao,
    categoriasDisponiveis,
    quantidadeMinhasReservas,
    produtoSelecionado,
    isViewLinksOnly,
    isPixOpen,
    setIsPixOpen,
    isLoginOpen,
    setIsLoginOpen,
    handleLogin,
    handleLogout,
    handleConfirmarReserva,
    handleRemoverReserva,
    handleAbrirReserva,
    handleAbrirLinks,
    handleCloseModal,
    toastAviso,
    setToastAviso,
  } = useVitrine();

  const [mostrarPixFlutuante, setMostrarPixFlutuante] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setMostrarPixFlutuante(window.scrollY > 320);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const temPixConfigurado = Boolean((configuracao.chavePix || "").trim());

  return (
    <main className="min-h-screen bg-page text-ink pb-28">
      {/* Barra superior do convidado */}
      <div className="max-w-5xl mx-auto px-6 pt-4 flex justify-end">
        {visitante ? (
          <div className="inline-flex items-center gap-3 bg-surface border border-border px-3.5 py-1.5 rounded-full text-xs text-ink-muted shadow-2xs">
            <span className="font-medium text-ink">
              {siteResource.autenticacao.saudacao(visitante.nome)}
            </span>
            <button
              onClick={handleLogout}
              className="text-ink-muted hover:text-danger flex items-center gap-1 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              {siteResource.autenticacao.botaoSair}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsLoginOpen(true)}
            className="inline-flex items-center gap-2 bg-surface border border-border hover:border-primary/50 px-3.5 py-1.5 rounded-full text-xs font-medium text-ink shadow-2xs transition-colors cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5 text-primary" />
            Entrar / Minhas reservas
          </button>
        )}
      </div>

      {/* Cabeçalho */}
      <header className="max-w-2xl mx-auto pt-10 pb-10 px-6 text-center">
        <div className="w-36 h-36 mx-auto rounded-full overflow-hidden ring-4 ring-surface shadow-md mb-6">
          <img
            src={configuracao.urlFotoCasal || siteResource.fotoCasal}
            alt={configuracao.nomeCasal}
            className="w-full h-full object-cover"
          />
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-primary mb-2">
          <Heart className="w-3.5 h-3.5 fill-primary" />
          {configuracao.tituloEvento}
        </span>

        <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-ink">
          {configuracao.nomeCasal}
        </h1>

        <p className="mt-3 text-ink-muted max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
          {configuracao.mensagemBoasVindas}
        </p>

        {/* Informações do Evento (Data e Local) */}
        <div className="mt-6 bg-surface border border-border rounded-2xl p-4 inline-flex flex-col sm:flex-row items-center gap-3 sm:gap-6 text-left shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-ink">
            <Calendar className="w-4 h-4 text-primary shrink-0" />
            <span className="font-medium">{configuracao.dataEvento}</span>
          </div>

          <span className="hidden sm:block w-px h-5 bg-border" />

          <a
            href={configuracao.urlMapa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 text-xs sm:text-sm text-ink hover:text-primary transition-colors group"
          >
            <MapPin className="w-4 h-4 text-primary shrink-0" />
            <span>
              <strong className="font-medium">{configuracao.nomeLocal}</strong>{" "}
              <span className="text-ink-muted group-hover:text-primary">
                ({configuracao.endereco})
              </span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-ink-muted group-hover:text-primary shrink-0" />
          </a>
        </div>

        {/* Botão de Presente via Pix em destaque no topo */}
        {temPixConfigurado && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setIsPixOpen(true)}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              {modalPixResource.rotuloBotao}
            </button>
          </div>
        )}
      </header>

      {/* Filtros, Ordenação e Lista de Presentes */}
      <section className="max-w-5xl mx-auto px-6">
        {!isLoading && totalProdutos > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3 flex-wrap">
              <select
                value={filtroAtual}
                onChange={(e) => setFiltroAtivo(e.target.value)}
                className="bg-surface border border-border rounded-full px-4 py-1.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="todos">
                  {siteResource.rotulos.filtroTodos}
                </option>
                {quantidadeMinhasReservas > 0 && (
                  <option value="meus">
                    {siteResource.rotulos.filtroMinhasReservas(
                      quantidadeMinhasReservas
                    )}
                  </option>
                )}
                {categoriasDisponiveis.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>

              {filtroAtual !== "meus" && (
                <label className="inline-flex items-center gap-2 text-xs text-ink-muted hover:text-ink cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isOnlyAvailable}
                    onChange={(e) => setIsOnlyAvailable(e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary"
                  />
                  {siteResource.rotulos.apenasDisponiveis}
                </label>
              )}
            </div>

            <div className="relative shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={ordenacao}
                onChange={(e) =>
                  setOrdenacao(e.target.value as OpcaoOrdenacao)
                }
                className="appearance-none bg-surface border border-border rounded-full pl-8 pr-4 py-1.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="padrao">
                  {siteResource.rotulos.ordenarPadrao}
                </option>
                <option value="preco-asc">
                  {siteResource.rotulos.ordenarMenorPreco}
                </option>
                <option value="preco-desc">
                  {siteResource.rotulos.ordenarMaiorPreco}
                </option>
              </select>
            </div>
          </div>
        )}

        {isLoading ? (
          <p className="text-center text-sm text-ink-muted py-12">
            Carregando lista de presentes...
          </p>
        ) : produtosExibidos.length === 0 ? (
          <p className="text-center text-sm text-ink-muted py-12">
            {siteResource.rotulos.filtroVazio}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {produtosExibidos.map((produto) => (
              <CardProduto
                key={produto.id}
                produto={produto}
                currentVisitanteId={visitante?.id}
                onReservar={handleAbrirReserva}
                onRemoverReserva={handleRemoverReserva}
                onVerLinks={handleAbrirLinks}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modais */}
      <ModalReserva
        produto={produtoSelecionado}
        visitante={visitante}
        initialShowLinks={isViewLinksOnly}
        onClose={handleCloseModal}
        onLogin={handleLogin}
        onConfirm={handleConfirmarReserva}
      />

      <ModalIdentificacaoVisitante
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLogin={handleLogin}
      />

      <ModalPix
        isOpen={isPixOpen}
        configuracao={configuracao}
        onClose={() => setIsPixOpen(false)}
      />

      <AplicadorTemaSite
        corPrimaria={configuracao.corPrimaria}
        fontePrincipal={configuracao.fontePrincipal}
      />

      {/* Rodapé discreto */}
      <footer className="max-w-5xl mx-auto px-6 mt-20 pt-8 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
        <p className="flex items-center gap-1.5">
          {siteResource.rodape.mensagem}
          <Heart className="w-3.5 h-3.5 text-primary fill-primary" />
        </p>

        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-ink-muted/70 hover:text-ink transition-colors"
        >
          <KeyRound className="w-3 h-3" />
          {siteResource.rodape.linkAdmin}
        </Link>
      </footer>

      {/* Botão flutuante Presentear via Pix (aparece ao rolar a página) */}
      {temPixConfigurado && (
        <button
          type="button"
          onClick={() => setIsPixOpen(true)}
          aria-label={modalPixResource.rotuloBotao}
          className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold shadow-lg hover:shadow-xl ring-4 ring-surface transition-all duration-300 cursor-pointer ${
            mostrarPixFlutuante
              ? "translate-y-0 opacity-100"
              : "translate-y-16 opacity-0 pointer-events-none"
          }`}
        >
          <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <QrCode className="w-4 h-4" />
          </span>
          <span>{modalPixResource.rotuloBotaoFlutuante}</span>
        </button>
      )}

      {toastAviso && (
        <div
          role="alert"
          className="fixed bottom-5 right-5 left-5 sm:left-auto sm:max-w-md z-[9999] bg-white border border-red-300 shadow-2xl rounded-2xl p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <p className="font-semibold text-neutral-900">
              Presente já reservado
            </p>
            <p className="text-neutral-600 mt-0.5 leading-relaxed">
              {toastAviso}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Atualizar página agora
            </button>
          </div>
          <button
            type="button"
            onClick={() => setToastAviso(null)}
            className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
            aria-label="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </main>
  );
}