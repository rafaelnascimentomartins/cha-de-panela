"use client";

import Link from "next/link";
import {
  LogOut,
  ExternalLink,
  Undo2,
  MessageSquareHeart,
  Phone,
  UserCheck,
  Search,
  Trash2,
  Pencil,
  Plus,
  Users,
  Gift,
  ArrowUpDown,
  Settings,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { CATEGORIAS_PRODUTO } from "@/core/entities/produto-categoria";
import { adminResource } from "@/core/resources/admin";
import { ModalProdutoForm } from "@/shared/components/modals/ModalProdutoForm";
import { ModalImportacaoProdutos } from "@/shared/components/modals/ModalImportacaoProdutos";
import { AplicadorTemaSite } from "@/shared/components/AplicadorTemaSite";
import { AdminLogin } from "./components/AdminLogin";
import { TabAdminVisitantes } from "./components/tabs/TabAdminVisitantes";
import { TabAdminConfiguracao } from "./components/tabs/TabAdminConfiguracao";
import {
  useAdmin,
  FiltroStatus,
  OpcaoOrdenacao,
} from "./hooks/useAdmin";

export default function AdminPage() {
  const {
    isCheckingAuth,
    isAuthenticated,
    handleLoginSuccess,
    handleLogout,
    abaAtiva,
    setAbaAtiva,
    isLoading,
    mensagemToast,
    itens,
    configuracao,
    itensReservados,
    itensDisponiveis,
    valorTotalReservado,
    itensFiltrados,
    filtroStatus,
    setFiltroStatus,
    filtroCategoria,
    setFiltroCategoria,
    ordenacao,
    setOrdenacao,
    busca,
    setBusca,
    isFormOpen,
    editandoProduto,
    handleAbrirNovoProduto,
    handleAbrirEditarProduto,
    handleFecharForm,
    handleSaveProduto,
    modalImportacaoAberto,
    setModalImportacaoAberto,
    handleImportarEmLote,
    confirmandoLiberacaoId,
    handleLiberarReserva,
    confirmandoExclusaoId,
    handleExcluirProduto,
    handleConfiguracaoSalva,
    formatarPreco,
    obterNomeCategoria,
  } = useAdmin();

  if (isCheckingAuth) {
    return <main className="min-h-screen bg-page" />;
  }

  if (!isAuthenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  const { painel } = adminResource;

  return (
    <main className="min-h-screen bg-page text-ink pb-20">
      {/* Toast de feedback */}
      {mensagemToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-ink text-surface px-4 py-3 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-accent" />
          {mensagemToast}
        </div>
      )}

      {/* Cabeçalho */}
      <header className="bg-surface border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-primary">
              {configuracao.nomeCasal} • {configuracao.tituloEvento}
            </span>
            <h1 className="text-2xl font-serif font-semibold text-ink">
              {painel.titulo}
            </h1>
            <p className="text-xs text-ink-muted mt-0.5">{painel.subtitulo}</p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl border border-border text-xs font-medium text-ink-muted hover:text-ink flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {painel.botaoVerSite}
            </Link>

            <button
              type="button"
              onClick={() => setModalImportacaoAberto(true)}
              className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-page text-ink text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              {painel.botaoImportarCsv}
            </button>

            <button
              onClick={handleAbrirNovoProduto}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {painel.botaoNovoProduto}
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl text-xs font-medium text-ink-muted hover:text-danger flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {painel.botaoSair}
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 pt-8">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface border border-border rounded-2xl p-4">
            <span className="text-xs text-ink-muted">
              {painel.estatisticas.total}
            </span>
            <p className="text-2xl font-bold text-ink mt-1">{itens.length}</p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4">
            <span className="text-xs text-ink-muted">
              {painel.estatisticas.reservados}
            </span>
            <p className="text-2xl font-bold text-primary mt-1">
              {itensReservados.length}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4">
            <span className="text-xs text-ink-muted">
              {painel.estatisticas.disponiveis}
            </span>
            <p className="text-2xl font-bold text-accent mt-1">
              {itensDisponiveis.length}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4">
            <span className="text-xs text-ink-muted">
              {painel.estatisticas.valorTotalReservado}
            </span>
            <p className="text-xl sm:text-2xl font-bold text-ink mt-1">
              {formatarPreco(valorTotalReservado)}
            </p>
          </div>
        </div>

        {/* Navegação por Abas */}
        <div className="flex items-center gap-2 border-b border-border mb-6 overflow-x-auto">
          <button
            onClick={() => setAbaAtiva("produtos")}
            className={`px-4 py-2.5 text-xs font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              abaAtiva === "produtos"
                ? "border-primary text-primary"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            <Gift className="w-4 h-4" />
            Presentes ({itens.length})
          </button>

          <button
            onClick={() => setAbaAtiva("visitantes")}
            className={`px-4 py-2.5 text-xs font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              abaAtiva === "visitantes"
                ? "border-primary text-primary"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            <Users className="w-4 h-4" />
            Convidados & Recados ({itensReservados.length})
          </button>

          <button
            onClick={() => setAbaAtiva("configuracoes")}
            className={`px-4 py-2.5 text-xs font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              abaAtiva === "configuracoes"
                ? "border-primary text-primary"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            <Settings className="w-4 h-4" />
            Configurações & Pix
          </button>
        </div>

        {/* Conteúdo das Abas */}
        {isLoading ? (
          <p className="text-center text-sm text-ink-muted py-12">
            Carregando painel...
          </p>
        ) : abaAtiva === "visitantes" ? (
          <TabAdminVisitantes itens={itens} />
        ) : abaAtiva === "configuracoes" ? (
          <TabAdminConfiguracao
            configuracaoInicial={configuracao}
            onSaved={handleConfiguracaoSalva}
          />
        ) : (
          <>
            {/* Barra de Filtros, Categoria, Ordenação e Busca */}
            <div className="flex flex-col gap-3 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {(["todos", "reservados", "disponiveis"] as FiltroStatus[]).map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => setFiltroStatus(status)}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                          filtroStatus === status
                            ? "bg-ink text-surface"
                            : "bg-surface border border-border text-ink-muted hover:text-ink"
                        }`}
                      >
                        {painel.filtros[status]}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder={painel.placeholderBusca}
                    className="w-full pl-9 pr-3.5 py-2 rounded-full bg-surface border border-border text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={filtroCategoria}
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                  className="bg-surface border border-border rounded-full px-4 py-1.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="todas">Todas as categorias</option>
                  {CATEGORIAS_PRODUTO.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nome}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <ArrowUpDown className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={ordenacao}
                    onChange={(e) =>
                      setOrdenacao(e.target.value as OpcaoOrdenacao)
                    }
                    className="appearance-none bg-surface border border-border rounded-full pl-8 pr-4 py-1.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="padrao">Ordenar: Padrão</option>
                    <option value="titulo">Nome (A-Z)</option>
                    <option value="preco-asc">Menor preço</option>
                    <option value="preco-desc">Maior preço</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Lista de Presentes */}
            {itensFiltrados.length === 0 ? (
              <p className="text-center text-sm text-ink-muted py-12">
                {painel.tabela.vazio}
              </p>
            ) : (
              <div className="space-y-4">
                {itensFiltrados.map((item) => {
                  const isReserved = Boolean(item.visitanteId);
                  const whatsappLimpo = item.visitante?.telefone.replace(
                    /\D/g,
                    ""
                  );

                  return (
                    <div
                      key={item.id}
                      className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 justify-between shadow-2xs"
                    >
                      <div className="flex gap-4 flex-1">
                        <img
                          src={item.urlImagem}
                          alt={item.titulo}
                          className="w-20 h-20 rounded-xl object-contain p-1 border border-border shrink-0 bg-white"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-page border border-border text-ink-muted">
                              {obterNomeCategoria(item.categoriaId)}
                            </span>
                            <span
                              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                isReserved
                                  ? "bg-primary/15 text-primary"
                                  : "bg-accent-soft text-accent"
                              }`}
                            >
                              {isReserved ? "Reservado" : "Disponível"}
                            </span>
                          </div>

                          <h3 className="text-base font-semibold text-ink mt-1.5">
                            {item.titulo}
                          </h3>
                          <p className="text-xs text-ink-muted line-clamp-1 mt-0.5">
                            {item.descricao}
                          </p>
                          <p className="text-sm font-bold text-ink mt-1.5">
                            {formatarPreco(item.preco)}
                          </p>

                          {isReserved && (
                            <div className="mt-3 p-3 rounded-xl bg-page/80 border border-border/80 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-medium text-ink flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-primary" />
                                  {painel.tabela.reservadoPor}{" "}
                                  <strong>
                                    {item.visitante?.nome || "Convidado"}
                                  </strong>
                                </span>

                                {whatsappLimpo && (
                                  <a
                                    href={`https://wa.me/55${whatsappLimpo}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-accent hover:underline font-medium"
                                  >
                                    <Phone className="w-3 h-3" />
                                    {item.visitante?.telefone}
                                  </a>
                                )}
                              </div>

                              <p className="text-xs text-ink-muted flex items-start gap-1.5 italic">
                                <MessageSquareHeart className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                <span>
                                  {item.mensagemReserva
                                    ? `"${item.mensagemReserva}"`
                                    : painel.tabela.semMensagem}
                                </span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex md:flex-col justify-end items-end gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-border/60">
                        <button
                          onClick={() => handleAbrirEditarProduto(item)}
                          className="px-3 py-1.5 rounded-xl border border-border text-xs font-medium text-ink-muted hover:text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          {painel.tabela.editar}
                        </button>

                        {isReserved ? (
                          <button
                            onClick={() => handleLiberarReserva(item.id)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                              confirmandoLiberacaoId === item.id
                                ? "bg-danger text-white border-danger"
                                : "border-primary/40 text-primary hover:bg-primary/10"
                            }`}
                          >
                            <Undo2 className="w-3.5 h-3.5" />
                            {confirmandoLiberacaoId === item.id
                              ? painel.tabela.confirmarLiberacao
                              : painel.tabela.liberarReserva}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleExcluirProduto(item)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                              confirmandoExclusaoId === item.id
                                ? "bg-danger text-white border-danger"
                                : "border-border text-ink-muted hover:text-danger hover:border-danger/40"
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {confirmandoExclusaoId === item.id
                              ? painel.tabela.confirmarExclusao
                              : painel.tabela.excluir}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      <ModalProdutoForm
        isOpen={isFormOpen}
        editandoProduto={editandoProduto}
        onClose={handleFecharForm}
        onSave={handleSaveProduto}
      />
      <ModalImportacaoProdutos
        isOpen={modalImportacaoAberto}
        onClose={() => setModalImportacaoAberto(false)}
        onImportar={handleImportarEmLote}
      />
      <AplicadorTemaSite
        corPrimaria={configuracao.corPrimaria}
        fontePrincipal={configuracao.fontePrincipal}
      />
    </main>
  );
}