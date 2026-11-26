"use client";

import { useState } from "react";
import { Save, QrCode, Calendar, Upload, Palette } from "lucide-react";
import { AdminConfiguracao } from "@/core/entities/admin-configuracao";
import { adminConfiguracaoService } from "@/core/services/admin-configuracao.service";
import {
  COR_PADRAO_FALLBACK,
  FONTE_PADRAO_FALLBACK,
  OPCOES_FONTES_SUGERIDAS,
  normalizarCorHex,
} from "@/shared/components/AplicadorTemaSite";

interface TabAdminConfiguracaoProps {
  configuracaoInicial: AdminConfiguracao;
  onSaved: (atualizado: AdminConfiguracao, mensagem: string) => void;
}

export function TabAdminConfiguracao({
  configuracaoInicial,
  onSaved,
}: TabAdminConfiguracaoProps) {
  const [formulario, setFormulario] =
    useState<AdminConfiguracao>(configuracaoInicial);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [corPrimaria, setCorPrimaria] = useState(
    configuracaoInicial.corPrimaria || COR_PADRAO_FALLBACK
  );
  const [fontePrincipal, setFontePrincipal] = useState(
    configuracaoInicial.fontePrincipal || FONTE_PADRAO_FALLBACK
  );
  const [urlFotoCasal, setUrlFotoCasal] = useState(
    configuracaoInicial.urlFotoCasal || ""
  );
  const [enviandoFotoCasal, setEnviandoFotoCasal] = useState(false);

  const handleChange = (campo: keyof AdminConfiguracao, valor: string) => {
    setFormulario((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingQr(true);
      const formData = new FormData();
      formData.append("arquivo", file);
      formData.append("tipo", "pix");

      const resp = await fetch("/api/upload-local", {
        method: "POST",
        body: formData,
      });
      const dados = await resp.json();

      if (!resp.ok) {
        throw new Error(dados.erro || "Erro ao enviar QR Code.");
      }

      handleChange("urlQrCodePix", dados.url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha no upload do QR Code.");
    } finally {
      setIsUploadingQr(false);
    }
  };

  const handleFotoCasalUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setEnviandoFotoCasal(true);
      const formData = new FormData();
      formData.append("arquivo", file);
      formData.append("tipo", "casal");

      const resp = await fetch("/api/upload-local", {
        method: "POST",
        body: formData,
      });
      const dados = await resp.json();

      if (!resp.ok) {
        throw new Error(dados.erro || "Erro ao enviar foto.");
      }

      setUrlFotoCasal(dados.url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha no upload.");
    } finally {
      setEnviandoFotoCasal(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const corSegura = normalizarCorHex(corPrimaria);
      const fonteSegura = fontePrincipal.trim() || FONTE_PADRAO_FALLBACK;

      const dadosAtualizados: AdminConfiguracao = {
        ...formulario,
        corPrimaria: corSegura,
        fontePrincipal: fonteSegura,
        urlFotoCasal,
      };

      setCorPrimaria(corSegura);
      setFontePrincipal(fonteSegura);
      setFormulario(dadosAtualizados);

      await adminConfiguracaoService.salvar(dadosAtualizados);
      onSaved(dadosAtualizados, "Configurações salvas com sucesso!");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Bloco Pix */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <QrCode className="w-4 h-4 text-accent" />
          <h2 className="text-base font-semibold text-ink">
            Configurações do Pix
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Tipo de chave
            </label>
            <select
              value={formulario.tipoChavePix}
              onChange={(e) => handleChange("tipoChavePix", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="E-mail">E-mail</option>
              <option value="Celular">Celular</option>
              <option value="CPF">CPF</option>
              <option value="Chave Aleatória">Chave Aleatória</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink mb-1">
              Chave Pix
            </label>
            <input
              type="text"
              required
              value={formulario.chavePix}
              onChange={(e) => handleChange("chavePix", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nome do favorecido / titular
            </label>
            <input
              type="text"
              required
              value={formulario.nomeFavorecidoPix}
              onChange={(e) =>
                handleChange("nomeFavorecidoPix", e.target.value)
              }
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Instituição / Banco
            </label>
            <input
              type="text"
              required
              value={formulario.bancoPix}
              onChange={(e) => handleChange("bancoPix", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Imagem do QR Code Pix (Upload Local) */}
        <div className="pt-2 border-t border-border/60">
          <label className="block text-xs font-medium text-ink mb-2">
            Imagem do QR Code (opcional)
          </label>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border border-border bg-page flex items-center justify-center shrink-0">
              {formulario.urlQrCodePix ? (
                <img
                  src={formulario.urlQrCodePix}
                  alt="QR Code Pix"
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <span className="text-[11px] text-ink-muted text-center px-2">
                  Sem QR Code
                </span>
              )}
            </div>

            <div className="flex-1 w-full space-y-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  {isUploadingQr ? "Enviando..." : "Anexar QR Code"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleQrUpload}
                    disabled={isUploadingQr}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  value={formulario.urlQrCodePix || ""}
                  onChange={(e) => handleChange("urlQrCodePix", e.target.value)}
                  placeholder="/uploads/pix-... ou URL externa"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <p className="text-[11px] text-ink-muted">
                JPG, PNG, WEBP ou GIF (máx. 5 MB). Ao anexar um novo QR Code, o
                anterior é substituído automaticamente no projeto.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bloco Evento */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <Calendar className="w-4 h-4 text-primary" />
          <h2 className="text-base font-semibold text-ink">
            Informações do Evento
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nome do casal
            </label>
            <input
              type="text"
              required
              value={formulario.nomeCasal}
              onChange={(e) => handleChange("nomeCasal", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Data e horário
            </label>
            <input
              type="text"
              required
              value={formulario.dataEvento}
              onChange={(e) => handleChange("dataEvento", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nome do local
            </label>
            <input
              type="text"
              required
              value={formulario.nomeLocal}
              onChange={(e) => handleChange("nomeLocal", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Endereço completo
            </label>
            <input
              type="text"
              required
              value={formulario.endereco}
              onChange={(e) => handleChange("endereco", e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Link do Google Maps
          </label>
          <input
            type="url"
            value={formulario.urlMapa}
            onChange={(e) => handleChange("urlMapa", e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Mensagem de boas-vindas
          </label>
          <textarea
            rows={2}
            value={formulario.mensagemBoasVindas}
            onChange={(e) => handleChange("mensagemBoasVindas", e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
        </div>
      </div>

      {/* Bloco Configurações do Site */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <Palette className="w-4 h-4 text-primary" />
          <div>
            <h2 className="text-base font-semibold text-ink">
              Configurações do Site
            </h2>
            <p className="text-xs text-ink-muted">
              Personalize a cor principal, a fonte e a foto inicial do casal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Cor Principal */}
          <div>
            <label className="block text-xs font-medium text-ink mb-2">
              Cor Principal do Site
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                "#b45309",
                "#be123c",
                "#15803d",
                "#1d4ed8",
                "#6d28d9",
                "#334155",
              ].map((corSugerida) => (
                <button
                  key={corSugerida}
                  type="button"
                  onClick={() => setCorPrimaria(corSugerida)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                    corPrimaria.toLowerCase() === corSugerida
                      ? "border-ink scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: corSugerida }}
                  title={corSugerida}
                />
              ))}

              <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl border border-border bg-page/50 text-xs text-ink cursor-pointer">
                <input
                  type="color"
                  value={normalizarCorHex(corPrimaria)}
                  onChange={(e) => setCorPrimaria(e.target.value)}
                  className="w-5 h-5 border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={corPrimaria}
                  onChange={(e) => setCorPrimaria(e.target.value)}
                  placeholder="#b45309"
                  maxLength={7}
                  className="w-16 bg-transparent font-mono uppercase text-[11px] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Fonte do Site */}
          <div>
            <label className="block text-xs font-medium text-ink mb-2">
              Fonte Principal (Google Fonts)
            </label>
            <input
              type="text"
              list="lista-fontes-google"
              value={fontePrincipal}
              onChange={(e) => setFontePrincipal(e.target.value)}
              placeholder="Escolha na lista ou digite o nome da fonte..."
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-page/50 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <datalist id="lista-fontes-google">
              {OPCOES_FONTES_SUGERIDAS.map((fonte) => (
                <option key={fonte.id} value={fonte.id}>
                  {fonte.nome}
                </option>
              ))}
            </datalist>
            <p className="text-[11px] text-ink-muted mt-1">
              Selecione uma sugestão ou digite qualquer fonte do Google Fonts.
              Valores inválidos voltam para o padrão.
            </p>
          </div>
        </div>

        {/* Foto Inicial do Casal */}
        <div className="pt-4 border-t border-border/60">
          <label className="block text-xs font-medium text-ink mb-2">
            Foto Inicial do Casal
          </label>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-28 h-28 rounded-2xl overflow-hidden border border-border bg-page flex items-center justify-center shrink-0">
              {urlFotoCasal ? (
                <img
                  src={urlFotoCasal}
                  alt="Foto do casal"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] text-ink-muted text-center px-2">
                  Sem foto anexada
                </span>
              )}
            </div>

            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {enviandoFotoCasal ? "Enviando foto..." : "Anexar foto do casal"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={enviandoFotoCasal}
                  onChange={handleFotoCasalUpload}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-ink-muted">
                JPG, PNG, WEBP ou GIF (máx. 5 MB). Ao anexar uma nova foto, a
                anterior é substituída automaticamente no projeto.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || isUploadingQr || enviandoFotoCasal}
          className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? "Salvando..." : "Salvar configurações"}
        </button>
      </div>
    </form>
  );
}