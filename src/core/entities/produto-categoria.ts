export interface ProdutoCategoria {
  id: string;
  nome: string;
}

export const CATEGORIAS_PRODUTO: ProdutoCategoria[] = [
  { id: "cozinha", nome: "Cozinha" },
  { id: "eletro", nome: "Eletrodomésticos" },
  { id: "cama-mesa-banho", nome: "Cama, Mesa e Banho" },
  { id: "sala-decoracao", nome: "Sala & Decoração" },
  { id: "area-servico", nome: "Área de Serviço" },
  { id: "banheiro", nome: "Banheiro" },
  { id: "outros", nome: "Outros" },
];