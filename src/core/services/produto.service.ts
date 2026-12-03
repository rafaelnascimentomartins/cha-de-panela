import {
  collection,
  getDocs,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  writeBatch,
  runTransaction,
  onSnapshot,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { Produto, ProdutoComVisitante, ProdutoLink } from "../entities/produto";
import { Visitante } from "../entities/visitante";
import { appConfig } from "../config/app-config";
import { bancoMockClient } from "./banco-mock-client";

export type ProdutoEntrada = Omit<
  Produto,
  "id" | "visitanteId" | "mensagemReserva"
>;

export const produtoService = {
  async obterTodos(): Promise<Produto[]> {
    if (appConfig.usarBancoMock) {
      const bancoMock = await bancoMockClient.ler();
      return bancoMock.produtos;
    }

    const consulta = query(
      collection(db, "produtos"),
      orderBy("titulo", "asc")
    );

    const snapshot = await getDocs(consulta);

    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Produto, "id">),
    }));
  },

  async obterTodosComVisitantes(): Promise<ProdutoComVisitante[]> {
    if (appConfig.usarBancoMock) {
      const { produtos, visitantes } = await bancoMockClient.ler();
      const mapaVisitantes = new Map(visitantes.map((v) => [v.id, v]));

      return produtos.map((produto) => ({
        ...produto,
        visitante: produto.visitanteId
          ? mapaVisitantes.get(produto.visitanteId) ?? null
          : null,
      }));
    }

    const [produtosSnap, visitantesSnap] = await Promise.all([
      getDocs(query(collection(db, "produtos"), orderBy("titulo", "asc"))),
      getDocs(collection(db, "visitantes")),
    ]);

    const mapaVisitantes = new Map<string, Visitante>();
    visitantesSnap.docs.forEach((item) => {
      mapaVisitantes.set(item.id, {
        id: item.id,
        ...(item.data() as Omit<Visitante, "id">),
      });
    });

    return produtosSnap.docs.map((item) => {
      const produto = {
        id: item.id,
        ...(item.data() as Omit<Produto, "id">),
      };

      return {
        ...produto,
        visitante: produto.visitanteId
          ? mapaVisitantes.get(produto.visitanteId) ?? null
          : null,
      };
    });
  },

  async enviarImagem(arquivo: File): Promise<string> {
    if (appConfig.usarBancoMock) {
      const formData = new FormData();
      formData.append("file", arquivo);

      const resposta = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!resposta.ok) throw new Error("Falha ao enviar imagem");
      const dados = await resposta.json();
      return dados.url;
    }

    const referenciaStorage = ref(
      storage,
      `produtos/${Date.now()}-${arquivo.name}`
    );
    await uploadBytes(referenciaStorage, arquivo);
    return getDownloadURL(referenciaStorage);
  },

  async incluir(entrada: ProdutoEntrada): Promise<Produto> {
    if (appConfig.usarBancoMock) {
      const novoProduto: Produto = {
        ...entrada,
        id: crypto.randomUUID(),
        visitanteId: null,
        mensagemReserva: "",
      };

      await bancoMockClient.atualizarProdutos((produtos) => [
        ...produtos,
        novoProduto,
      ]);
      return novoProduto;
    }

    const docRef = await addDoc(collection(db, "produtos"), {
      ...entrada,
      visitanteId: null,
      mensagemReserva: "",
    });

    return {
      ...entrada,
      id: docRef.id,
      visitanteId: null,
      mensagemReserva: "",
    };
  },

  async atualizar(produtoId: string, entrada: ProdutoEntrada): Promise<void> {
    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarProdutos((produtos) =>
        produtos.map((p) => (p.id === produtoId ? { ...p, ...entrada } : p))
      );
      return;
    }

    await updateDoc(doc(db, "produtos", produtoId), { ...entrada });
  },

  async excluir(produtoId: string): Promise<void> {
    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarProdutos((produtos) =>
        produtos.filter((p) => p.id !== produtoId)
      );
      return;
    }

    await deleteDoc(doc(db, "produtos", produtoId));
  },

  observarTodos(aoAtualizar: (produtos: Produto[]) => void): () => void {
    if (appConfig.usarBancoMock) {
      const carregar = () => {
        this.obterTodos().then(aoAtualizar).catch(console.error);
      };
      carregar();
      const intervalo = setInterval(carregar, 5000);
      return () => clearInterval(intervalo);
    }

    const consulta = query(
      collection(db, "produtos"),
      orderBy("titulo", "asc")
    );

    return onSnapshot(
      consulta,
      (snapshot) => {
        const lista = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Produto, "id">),
        }));
        aoAtualizar(lista);
      },
      (error) => {
        console.error("Erro no listener em tempo real do Firestore:", error);
      }
    );
  },

  async reservar(
    produtoId: string,
    visitanteId: string,
    mensagem: string
  ): Promise<void> {
    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarProdutos((produtos) => {
        const alvo = produtos.find((p) => p.id === produtoId);
        if (alvo?.visitanteId) {
          throw new Error("PRODUTO_JA_RESERVADO");
        }
        return produtos.map((p) =>
          p.id === produtoId
            ? { ...p, visitanteId, mensagemReserva: mensagem || "" }
            : p
        );
      });
      return;
    }

    const produtoRef = doc(db, "produtos", produtoId);

    try {
      await runTransaction(db, async (transaction) => {
        const produtoSnap = await transaction.get(produtoRef);

        if (!produtoSnap.exists()) {
          throw new Error("PRODUTO_NAO_ENCONTRADO");
        }

        const dadosAtuais = produtoSnap.data();

        if (dadosAtuais.visitanteId) {
          throw new Error("PRODUTO_JA_RESERVADO");
        }

        transaction.update(produtoRef, {
          visitanteId,
          mensagemReserva: mensagem || "",
        });
      });
    } catch (error: unknown) {
      const err = error as { code?: string; message?: string };
      const textoErro = `${err?.code || ""} ${err?.message || ""}`.toLowerCase();

      if (
        textoErro.includes("permission-denied") ||
        textoErro.includes("insufficient permissions") ||
        textoErro.includes("produto_ja_reservado")
      ) {
        throw new Error("PRODUTO_JA_RESERVADO");
      }

      throw error;
    }
  },

  async desfazerReserva(produtoId: string): Promise<void> {
    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarProdutos((produtos) =>
        produtos.map((p) =>
          p.id === produtoId
            ? { ...p, visitanteId: null, mensagemReserva: "" }
            : p
        )
      );
      return;
    }

    await updateDoc(doc(db, "produtos", produtoId), {
      visitanteId: null,
      mensagemReserva: "",
    });
  },

  async incluirEmLote(entradas: ProdutoEntrada[]): Promise<Produto[]> {
    if (entradas.length === 0) return [];
    if (entradas.length > 300) {
      throw new Error("O limite máximo por importação é de 300 itens.");
    }

    if (appConfig.usarBancoMock) {
      const novos: Produto[] = [];
      for (const entrada of entradas) {
        const criado = await this.incluir(entrada);
        novos.push(criado);
      }
      return novos;
    }

    const batch = writeBatch(db);
    const colecaoRef = collection(db, "produtos");
    const produtosCriados: Produto[] = [];

    for (const entrada of entradas) {
      const novoDocRef = doc(colecaoRef);
      const payload = {
        titulo: entrada.titulo,
        descricao: entrada.descricao || "",
        preco: Number(entrada.preco) || 0,
        categoriaId: entrada.categoriaId,
        urlImagem: entrada.urlImagem,
        links: entrada.links || [],
        reservado: false,
        reservadoPor: null,
        reservadoTelefone: null,
        reservadoEm: null,
        visitanteId: null,
        mensagemReserva: null,
      };

      batch.set(novoDocRef, payload);
      produtosCriados.push({
        id: novoDocRef.id,
        ...payload,
      });
    }

    await batch.commit();
    return produtosCriados;
  },
  async importarOuAtualizarEmLote(
    entradas: ProdutoEntrada[],
    apenasLinks = false
  ): Promise<{ criados: number; atualizados: number }> {
    if (entradas.length === 0) return { criados: 0, atualizados: 0 };
    if (entradas.length > 300) {
      throw new Error("O limite máximo por importação é de 300 itens.");
    }

    const existentes = await this.obterTodos();
    const mapaPorTitulo = new Map<string, Produto>();
    for (const item of existentes) {
      mapaPorTitulo.set(normalizarChave(item.titulo), item);
    }

    let criados = 0;
    let atualizados = 0;

    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarProdutos((produtos) => {
        const lista = [...produtos];

        for (const entrada of entradas) {
          const chave = normalizarChave(entrada.titulo);
          const idx = lista.findIndex((p) => normalizarChave(p.titulo) === chave);

          if (idx >= 0) {
            const atual = lista[idx];
            const linksMesclados = mesclarLinksProduto(atual.links, entrada.links);

            lista[idx] = apenasLinks
              ? { ...atual, links: linksMesclados }
              : {
                  ...atual,
                  titulo: entrada.titulo.trim(),
                  descricao: entrada.descricao || atual.descricao,
                  preco: entrada.preco > 0 ? Number(entrada.preco) : atual.preco,
                  categoriaId: entrada.categoriaId || atual.categoriaId,
                  urlImagem: entrada.urlImagem || atual.urlImagem,
                  links: linksMesclados,
                };
            atualizados++;
          } else if (!apenasLinks) {
            lista.push({
              ...entrada,
              id: crypto.randomUUID(),
              visitanteId: null,
              mensagemReserva: "",
            });
            criados++;
          }
        }

        return lista;
      });

      return { criados, atualizados };
    }

    const batch = writeBatch(db);
    const colecaoRef = collection(db, "produtos");

    for (const entrada of entradas) {
      const chave = normalizarChave(entrada.titulo);
      const existente = mapaPorTitulo.get(chave);

      if (existente) {
        const linksMesclados = mesclarLinksProduto(existente.links, entrada.links);
        const docRef = doc(db, "produtos", existente.id);

        if (apenasLinks) {
          batch.update(docRef, { links: linksMesclados });
        } else {
          batch.update(docRef, {
            titulo: entrada.titulo.trim(),
            descricao: entrada.descricao || existente.descricao || "",
            preco: entrada.preco > 0 ? Number(entrada.preco) : existente.preco,
            categoriaId: entrada.categoriaId || existente.categoriaId,
            urlImagem: entrada.urlImagem || existente.urlImagem,
            links: linksMesclados,
          });
        }
        atualizados++;
      } else if (!apenasLinks) {
        const novoDocRef = doc(colecaoRef);
        batch.set(novoDocRef, {
          titulo: entrada.titulo.trim(),
          descricao: entrada.descricao || "",
          preco: Number(entrada.preco) || 0,
          categoria: entrada.categoriaId,
          urlImagem: entrada.urlImagem,
          links: entrada.links || [],
          visitanteId: null,
          mensagemReserva: "",
        });
        criados++;
      }
    }

    await batch.commit();
    return { criados, atualizados };
  },
};

function normalizarChave(texto: string): string {
  return texto.trim().toLowerCase();
}

function mesclarLinksProduto(
  linksAtuais: ProdutoLink[] = [],
  linksNovos: ProdutoLink[] = []
): ProdutoLink[] {
  const resultado = [...linksAtuais];

  for (const novoLink of linksNovos) {
    const idxExistente = resultado.findIndex(
      (atual) => normalizarChave(atual.tipo) === normalizarChave(novoLink.tipo)
    );

    if (idxExistente >= 0) {
      resultado[idxExistente] = { ...resultado[idxExistente], url: novoLink.url };
    } else {
      resultado.push({ tipo: novoLink.tipo.trim(), url: novoLink.url.trim() });
    }
  }

  return resultado;
};