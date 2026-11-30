import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { AdminConfiguracao } from "../entities/admin-configuracao";
import { appConfig } from "../config/app-config";
import { siteResource } from "../resources/site";
import { modalPixResource } from "../resources/modal-pix.resource";
import { bancoMockClient } from "./banco-mock-client";

export const CONFIGURACAO_PADRAO: AdminConfiguracao = {
  nomeCasal: siteResource.nomeCasal,
  tituloEvento: siteResource.tituloEvento,
  mensagemBoasVindas: siteResource.mensagemBoasVindas,
  dataEvento: siteResource.detalhesEvento.data,
  nomeLocal: siteResource.detalhesEvento.nomeLocal,
  endereco: siteResource.detalhesEvento.endereco,
  urlMapa: siteResource.detalhesEvento.urlMapa,
  tipoChavePix: modalPixResource.tipoChave,
  chavePix: modalPixResource.chavePix,
  nomeFavorecidoPix: modalPixResource.nomeFavorecido,
  bancoPix: modalPixResource.nomeBanco,
  urlQrCodePix: modalPixResource.urlQrCode,
  corPrimaria: "#b45309",
  fontePrincipal: "Inter",
  urlFotoCasal: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&q=80",
};

export const adminConfiguracaoService = {
  async obter(): Promise<AdminConfiguracao> {
    if (appConfig.usarBancoMock) {
      const bancoMock = await bancoMockClient.ler();
      return { ...CONFIGURACAO_PADRAO, ...(bancoMock.configuracao || {}) };
    }

    const snapshot = await getDoc(doc(db, "configuracao", "geral"));
    if (!snapshot.exists()) return CONFIGURACAO_PADRAO;

    return {
      ...CONFIGURACAO_PADRAO,
      ...(snapshot.data() as Partial<AdminConfiguracao>),
    };
  },

  async salvar(configuracao: AdminConfiguracao): Promise<void> {
    if (appConfig.usarBancoMock) {
      const bancoMock = await bancoMockClient.ler();
      bancoMock.configuracao = configuracao;
      await bancoMockClient.salvar(bancoMock);
      return;
    }

    await setDoc(doc(db, "configuracao", "geral"), configuracao);
  },
  async enviarFotoLocal(
    arquivo: File,
    tipo: "casal" | "qrcode"
  ): Promise<string> {
    const formData = new FormData();
    formData.append("file", arquivo);
    formData.append("tipo", tipo);

    const resposta = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!resposta.ok) {
      throw new Error("Falha ao tentar salvar a foto localmente.");
    }

    const dados = await resposta.json();
    return dados.url;
  },
};