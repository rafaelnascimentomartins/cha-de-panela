"use client";

import { useState, useEffect, useCallback } from "react";
import { Produto, ProdutoComVisitante } from "@/core/entities/produto";
import { CATEGORIAS_PRODUTO } from "@/core/entities/produto-categoria";
import {
  produtoService,
  ProdutoEntrada,
} from "@/core/services/produto.service";
import {
  CONFIGURACAO_PADRAO,
  adminConfiguracaoService,
} from "@/core/services/admin-configuracao.service";
import { AdminConfiguracao } from "@/core/entities/admin-configuracao";
import { ModoImportacao } from "@/shared/components/modals/ModalImportacaoProdutos";

export type AbaAtiva = "produtos" | "visitantes" | "configuracoes";
export type FiltroStatus = "todos" | "reservados" | "disponiveis";
export type OpcaoOrdenacao = "padrao" | "preco-asc" | "preco-desc" | "titulo";

export function useAdmin() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [abaAtiva, setAbaAtiva] = useState<AbaAtiva>("produtos");
  const [itens, setItens] = useState<ProdutoComVisitante[]>([]);
  const [configuracao, setConfiguracao] =
    useState<AdminConfiguracao>(CONFIGURACAO_PADRAO);
  const [isLoading, setIsLoading] = useState(true);
  const [modalImportacaoAberto, setModalImportacaoAberto] = useState(false);

  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>("todos");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [ordenacao, setOrdenacao] = useState<OpcaoOrdenacao>("padrao");
  const [busca, setBusca] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editandoProduto, setEditandoProduto] = useState<Produto | null>(null);

  const [confirmandoLiberacaoId, setConfirmandoLiberacaoId] = useState<
    string | null
  >(null);
  const [confirmandoExclusaoId, setConfirmandoExclusaoId] = useState<
    string | null
  >(null);
  const [mensagemToast, setMensagemToast] = useState<string | null>(null);

  const exibirToast = useCallback((mensagem: string) => {
    setMensagemToast(mensagem);
    setTimeout(() => setMensagemToast(null), 3000);
  }, []);

  const carregarDados = useCallback(async () => {
    setIsLoading(true);
    const [itensCarregados, configuracaoCarregada] = await Promise.all([
      produtoService.obterTodosComVisitantes(),
      adminConfiguracaoService.obter(),
    ]);
    setItens(itensCarregados);
    setConfiguracao(configuracaoCarregada);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const isLogado = sessionStorage.getItem("cha_admin_auth") === "true";
    if (isLogado) {
      setIsAuthenticated(true);
      carregarDados();
    } else {
      setIsLoading(false);
    }
    setIsCheckingAuth(false);
  }, [carregarDados]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    carregarDados();
  };

  const handleLogout = () => {
    sessionStorage.removeItem("cha_admin_auth");
    setIsAuthenticated(false);
  };

  const handleAbrirNovoProduto = () => {
    setEditandoProduto(null);
    setIsFormOpen(true);
  };

  const handleAbrirEditarProduto = (produto: Produto) => {
    setEditandoProduto(produto);
    setIsFormOpen(true);
  };

  const handleFecharForm = () => {
    setIsFormOpen(false);
    setEditandoProduto(null);
  };

  const handleSaveProduto = async (
    entrada: ProdutoEntrada,
    produtoEditandoId?: string
  ) => {
    if (produtoEditandoId) {
      await produtoService.atualizar(produtoEditandoId, entrada);
      exibirToast("Presente atualizado com sucesso!");
    } else {
      await produtoService.incluir(entrada);
      exibirToast("Novo presente cadastrado!");
    }
    await carregarDados();
  };

  const handleLiberarReserva = async (produtoId: string) => {
    if (confirmandoLiberacaoId !== produtoId) {
      setConfirmandoLiberacaoId(produtoId);
      setTimeout(() => setConfirmandoLiberacaoId(null), 3000);
      return;
    }
    setConfirmandoLiberacaoId(null);
    await produtoService.desfazerReserva(produtoId);
    exibirToast("Reserva liberada!");
    await carregarDados();
  };

  const handleExcluirProduto = async (produto: ProdutoComVisitante) => {
    if (produto.visitanteId) return;

    if (confirmandoExclusaoId !== produto.id) {
      setConfirmandoExclusaoId(produto.id);
      setTimeout(() => setConfirmandoExclusaoId(null), 3000);
      return;
    }
    setConfirmandoExclusaoId(null);
    await produtoService.excluir(produto.id);
    exibirToast("Presente removido da lista!");
    await carregarDados();
  };

  
  const handleImportarEmLote = async (
    entradas: ProdutoEntrada[],
    modo: ModoImportacao = "criar"
  ) => {
    if (modo === "criar") {
      await produtoService.incluirEmLote(entradas);
      exibirToast(`${entradas.length} presente(s) importado(s) com sucesso!`);
    } else {
      const { criados, atualizados } =
        await produtoService.importarOuAtualizarEmLote(
          entradas,
          modo === "links"
        );
      exibirToast(
        `Concluído: ${atualizados} atualizado(s) e ${criados} criado(s)!`
      );
    }
    await carregarDados();
  };
  const handleConfiguracaoSalva = (
    atualizado: AdminConfiguracao,
    mensagem: string
  ) => {
    setConfiguracao(atualizado);
    exibirToast(mensagem);
  };

  const formatarPreco = (valor: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);

  const obterNomeCategoria = (categoriaId?: string) =>
    CATEGORIAS_PRODUTO.find((categoria) => categoria.id === categoriaId)
      ?.nome || "Sem categoria";

  const itensReservados = itens.filter((item) => Boolean(item.visitanteId));
  const itensDisponiveis = itens.filter((item) => !item.visitanteId);
  const valorTotalReservado = itensReservados.reduce(
    (acc, item) => acc + item.preco,
    0
  );

  const itensFiltrados = itens
    .filter((item) => {
      if (filtroStatus === "reservados" && !item.visitanteId) return false;
      if (filtroStatus === "disponiveis" && Boolean(item.visitanteId)) {
        return false;
      }
      if (
        filtroCategoria !== "todas" &&
        item.categoriaId !== filtroCategoria
      ) {
        return false;
      }
      if (busca.trim()) {
        const termo = busca.toLowerCase();
        const matchTitulo = item.titulo.toLowerCase().includes(termo);
        const matchVisitante = item.visitante?.nome
          .toLowerCase()
          .includes(termo);
        return matchTitulo || matchVisitante;
      }
      return true;
    })
    .sort((a, b) => {
      if (ordenacao === "preco-asc") return a.preco - b.preco;
      if (ordenacao === "preco-desc") return b.preco - a.preco;
      if (ordenacao === "titulo") return a.titulo.localeCompare(b.titulo);
      return 0;
    });

  return {
    // Autenticação
    isCheckingAuth,
    isAuthenticated,
    handleLoginSuccess,
    handleLogout,

    // Navegação e carregamento
    abaAtiva,
    setAbaAtiva,
    isLoading,
    mensagemToast,

    // Dados e KPIs
    itens,
    configuracao,
    itensReservados,
    itensDisponiveis,
    valorTotalReservado,
    itensFiltrados,

    // Filtros e busca
    filtroStatus,
    setFiltroStatus,
    filtroCategoria,
    setFiltroCategoria,
    ordenacao,
    setOrdenacao,
    busca,
    setBusca,

    // Modais e ações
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
    
    // Helpers
    formatarPreco,
    obterNomeCategoria,
  };
}