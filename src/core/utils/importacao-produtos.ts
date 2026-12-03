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

export function baixarPlanilhaModeloLinksXlsx() {
  const wb = XLSX.utils.book_new();
  const dadosExemplo = [
    {
      Titulo: "Jogo de Panelas Tramontina",
      LojaNome: "Amazon",
      LojaLink: "https://www.amazon.com.br/exemplo",
    },
    {
      Titulo: "Jogo de Panelas Tramontina",
      LojaNome: "Magazine Luiza",
      LojaLink: "https://www.magazineluiza.com.br/exemplo",
    },
  ];

  const ws = XLSX.utils.json_to_sheet(dadosExemplo);
  XLSX.utils.book_append_sheet(wb, ws, "Links");
  XLSX.writeFile(wb, "modelo-atualizacao-links.xlsx");
}

export function baixarPlanilhaModeloXlsx() {
  const wb = XLSX.utils.book_new();

  const abaPresentes = [
    {
      titulo: "Jogo de Panelas Tramontina",
      descricao: "Jogo antiaderente com 5 peças",
      preco: 299.9,
      categoria: "Cozinha",
      url_imagem: "https://exemplo.com/panelas.jpg",
    },
  ];

  const abaLinks = [
    {
      Titulo: "Jogo de Panelas Tramontina",
      LojaNome: "Amazon",
      LojaLink: "https://www.amazon.com.br/exemplo",
    },
    {
      Titulo: "Jogo de Panelas Tramontina",
      LojaNome: "Magazine Luiza",
      LojaLink: "https://www.magazineluiza.com.br/exemplo",
    },
  ];

  const abaCategorias = CATEGORIAS_PRODUTO.map((cat) => ({
    Categoria: cat.nome,
  }));

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(abaPresentes),
    "Presentes"
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(abaLinks),
    "Links"
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(abaCategorias),
    "Categorias"
  );

  XLSX.writeFile(wb, "modelo-importacao-presentes.xlsx");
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
    const temCategoria = "categoria" in primeiraLinha;

    if (!temTitulo || !temPreco || !temImagem || !temCategoria) {
      erros.push({
        aba: "Presentes",
        linha: 1,
        mensagem:
          "Colunas obrigatórias ausentes na aba 'Presentes'. Verifique: titulo, preco, categoria e url_imagem.",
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
  const categoriasPermitidasTexto = CATEGORIAS_PRODUTO.map((c) => c.nome).join(
    ", "
  );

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
        mensagem:
          "O campo 'url_imagem' é obrigatório e deve ser um link válido (http/https).",
      });
    }

    const { categoriaId, reconhecida } = resolverCategoriaId(categoriaBruta);
    if (!categoriaBruta) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: `O campo 'categoria' é obrigatório. Valores permitidos: ${categoriasPermitidasTexto}.`,
      });
    } else if (!reconhecida) {
      erros.push({
        aba: "Presentes",
        linha: numeroLinhaExcel,
        mensagem: `Categoria inválida ("${categoriaBruta}"). Use apenas uma das categorias permitidas: ${categoriasPermitidasTexto}.`,
      });
    }

    itensPrevia.push({
      linha: numeroLinhaExcel,
      categoriaReconhecida: reconhecida,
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

export function processarPlanilhaApenasLinksXlsx(buffer: ArrayBuffer): {
  valido: boolean;
  itens: ItemPreviaImportacao[];
  erros: ErroImportacaoPlanilha[];
} {
  const wb = XLSX.read(buffer, { type: "array" });
  const nomeAbaLinks =
    wb.SheetNames.find((n) => n.trim().toLowerCase() === "links") ||
    wb.SheetNames[0];

  if (!nomeAbaLinks) {
    return {
      valido: false,
      itens: [],
      erros: [{ aba: "Links", mensagem: "Nenhuma aba encontrada no arquivo." }],
    };
  }

  const linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wb.Sheets[nomeAbaLinks],
    { defval: "" }
  );

  const erros: ErroImportacaoPlanilha[] = [];

  if (linhas.length === 0) {
    erros.push({ aba: "Links", mensagem: "A aba de links está vazia." });
    return { valido: false, itens: [], erros };
  }

  if (linhas.length > 300) {
    erros.push({
      aba: "Links",
      mensagem: "Limite máximo de 300 linhas excedido.",
    });
    return { valido: false, itens: [], erros };
  }

  const agrupado = new Map<
    string,
    {
      linhaInicial: number;
      tituloOriginal: string;
      links: { tipo: string; url: string }[];
    }
  >();

  linhas.forEach((row, index) => {
    const numeroLinha = index + 2;
    const titulo = String(row.Titulo ?? row.titulo ?? "").trim();
    const lojaNome = String(
      row.LojaNome ?? row.lojaNome ?? row.tipo ?? ""
    ).trim();
    const lojaLink = String(
      row.LojaLink ?? row.lojaLink ?? row.url ?? ""
    ).trim();

    if (!titulo) {
      erros.push({
        aba: "Links",
        linha: numeroLinha,
        mensagem: "Coluna 'Titulo' obrigatória.",
      });
      return;
    }
    if (!lojaNome) {
      erros.push({
        aba: "Links",
        linha: numeroLinha,
        mensagem: "Coluna 'LojaNome' obrigatória.",
      });
      return;
    }
    if (!lojaLink || !/^https?:\/\//i.test(lojaLink)) {
      erros.push({
        aba: "Links",
        linha: numeroLinha,
        mensagem:
          "Coluna 'LojaLink' inválida (deve começar com http:// ou https://).",
      });
      return;
    }

    const chave = titulo.toLowerCase();
    const atual = agrupado.get(chave);
    if (atual) {
      atual.links.push({ tipo: lojaNome, url: lojaLink });
    } else {
      agrupado.set(chave, {
        linhaInicial: numeroLinha,
        tituloOriginal: titulo,
        links: [{ tipo: lojaNome, url: lojaLink }],
      });
    }
  });

  if (erros.length > 0) {
    return { valido: false, itens: [], erros };
  }

  const itens: ItemPreviaImportacao[] = Array.from(agrupado.values()).map(
    (grupo) => ({
      linha: grupo.linhaInicial,
      categoriaReconhecida: true,
      entrada: {
        titulo: grupo.tituloOriginal,
        descricao: "",
        preco: 0,
        categoriaId: CATEGORIAS_PRODUTO[0].id,
        urlImagem: "",
        links: grupo.links,
      },
    })
  );

  return { valido: true, itens, erros: [] };
}