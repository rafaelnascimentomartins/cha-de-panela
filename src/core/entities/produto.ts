import { Visitante } from "./visitante";

export interface ProdutoLink {
  tipo: string;
  url: string;
}

export interface Produto {
  id: string;
  titulo: string;
  descricao: string;
  preco: number;
  urlImagem: string;
  categoriaId: string;
  visitanteId?: string | null;
  mensagemReserva?: string | null;
  links?: ProdutoLink[];
}

export interface ProdutoComVisitante extends Produto {
  visitante?: Visitante | null;
}