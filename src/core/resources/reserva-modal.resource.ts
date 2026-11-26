export const reservaModalResource = {
  identificacao: {
    titulo: "Quem está presenteando?",
    subtitulo: (tituloProduto: string) =>
      `Informe seu nome e WhatsApp para reservar "${tituloProduto}".`,
    rotuloNome: "Seu nome",
    placeholderNome: "Ex: Maria Silva",
    rotuloTelefone: "WhatsApp / Telefone",
    placeholderTelefone: "(11) 99999-9999",
    botaoEnviar: "Continuar",
  },

  confirmacao: {
    titulo: "Confirmar reserva",
    subtitulo: (tituloProduto: string) =>
      `Você está reservando "${tituloProduto}".`,
    rotuloMensagem: "Deixe uma mensagem para o casal (opcional)",
    placeholderMensagem: "Desejamos muitas felicidades nessa nova fase!",
    botaoEnviar: "Confirmar Reserva",
  },

  sucesso: {
    titulo: "Presente reservado!",
    subtitulo: (nome: string) =>
      `Muito obrigado, ${nome}! Separamos algumas sugestões de onde encontrar este item:`,
    prefixoLink: "Ver na",
    botaoVoltar: "Voltar para a lista",
  },
};