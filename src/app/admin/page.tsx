"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Calendar,
  ExternalLink,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  QrCode,
} from "lucide-react";
import { CardProduto } from "@/shared/components/cards/CardProduto";
import { ModalReserva } from "@/shared/components/modals/ModalReserva";
import { ModalPix } from "@/shared/components/modals/ModalPix";
import { Produto } from "@/core/entities/produto";
import { Visitante } from "@/core/entities/visitante";
import { CATEGORIAS_PRODUTO } from "@/core/entities/produto-categoria";
import { AdminConfiguracao } from "@/core/entities/admin-configuracao";
import { siteResource } from "@/core/resources/site";
import { modalPixResource } from "@/core/resources/modal-pix.resource";
import { produtoService } from "@/core/services/produto.service";
import { visitanteService } from "@/core/services/visitante.service";
import {
  CONFIGURACAO_PADRAO,
  adminConfiguracaoService,
} from "@/core/services/admin-configuracao.service";
import { AplicadorTemaSite } from "@/shared/components/AplicadorTemaSite";

type OpcaoOrdenacao = "padrao" | "preco-asc" | "preco-desc";

export default function Home() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(
    null
  );
  const [isViewLinksOnly, setIsViewLinksOnly] = useState(false);
  const [isPixOpen, setIsPixOpen] = useState(false);
  const [visitante, setVisitante] = useState<Visitante | null>(null);
  const [configuracao, setConfiguracao] =
    useState<AdminConfiguracao>(CONFIGURACAO_PADRAO);
  const [filtroAtivo, setFiltroAtivo] = useState<string>("todos");
  const [isOnlyAvailable, setIsOnlyAvailable] = useState(false);
  const [ordenacao, setOrdenacao] = useState<OpcaoOrdenacao>("padrao");

  useEffect(() => {
    const visitanteSalvo = localStorage.getItem("cha_visitante");
    if (visitanteSalvo) setVisitante(JSON.parse(visitanteSalvo));

    Promise.all([
      produtoService.obterTodos(),
      adminConfiguracaoService.obter(),
    ])
      .then(([produtosCarregados, configuracaoCarregada]) => {
        setProdutos(produtosCarregados);
        setConfiguracao(configuracaoCarregada);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleLogin = async (nome: string, telefone: string) => {
    const visitanteSalvo = await visitanteService.incluir(nome, telefone);
    localStorage.setItem("cha_visitante", JSON.stringify(visitanteSalvo));
    setVisitante(visitanteSalvo);
  };

  const handleLogout = () => {
    localStorage.removeItem("cha_visitante");
    setVisitante(null);
    if (filtroAtivo === "meus") setFiltroAtivo("todos");
  };

  const handleConfirmReserve = async (produtoId: string, mensagem: string) => {
    if (!visitante) return;

    await produtoService.reservar(produtoId, visitante.id, mensagem);
    setProdutos((prev) =>
      prev.map((item) =>
        item.id === produtoId
          ? { ...item, visitanteId: visitante.id, mensagemReserva: mensagem }
          : item
      )
    );
  };

  const handleRemoverReserva = async (produtoId: string) => {
    await produtoService.desfazerReserva(produtoId);
    setProdutos((prev) =>
      prev.map((item) =>
        item.id === produtoId
          ? { ...item, visitanteId: null, mensagemReserva: "" }
          : item
      )
    );
  };

  const handleAbrirReserva = (produto: Produto) => {
    setIsViewLinksOnly(false);
    setProdutoSelecionado(produto);
  };

  const handleAbrirLinks = (produto: Produto) => {
    setIsViewLinksOnly(true);
    setProdutoSelecionado(produto);
  };

  const handleCloseModal = () => {
    setProdutoSelecionado(null);
    setIsViewLinksOnly(false);
  };

  const totalProdutos = produtos.length;

  const categoriasDisponiveis = CATEGORIAS_PRODUTO.filter((categoria) =>
    produtos.some((produto) => produto.categoriaId === categoria.id)
  );

  const quantidadeMinhasReservas = visitante
    ? produtos.filter((produto) => produto.visitanteId === visitante.id).length
    : 0;

  const filtroAtual =
    filtroAtivo === "meus" && quantidadeMinhasReservas === 0
      ? "todos"
      : filtroAtivo;

  const produtosExibidos = produtos
    .filter((produto) => {
      if (filtroAtual === "meus") return produto.visitanteId === visitante?.id;
      if (isOnlyAvailable && Boolean(produto.visitanteId)) return false;
      if (filtroAtual !== "todos") return produto.categoriaId === filtroAtual;
      return true;
    })
    .sort((a, b) => {
      if (ordenacao === "preco-asc") return a.preco - b.preco;
      if (ordenacao === "preco-desc") return b.preco - a.preco;
      return 0;
    });

  return (
    <main className="min-h-screen bg-page text-ink pb-24">
      {/* Barra superior do convidado logado */}
      {visitante && (
        <div className="max-w-5xl mx-auto px-6 pt-4 flex justify-end">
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
        </div>
      )}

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

        <p className="mt-3 text-ink-muted text-sm sm:text-base leading-relaxed">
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

        {/* Botão de Presente via Pix */}
        <div className="mt-4">
          <button
            onClick={() => setIsPixOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            {modalPixResource.rotuloBotao}
          </button>
        </div>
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
        onConfirm={handleConfirmReserve}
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
    </main>
  );
}