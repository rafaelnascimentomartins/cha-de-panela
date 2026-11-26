export interface AdminConfiguracao {
  nomeCasal: string;
  tituloEvento: string;
  mensagemBoasVindas: string;
  dataEvento: string;
  nomeLocal: string;
  endereco: string;
  urlMapa: string;
  tipoChavePix: string;
  chavePix: string;
  nomeFavorecidoPix: string;
  bancoPix: string;
  urlQrCodePix: string;
  corPrimaria?: string;
  fontePrincipal?: string;
  urlFotoCasal?: string;
}