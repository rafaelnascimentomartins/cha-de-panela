import * as XLSX from "xlsx";
import { CATEGORIAS_PRODUTO } from "../entities/produto-categoria";
import { ProdutoLink } from "../entities/produto";
import { ProdutoEntrada } from "../services/produto.service";

export interface ErroImportacaoPlanilha {
  aba: "Presentes" | "Links" | "Arquivo";
  linha?: number;
  mensagem: string;
}

export interface ItemPreviaImportacao {
  linha: number;
  entrada: ProdutoEntrada;
  categoriaReconhecida: boolean;
}

export interface ResultadoValidacaoPlanilha {
  valido: boolean;
  itens: ItemPreviaImportacao[];
  erros: ErroImportacaoPlanilha[];
}

const LIMITE_MAXIMO_LINHAS = 300;

function normalizarTexto(texto: string): string {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function urlEhValida(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function resolverCategoriaId(valorPlanilha: string): {
  categoriaId: string;
  reconhecida: boolean;
} {
  const limpo = normalizarTexto(valorPlanilha);
  if (!limpo) {
    return { categoriaId: CATEGORIAS_PRODUTO[0].id, reconhecida: false };
  }

  const encontrada = CATEGORIAS_PRODUTO.find(
    (cat) =>
      normalizarTexto(cat.id) === limpo || normalizarTexto(cat.nome) === limpo
  );

  if (encontrada) {
    return { categoriaId: encontrada.id, reconhecida: true };
  }

  return { categoriaId: CATEGORIAS_PRODUTO[0].id, reconhecida: false };
}

export function baixarPlanilhaModeloXlsx() {
  const wb = XLSX.utils.book_new();

  // Aba 1: Presentes
  const dadosPresentes = [
    {
      titulo: "Jogo de Panelas Antiaderente 5 Peças",
      categoria: CATEGORIAS_PRODUTO[0]?.nome || "Cozinha",
      preco: 289.9,
      url_imagem: "https://exemplo.com/foto-panela.jpg",
      descricao: "Cor grafite com tampas de vidro",
    },
    {
      titulo: "Cafeteira Elétrica Inox",
      categoria: CATEGORIAS_PRODUTO[0]?.nome || "Cozinha",
      preco: 179.0,
      url_imagem: "https://exemplo.com/foto-cafeteira.jpg",
      descricao: "Jarra de 1,5L - 110v",
    },
  ];
  const wsPresentes = XLSX.utils.json_to_sheet(dadosPresentes);
  wsPresentes["!cols"] = [
    { wch: 38 },
    { wch: 22 },
    { wch: 12 },
    { wch: 42 },
    { wch: 35 },
  ];
  XLSX.utils.book_append_sheet(wb, wsPresentes, "Presentes");

  // Aba 2: Links (N links por Titulo)
  const dadosLinks = [
    {
      Titulo: "Jogo de Panelas Antiaderente 5 Peças",
      LojaNome: "Amazon",
      LojaLink: "https://www.amazon.com.br/exemplo-panela",
    },
    {
      Titulo: "Jogo de Panelas Antiaderente 5 Peças",
      LojaNome: "Mercado Livre",
      LojaLink: "https://www.mercadolivre.com.br/exemplo-panela",
    },
    {
      Titulo: "Cafeteira Elétrica Inox",
      LojaNome: "Magazine Luiza",
      LojaLink: "https://www.magazineluiza.com.br/exemplo-cafeteira",
    },
  ];
  const wsLinks = XLSX.utils.json_to_sheet(dadosLinks);
  wsLinks["!cols"] = [{ wch: 38 }, { wch: 22 }, { wch: 48 }];
  XLSX.utils.book_append_sheet(wb, wsLinks, "Links");

  // Aba 3: Referência de Categorias Válidas
  const dadosCategorias = CATEGORIAS_PRODUTO.map((cat) => ({
    Categorias_Aceitas: cat.nome,
  }));
  const wsCategorias = XLSX.utils.json_to_sheet(dadosCategorias);
  wsCategorias["!cols"] = [{ wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsCategorias, "Categorias_Validas");

  XLSX.writeFile(wb, "modelo-presentes-cha-de-panela.xlsx");
}

function mapearColunas(
  linhaObj: Record<string, unknown>
): Record<string, string> {
  const mapeado: Record<string, string> = {};
  for (const [chave, valor] of Object.entries(linhaObj)) {
    const chaveNormalizada = normalizarTexto(chave).replace(/\s+/g, "_");
    mapeado[chaveNormalizada] = valor != null ? String(valor).trim() : "";
  }
  return mapeado;
}

export function processarPlanilhaXlsx(
  buffer: ArrayBuffer
): ResultadoValidacaoPlanilha {
  const erros: ErroImportacaoPlanilha[] = [];
  const wb = XLSX.read(buffer, { type: "array" });

  // Localiza aba Presentes (ou usa a 1ª aba)
  const nomeAbaPresentes =
    wb.SheetNames.find((n) => normalizarTexto(n) === "presentes") ||
    wb.SheetNames[0];

  if (!nomeAbaPresentes) {
    return {
      valido: false,
      itens: [],
      erros: [{ aba: "Arquivo", mensagem: "Nenhuma aba encontrada na planilha." }],
    };
  }

  const linhasPresentesBrutas = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wb.Sheets[nomeAbaPresentes],
    { defval: "" }
  );

  if (linhasPresentesBrutas.length === 0) {
    erros.push({
      aba: "Presentes",
      mensagem: "A aba 'Presentes' está vazia.",
    });
  }

  if (linhasPresentesBrutas.length > LIMITE_MAXIMO_LINHAS) {
    erros.push({
      aba: "Presentes",
      mensagem: `A aba 'Presentes' possui ${linhasPresentesBrutas.length} linhas. O limite máximo é de ${LIMITE_MAXIMO_LINHAS} linhas por arquivo.`,
    });
  }

  // Valida cabeçalhos da aba Presentes
  if (linhasPresentesBrutas.length > 0) {
    const primeiraLinha = mapearColunas(linhasPresentesBrutas[0]);
    const temTitulo = "titulo" in primeiraLinha;
    const temPreco = "preco" in primeiraLinha;
    const temImagem = "url_imagem" in primeiraLinha;

    if (!temTitulo || !temPreco || !temImagem) {
      erros.push({
        aba: "Presentes",
        linha: 1,
        mensagem:
          "Colunas obrigatórias ausentes na aba 'Presentes'. Verifique: titulo, preco e url_imagem.",
      });
      return { valido: false, itens: [], erros };
    }
  }

  // Processa Aba 2 (Links) se existir
  const nomeAbaLinks = wb.SheetNames.find(
    (n) => normalizarTexto(n) === "links"
  );
  const linksPorTituloNormalizado = new Map<string, ProdutoLink[]>();
  const titulosPresentesNormalizados = new Set<string>();

  // Pré-coleta títulos válidos da aba Presentes para validar FK e duplicidade
  const itensPrevia: ItemPreviaImportacao[] = [];

  linhasPresentesBrutas.forEach((raw, idx) => {
    const numeroLinhaExcel = idx + 2;
    const cols = mapearColunas(raw);

    const titulo = cols["titulo"] || "";
    const categoriaBruta = cols["categoria"] || "";
    const precoTexto = (cols["preco"] || "")
      .replace("R$", "")
      .replace(/\s+/g, "")
      .replace(",", ".");
    const urlImagem = cols["url_imagem"] || "";
    const descricao = cols["descricao"] || "";

    const tituloNorm = normalizarTexto(titulo);

    if (!titulo) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: "O campo 'titulo' é obrigatório.",
      });
    } else if (titulosPresentesNormalizados.has(tituloNorm)) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: `Título duplicado ("${titulo}"). Cada presente precisa ter um título único para vincular os links.`,
      });
    } else {
      titulosPresentesNormalizados.add(tituloNorm);
    }

    const preco = Number(precoTexto);
    if (!precoTexto || Number.isNaN(preco) || preco <= 0) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: `Preço inválido ("${cols["preco"] || ""}"). Informe um valor maior que zero.`,
      });
    }

    if (!urlImagem || !urlEhValida(urlImagem)) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: "O campo 'url_imagem' é obrigatório e deve ser um link válido (http/https).",
      });
    }

    const { categoriaId, reconhecida } = resolverCategoriaId(categoriaBruta);
    if (categoriaBruta && !reconhecida) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: `Categoria inválida ("${categoriaBruta}"). Use exatamente uma das categorias permitidas.`,
      });
    }

    itensPrevia.push({
      linha: numeroLinhaExcel,
      categoriaReconhecida: reconhecida || !categoriaBruta,
      entrada: {
        titulo,
        descricao,
        preco: Number.isNaN(preco) ? 0 : preco,
        categoriaId,
        urlImagem,
        links: [],
      },
    });
  });

  // Valida Aba Links
  if (nomeAbaLinks) {
    const linhasLinksBrutas = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      wb.Sheets[nomeAbaLinks],
      { defval: "" }
    );

    if (linhasLinksBrutas.length > LIMITE_MAXIMO_LINHAS) {
      erros.push({
        aba: "Links",
        mensagem: `A aba 'Links' possui ${linhasLinksBrutas.length} linhas. O limite máximo é de ${LIMITE_MAXIMO_LINHAS} linhas por arquivo.`,
      });
    }

    if (linhasLinksBrutas.length > 0) {
      const primeiraLinhaLink = mapearColunas(linhasLinksBrutas[0]);
      if (
        !("titulo" in primeiraLinhaLink) ||
        !("lojanome" in primeiraLinhaLink) ||
        !("lojalink" in primeiraLinhaLink)
      ) {
        erros.push({
          aba: "Links",
          linha: 1,
          mensagem:
            "Colunas obrigatórias ausentes na aba 'Links'. Verifique: Titulo, LojaNome e LojaLink.",
        });
        return { valido: false, itens: [], erros };
      }
    }

    linhasLinksBrutas.forEach((raw, idx) => {
      const numeroLinhaExcel = idx + 2;
      const cols = mapearColunas(raw);

      const tituloFk = cols["titulo"] || "";
      const lojaNome = cols["lojanome"] || "";
      const lojaLink = cols["lojalink"] || "";

      // Ignora linha totalmente em branco
      if (!tituloFk && !lojaNome && !lojaLink) return;

      const tituloNorm = normalizarTexto(tituloFk);

      if (!tituloFk) {
        erros.push({
          aba: "Links",
          linha: numeroLinhaExcel,
          mensagem: "O campo 'Titulo' (FK) é obrigatório.",
        });
      } else if (!titulosPresentesNormalizados.has(tituloNorm)) {
        erros.push({
          aba: "Links",
          linha: numeroLinhaExcel,
          mensagem: `O título "${tituloFk}" não foi encontrado na aba 'Presentes'.`,
        });
      }

      if (!lojaNome) {
        erros.push({
          aba: "Links",
          linha: numeroLinhaExcel,
          mensagem: "O campo 'LojaNome' é obrigatório.",
        });
      }

      if (!lojaLink || !urlEhValida(lojaLink)) {
        erros.push({
          aba: "Links",
          linha: numeroLinhaExcel,
          mensagem: `O campo 'LojaLink' é obrigatório e precisa ser uma URL válida (http/https).`,
        });
      }

      if (tituloFk && lojaNome && lojaLink && urlEhValida(lojaLink)) {
        const listaAtual = linksPorTituloNormalizado.get(tituloNorm) || [];
        listaAtual.push({ tipo: lojaNome, url: lojaLink });
        linksPorTituloNormalizado.set(tituloNorm, listaAtual);
      }
    });
  }

  // Associa os links validados a cada presente
  const itensComLinks = itensPrevia.map((item) => {
    const tituloNorm = normalizarTexto(item.entrada.titulo);
    return {
      ...item,
      entrada: {
        ...item.entrada,
        links: linksPorTituloNormalizado.get(tituloNorm) || [],
      },
    };
  });

  return {
    valido: erros.length === 0 && itensComLinks.length > 0,
    itens: erros.length === 0 ? itensComLinks : [],
    erros,
  };
}