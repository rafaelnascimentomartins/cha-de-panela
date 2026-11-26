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
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { Produto, ProdutoComVisitante } from "../entities/produto";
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

  async reservar(
    produtoId: string,
    visitanteId: string,
    mensagem: string
  ): Promise<void> {
    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarProdutos((produtos) =>
        produtos.map((p) =>
          p.id === produtoId
            ? { ...p, visitanteId, mensagemReserva: mensagem || "" }
            : p
        )
      );
      return;
    }

    await updateDoc(doc(db, "produtos", produtoId), {
      visitanteId,
      mensagemReserva: mensagem || "",
    });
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
};