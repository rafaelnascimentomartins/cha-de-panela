"use client";

import { useRef, useState } from "react";
import {
  X,
  Download,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Link as LinkIcon,
  RotateCcw,
  RefreshCw,
  PlusCircle,
} from "lucide-react";
import { CATEGORIAS_PRODUTO } from "../../../core/entities/produto-categoria";
import { ProdutoEntrada } from "../../../core/services/produto.service";
import {
  baixarPlanilhaModeloXlsx,
  baixarPlanilhaModeloLinksXlsx,
  ErroImportacaoPlanilha,
  ItemPreviaImportacao,
  processarPlanilhaXlsx,
  processarPlanilhaApenasLinksXlsx,
} from "../../../core/utils/importacao-produtos";

export type ModoImportacao = "criar" | "atualizar" | "links";

interface ModalImportacaoProdutosProps {
  isOpen: boolean;
  onClose: () => void;
  onImportar: (entradas: ProdutoEntrada[], modo: ModoImportacao) => Promise<void>;
}

export function ModalImportacaoProdutos({
  isOpen,
  onClose,
  onImportar,
}: ModalImportacaoProdutosProps) {
  const inputArquivoRef = useRef<HTMLInputElement | null>(null);
  const [modo, setModo] = useState<ModoImportacao>("criar");
  const [itens, setItens] = useState<ItemPreviaImportacao[]>([]);
  const [erros, setErros] = useState<ErroImportacaoPlanilha[]>([]);
  const [nomeArquivo, setNomeArquivo] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  if (!isOpen) return null;

  const limparEstado = () => {
    setItens([]);
    setErros([]);
    setNomeArquivo(null);
    if (inputArquivoRef.current) {
      inputArquivoRef.current.value = "";
    }
  };

  const handleTrocarModo = (novoModo: ModoImportacao) => {
    setModo(novoModo);
    limparEstado();
  };

  const handleFechar = () => {
    limparEstado();
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setNomeArquivo(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;
        const resultado =
          modo === "links"
            ? processarPlanilhaApenasLinksXlsx(buffer)
            : processarPlanilhaXlsx(buffer);

        if (!resultado.valido) {
          setItens([]);
          setErros(resultado.erros);
        } else {
          setErros([]);
          setItens(resultado.itens);
        }
      } catch (err) {
        setItens([]);
        setErros([
          {
            aba: "Arquivo",
            mensagem:
              err instanceof Error
                ? err.message
                : "Não foi possível ler o arquivo Excel (.xlsx).",
          },
        ]);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleAlterarCategoriaLinha = (
    index: number,
    novaCategoriaId: string
  ) => {
    setItens((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? {
              ...item,
              categoriaReconhecida: true,
              entrada: { ...item.entrada, categoriaId: novaCategoriaId },
            }
          : item
      )
    );
  };

  const handleConfirmarImportacao = async () => {
    if (erros.length > 0 || itens.length === 0) return;
    try {
      setIsImporting(true);
      await onImportar(
        itens.map((i) => i.entrada),
        modo
      );
      limparEstado();
      onClose();
    } finally {
      setIsImporting(false);
    }
  };

  const totalLinksVinculados = itens.reduce(
    (acc, item) => acc + (item.entrada.links?.length || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-surface border border-border rounded-2xl max-w-4xl w-full p-6 shadow-xl relative my-8">
        <button
          onClick={handleFechar}
          className="absolute top-4 right-4 text-ink-muted hover:text-ink cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-semibold text-ink mb-1">
          Importar ou atualizar em lote (Excel)
        </h2>
        <p className="text-xs text-ink-muted mb-4">
          Importe até <strong>300 linhas</strong> por aba. A validação é{" "}
          <strong>tudo ou nada</strong>: se houver erro em qualquer linha, nada
          será gravado até corrigir.
        </p>

        {/* Seletor de Modo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => handleTrocarModo("criar")}
            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
              modo === "criar"
                ? "border-primary bg-primary/10 text-ink"
                : "border-border bg-page/40 text-ink-muted hover:text-ink"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <PlusCircle className="w-4 h-4 text-primary" />
              Cadastrar novos
            </div>
            <p className="text-[11px] mt-0.5 opacity-80">
              Cria novos presentes com suas lojas vinculadas.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleTrocarModo("atualizar")}
            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
              modo === "atualizar"
                ? "border-primary bg-primary/10 text-ink"
                : "border-border bg-page/40 text-ink-muted hover:text-ink"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <RefreshCw className="w-4 h-4 text-primary" />
              Atualizar tudo (Upsert)
            </div>
            <p className="text-[11px] mt-0.5 opacity-80">
              Edita preço, dados e mescla links pelo título (ou cria se não existir).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleTrocarModo("links")}
            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
              modo === "links"
                ? "border-primary bg-primary/10 text-ink"
                : "border-border bg-page/40 text-ink-muted hover:text-ink"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <LinkIcon className="w-4 h-4 text-primary" />
              Somente Links
            </div>
            <p className="text-[11px] mt-0.5 opacity-80">
              Planilha só com Titulo + links. Altera links iguais e adiciona novos.
            </p>
          </button>
        </div>

        {/* Passo 1: Download do modelo */}
        <div className="p-4 rounded-xl bg-page/60 border border-border mb-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {modo === "links" ? (
              <div>
                <p className="text-xs font-semibold text-ink">
                  1. Baixe a planilha modelo (.xlsx) de Links
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Aba única <strong>Links</strong> com as colunas{" "}
                  <code>Titulo</code> (nome exato do presente já cadastrado),{" "}
                  <code>LojaNome</code> e <code>LojaLink</code>.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold text-ink">
                  1. Baixe a planilha modelo (.xlsx) com 2 abas
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Aba <strong>Presentes</strong> e aba <strong>Links</strong> (
                  <code>Titulo</code>, <code>LojaNome</code>,{" "}
                  <code>LojaLink</code>).
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={
                modo === "links"
                  ? baixarPlanilhaModeloLinksXlsx
                  : baixarPlanilhaModeloXlsx
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              {modo === "links"
                ? "Baixar modelo Links (.xlsx)"
                : "Baixar modelo (.xlsx)"}
            </button>
          </div>

          {modo !== "links" && (
            <div className="pt-2 border-t border-border/60">
              <p className="text-[11px] font-medium text-ink-muted mb-1">
                Categorias aceitas na coluna{" "}
                <code className="text-ink">categoria</code>:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIAS_PRODUTO.map((cat) => (
                  <span
                    key={cat.id}
                    className="px-2 py-0.5 rounded-md bg-surface border border-border text-[11px] text-ink"
                  >
                    {cat.nome}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Passo 2: Upload do arquivo */}
        <div className="mb-4">
          <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-border rounded-xl hover:border-primary/60 bg-page/30 cursor-pointer transition-colors">
            <FileSpreadsheet className="w-7 h-7 text-primary mb-1.5" />
            <span className="text-xs font-medium text-ink">
              {nomeArquivo
                ? `Arquivo selecionado: ${nomeArquivo}`
                : "Clique para selecionar o arquivo .xlsx preenchido"}
            </span>
            <span className="text-[11px] text-ink-muted">
              Máximo de 300 linhas por aba
            </span>
            <input
              ref={inputArquivoRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Bloco de Erros */}
        {erros.length > 0 && (
          <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 mb-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-danger text-xs font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Operação bloqueada: {erros.length} erro(s) encontrado(s).
                </span>
              </div>
              <button
                type="button"
                onClick={limparEstado}
                className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpar e reenviar
              </button>
            </div>

            <div className="max-h-52 overflow-y-auto rounded-lg border border-danger/20 bg-surface">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-danger/5 border-b border-danger/20 text-ink-muted sticky top-0">
                  <tr>
                    <th className="p-2 w-24">Aba</th>
                    <th className="p-2 w-20">Linha</th>
                    <th className="p-2">Erro encontrado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {erros.map((erro, idx) => (
                    <tr key={idx}>
                      <td className="p-2 font-medium text-ink">{erro.aba}</td>
                      <td className="p-2 text-ink-muted">
                        {erro.linha ? `#${erro.linha}` : "—"}
                      </td>
                      <td className="p-2 text-danger">{erro.mensagem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pré-visualização */}
        {erros.length === 0 && itens.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-ink flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                Arquivo válido! {itens.length} presente(s) e{" "}
                {totalLinksVinculados} link(s) prontos para processar.
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto border border-border rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-page sticky top-0 border-b border-border text-ink-muted">
                  <tr>
                    <th className="p-2.5">Linha</th>
                    <th className="p-2.5">Presente</th>
                    {modo !== "links" && (
                      <>
                        <th className="p-2.5">Categoria</th>
                        <th className="p-2.5">Preço</th>
                      </>
                    )}
                    <th className="p-2.5">Links</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {itens.map((item, idx) => (
                    <tr key={`${item.linha}-${idx}`} className="bg-surface">
                      <td className="p-2.5 text-ink-muted">#{item.linha}</td>
                      <td className="p-2.5 font-medium text-ink max-w-[240px] truncate">
                        {item.entrada.titulo}
                      </td>
                      {modo !== "links" && (
                        <>
                          <td className="p-2.5">
                            <select
                              value={item.entrada.categoriaId}
                              onChange={(e) =>
                                handleAlterarCategoriaLinha(idx, e.target.value)
                              }
                              className="px-2 py-1 rounded-lg border border-border text-xs bg-page text-ink"
                            >
                              {CATEGORIAS_PRODUTO.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.nome}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2.5 text-ink">
                            R$ {item.entrada.preco.toFixed(2)}
                          </td>
                        </>
                      )}
                      <td className="p-2.5 text-ink-muted">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-page border border-border text-[11px]">
                          <LinkIcon className="w-3 h-3 text-primary" />
                          {item.entrada.links?.length || 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="pt-4 mt-4 border-t border-border flex justify-end gap-2">
          <button
            type="button"
            onClick={handleFechar}
            className="px-4 py-2 rounded-xl border border-border text-ink-muted hover:text-ink text-xs font-medium cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isImporting || erros.length > 0 || itens.length === 0}
            onClick={handleConfirmarImportacao}
            className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            {isImporting
              ? "Processando..."
              : modo === "criar"
              ? `Importar ${itens.length} presente(s)`
              : `Atualizar ${itens.length} presente(s)`}
          </button>
        </div>
      </div>
    </div>
  );
}