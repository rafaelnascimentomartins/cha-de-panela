"use client";

import { useState, useEffect, useMemo } from "react";
import { Produto } from "@/core/entities/produto";
import { Visitante } from "@/core/entities/visitante";
import { CATEGORIAS_PRODUTO } from "@/core/entities/produto-categoria";
import { AdminConfiguracao } from "@/core/entities/admin-configuracao";
import { produtoService } from "@/core/services/produto.service";
import { visitanteService } from "@/core/services/visitante.service";
import {
  CONFIGURACAO_PADRAO,
  adminConfiguracaoService,
} from "@/core/services/admin-configuracao.service";

export type OpcaoOrdenacao = "padrao" | "preco-asc" | "preco-desc";

export function useVitrine() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [toastAviso, setToastAviso] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(
    null
  );
  const [isViewLinksOnly, setIsViewLinksOnly] = useState(false);
  const [isPixOpen, setIsPixOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [visitante, setVisitante] = useState<Visitante | null>(null);
  const [configuracao, setConfiguracao] =
    useState<AdminConfiguracao>(CONFIGURACAO_PADRAO);
  const [filtroAtivo, setFiltroAtivo] = useState<string>("todos");
  const [isOnlyAvailable, setIsOnlyAvailable] = useState(false);
  const [ordenacao, setOrdenacao] = useState<OpcaoOrdenacao>("padrao");

  useEffect(() => {
    const visitanteSalvo = localStorage.getItem("cha_visitante");
    if (visitanteSalvo) {
      try {
        setVisitante(JSON.parse(visitanteSalvo));
      } catch {
        localStorage.removeItem("cha_visitante");
      }
    }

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

  const handleConfirmarReserva = async (
    produtoId: string,
    mensagem: string
  ): Promise<boolean> => {
    if (!visitante) return false;

    try {
      await produtoService.reservar(produtoId, visitante.id, mensagem);

      setProdutos((prev) =>
        prev.map((item) =>
          item.id === produtoId
            ? { ...item, visitanteId: visitante.id, mensagemReserva: mensagem }
            : item
        )
      );

      return true;
    } catch {
      handleCloseModal();
      setToastAviso(
        "Ops! Essa reserva acabou de ser feita por outro convidado. Atualize a página para ver os itens disponíveis."
      );
      return false;
    }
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

  const categoriasDisponiveis = useMemo(
    () =>
      CATEGORIAS_PRODUTO.filter((categoria) =>
        produtos.some((produto) => produto.categoriaId === categoria.id)
      ),
    [produtos]
  );

  const quantidadeMinhasReservas = useMemo(
    () =>
      visitante
        ? produtos.filter((produto) => produto.visitanteId === visitante.id)
            .length
        : 0,
    [produtos, visitante]
  );

  const filtroAtual =
    filtroAtivo === "meus" && quantidadeMinhasReservas === 0
      ? "todos"
      : filtroAtivo;

  const produtosExibidos = useMemo(
    () =>
      produtos
        .filter((produto) => {
          if (filtroAtual === "meus") {
            return produto.visitanteId === visitante?.id;
          }
          if (isOnlyAvailable && Boolean(produto.visitanteId)) return false;
          if (filtroAtual !== "todos") {
            return produto.categoriaId === filtroAtual;
          }
          return true;
        })
        .sort((a, b) => {
          if (ordenacao === "preco-asc") return a.preco - b.preco;
          if (ordenacao === "preco-desc") return b.preco - a.preco;
          return 0;
        }),
    [produtos, filtroAtual, visitante?.id, isOnlyAvailable, ordenacao]
  );

  return {
    // Dados e status
    isLoading,
    totalProdutos: produtos.length,
    produtosExibidos,
    configuracao,
    visitante,

    // Filtros e ordenação
    filtroAtual,
    setFiltroAtivo,
    isOnlyAvailable,
    setIsOnlyAvailable,
    ordenacao,
    setOrdenacao,
    categoriasDisponiveis,
    quantidadeMinhasReservas,

    // Modais
    produtoSelecionado,
    isViewLinksOnly,
    isPixOpen,
    setIsPixOpen,
    isLoginOpen,
    setIsLoginOpen,

    // Ações
    handleLogin,
    handleLogout,
    handleConfirmarReserva,
    handleRemoverReserva,
    handleAbrirReserva,
    handleAbrirLinks,
    handleCloseModal,

    //Toasts
    toastAviso,
    setToastAviso,
  };
}