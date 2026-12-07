"use client";

import { useState, useEffect } from "react";
import { X, /* Upload, */ Plus, Trash2, Link as LinkIcon } from "lucide-react";
import { Produto, ProdutoLink } from "../../../core/entities/produto";
import { CATEGORIAS_PRODUTO } from "../../../core/entities/produto-categoria";
import {
  // produtoService,
  ProdutoEntrada,
} from "../../../core/services/produto.service";
import { adminResource } from "../../../core/resources/admin";

interface ModalProdutoFormProps {
  isOpen: boolean;
  editandoProduto: Produto | null;
  onClose: () => void;
  onSave: (entrada: ProdutoEntrada, produtoEditandoId?: string) => Promise<void>;
}

export function ModalProdutoForm({
  isOpen,
  editandoProduto,
  onClose,
  onSave,
}: ModalProdutoFormProps) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [categoriaId, setCategoriaId] = useState(CATEGORIAS_PRODUTO[0].id);
  const [urlImagem, setUrlImagem] = useState("");
  const [links, setLinks] = useState<ProdutoLink[]>([]);
  // const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editandoProduto) {
      setTitulo(editandoProduto.titulo);
      setDescricao(editandoProduto.descricao || "");
      setPreco(String(editandoProduto.preco));
      setCategoriaId(editandoProduto.categoriaId || CATEGORIAS_PRODUTO[0].id);
      setUrlImagem(editandoProduto.urlImagem);
      setLinks(editandoProduto.links ? [...editandoProduto.links] : []);
    } else {
      setTitulo("");
      setDescricao("");
      setPreco("");
      setCategoriaId(CATEGORIAS_PRODUTO[0].id);
      setUrlImagem("");
      setLinks([{ tipo: "", url: "" }]);
    }
  }, [editandoProduto, isOpen]);

  if (!isOpen) return null;

  const { modalFormulario } = adminResource;

  /*
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    try {
      setIsUploading(true);
      const urlEnviada = await produtoService.enviarImagem(arquivo);
      setUrlImagem(urlEnviada);
    } finally {
      setIsUploading(false);
    }
  };
  */

  const handleAddLink = () => {
    setLinks((prev) => [...prev, { tipo: "", url: "" }]);
  };

  const handleRemoveLink = (index: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLinkChange = (
    index: number,
    campo: keyof ProdutoLink,
    valor: string
  ) => {
    setLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [campo]: valor } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !urlImagem.trim() || !preco) return;

    const linksLimpos = links.filter(
      (link) => link.tipo.trim() !== "" && link.url.trim() !== ""
    );

    const entrada: ProdutoEntrada = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      preco: Number(String(preco).replace(",", ".")),
      categoriaId,
      urlImagem: urlImagem.trim(),
      links: linksLimpos,
    };

    try {
      setIsSaving(true);
      await onSave(entrada, editandoProduto?.id);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-surface border border-border rounded-2xl max-w-lg w-full p-6 shadow-xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-ink-muted hover:text-ink cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-semibold text-ink mb-4">
          {editandoProduto
            ? modalFormulario.tituloEditar
            : modalFormulario.tituloCriar}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              {modalFormulario.rotuloTitulo}
            </label>
            <input
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder={modalFormulario.placeholderTitulo}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {modalFormulario.rotuloCategoria}
              </label>
              <select
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {CATEGORIAS_PRODUTO.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                {modalFormulario.rotuloPreco}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="199.90"
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              {modalFormulario.rotuloDescricao}
            </label>
            <textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder={modalFormulario.placeholderDescricao}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              {modalFormulario.rotuloImagem}
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Upload desativado — usando URL direta da imagem
              <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {isUploading
                  ? modalFormulario.textoEnviando
                  : modalFormulario.botaoUpload}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
              */}

              <input
                type="url"
                required
                value={urlImagem}
                onChange={(e) => setUrlImagem(e.target.value)}
                placeholder={modalFormulario.placeholderUrlImagem}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {urlImagem && (
              <div className="mt-2 h-24 w-24 rounded-xl overflow-hidden border border-border bg-white p-1.5 flex items-center justify-center">
                <img
                  src={urlImagem}
                  alt="Preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-ink flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-primary" />
                {modalFormulario.rotuloLinks}
              </label>
              <button
                type="button"
                onClick={handleAddLink}
                className="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {modalFormulario.botaoAdicionarLink}
              </button>
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {links.map((link, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={link.tipo}
                    onChange={(e) =>
                      handleLinkChange(idx, "tipo", e.target.value)
                    }
                    placeholder={modalFormulario.placeholderLojaLink}
                    className="w-1/3 px-3 py-1.5 rounded-lg border border-border bg-page/50 text-ink text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) =>
                      handleLinkChange(idx, "url", e.target.value)
                    }
                    placeholder={modalFormulario.placeholderUrlLink}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-border bg-page/50 text-ink text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLink(idx)}
                    className="text-ink-muted hover:text-danger p-1 cursor-pointer"
                    aria-label="Remover link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-border flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border text-ink-muted hover:text-ink text-xs font-medium cursor-pointer"
            >
              {modalFormulario.botaoCancelar}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSaving
                ? modalFormulario.botaoSalvando
                : modalFormulario.botaoSalvar}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}