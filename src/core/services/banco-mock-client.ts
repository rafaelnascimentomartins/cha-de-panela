import { Produto } from "../entities/produto";
import { Visitante } from "../entities/visitante";
import { AdminConfiguracao } from "../entities/admin-configuracao";

export interface EsquemaBancoMock {
  produtos: Produto[];
  visitantes: Visitante[];
  configuracao?: Partial<AdminConfiguracao>;
}

export const bancoMockClient = {
  async ler(): Promise<EsquemaBancoMock> {
    const resposta = await fetch("/api/mock-db");
    const dados = await resposta.json();

    return {
      produtos: dados.produtos || [],
      visitantes: dados.visitantes || [],
      configuracao: dados.configuracao || {},
    };
  },

  async salvar(dados: EsquemaBancoMock): Promise<void> {
    await fetch("/api/mock-db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
  },

  async atualizarProdutos(
    transformar: (produtosAtuais: Produto[]) => Produto[]
  ): Promise<void> {
    const banco = await this.ler();
    banco.produtos = transformar(banco.produtos);
    await this.salvar(banco);
  },

  async atualizarVisitantes(
    transformar: (visitantesAtuais: Visitante[]) => Visitante[]
  ): Promise<void> {
    const banco = await this.ler();
    banco.visitantes = transformar(banco.visitantes);
    await this.salvar(banco);
  },
};