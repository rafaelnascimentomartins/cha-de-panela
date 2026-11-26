export const siteResource = {
  // Identidade do evento
  tituloEvento: "Chá de Panela",
  nomeCasal: "Isabelle & Pedro",
  fotoCasal:
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&q=80", // Depois troque para "/couple.jpg"
  mensagemBoasVindas:
    "Estamos muito felizes em compartilhar esse momento com você. Escolha um presente abaixo para nos ajudar a montar o nosso novo lar!",
  detalhesEvento: {
    data: "14 de Dezembro de 2026 • 16h00",
    nomeLocal: "Salão de Festas Jardim Botânico",
    endereco: "Rua das Flores, 120 - Rio de Janeiro, RJ",
    urlMapa: "https://maps.google.com/?q=Jardim+Botanico+Rio+de+Janeiro",
  },
  // SEO (título da aba do navegador)
  meta: {
    titulo: "Chá de Panela • Isabelle & Pedro",
    descricao: "Lista de presentes do nosso chá de panela",
  },

  // Textos padrão da tela
  rotulos: {
    seloReservado: "Reservado",
    seloMinhaReserva: "Seu presente",
    botaoReservar: "Reservar",
    botaoIndisponivel: "Indisponível",
    botaoDesfazer: "Desfazer",
    botaoConfirmarDesfazer: "Confirmar?",
    botaoVerLinks: "Sugestões de onde comprar",
    filtroTodos: "Todos",
    filtroMinhasReservas: (quantidade: number) =>
      `Meus presentes (${quantidade})`,
    apenasDisponiveis: "Apenas disponíveis",
    ordenarPadrao: "Ordenar: Padrão",
    ordenarMenorPreco: "Menor preço",
    ordenarMaiorPreco: "Maior preço",
    filtroVazio: "Nenhum presente encontrado neste filtro.",
    textoProgresso: (reservados: number, total: number) =>
      `${reservados} de ${total} itens reservados`,
  },
  autenticacao: {
    saudacao: (nome: string) => `Olá, ${nome}`,
    botaoSair: "Sair",
  },
  rodape: {
    mensagem: "Feito com carinho para celebrar o nosso novo lar",
    linkAdmin: "Área dos noivos",
  },
};