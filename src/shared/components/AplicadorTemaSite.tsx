"use client";

import { useEffect } from "react";

export const COR_PADRAO_FALLBACK = "#b45309";
export const FONTE_PADRAO_FALLBACK = "Inter";

export const OPCOES_FONTES_SUGERIDAS = [
  { id: "Inter", nome: "Inter (Padrão Clean)" },
  { id: "Playfair Display", nome: "Playfair Display (Clássica Serifada)" },
  { id: "Cormorant Garamond", nome: "Cormorant Garamond (Romântica)" },
  { id: "Cinzel", nome: "Cinzel (Sofisticada)" },
  { id: "Lora", nome: "Lora (Editorial Suave)" },
  { id: "Plus Jakarta Sans", nome: "Plus Jakarta Sans (Moderna)" },
  { id: "Montserrat", nome: "Montserrat (Geométrica)" },
  { id: "Poppins", nome: "Poppins (Arredondada)" },
  { id: "Quicksand", nome: "Quicksand (Delicada)" },
  { id: "Great Vibes", nome: "Great Vibes (Manuscrita / Convite)" },
  { id: "Dancing Script", nome: "Dancing Script (Caligrafia)" },
];

const REGEX_HEX_VALIDO = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export function normalizarCorHex(cor?: string): string {
  if (!cor) return COR_PADRAO_FALLBACK;
  const limpa = cor.trim();
  if (!REGEX_HEX_VALIDO.test(limpa)) {
    return COR_PADRAO_FALLBACK;
  }

  if (limpa.length === 4) {
    const r = limpa[1];
    const g = limpa[2];
    const b = limpa[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  return limpa;
}

function escurecerHex(hex: string, percentual = 12): string {
  const limpo = hex.replace("#", "");
  const num = parseInt(limpo, 16);
  const r = Math.max(0, ((num >> 16) & 255) - Math.round(2.55 * percentual));
  const g = Math.max(0, ((num >> 8) & 255) - Math.round(2.55 * percentual));
  const b = Math.max(0, (num & 255) - Math.round(2.55 * percentual));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function sanitizarNomeFonte(fonte?: string): string | null {
  if (!fonte) return null;
  const limpa = fonte.trim().replace(/[^a-zA-Z0-9\s-]/g, "");
  return limpa.length >= 2 ? limpa : null;
}

interface AplicadorTemaSiteProps {
  corPrimaria?: string;
  fontePrincipal?: string;
}

export function AplicadorTemaSite({
  corPrimaria,
  fontePrincipal,
}: AplicadorTemaSiteProps) {
  // 1. Aplica cor principal com fallback seguro
  useEffect(() => {
    const corSegura = normalizarCorHex(corPrimaria);
    document.documentElement.style.setProperty("--color-primary", corSegura);
    document.documentElement.style.setProperty(
      "--color-primary-hover",
      escurecerHex(corSegura, 12)
    );
  }, [corPrimaria]);

  // 2. Carrega fonte do Google Fonts e valida se existe antes de aplicar
  useEffect(() => {
    let cancelado = false;
    const nomeFonte = sanitizarNomeFonte(fontePrincipal);

    if (!nomeFonte || nomeFonte.toLowerCase() === "inter") {
      document.body.style.fontFamily = `'${FONTE_PADRAO_FALLBACK}', sans-serif`;
      return;
    }

    const linkId = "tema-fonte-dinamica";
    let linkEl = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!linkEl) {
      linkEl = document.createElement("link");
      linkEl.id = linkId;
      linkEl.rel = "stylesheet";
      document.head.appendChild(linkEl);
    }

    const aplicarFallback = () => {
      if (!cancelado) {
        document.body.style.fontFamily = `'${FONTE_PADRAO_FALLBACK}', sans-serif`;
      }
    };

    linkEl.onload = async () => {
      try {
        await document.fonts.load(`16px "${nomeFonte}"`);
        const existe = document.fonts.check(`16px "${nomeFonte}"`);
        if (!cancelado) {
          document.body.style.fontFamily = existe
            ? `'${nomeFonte}', '${FONTE_PADRAO_FALLBACK}', sans-serif`
            : `'${FONTE_PADRAO_FALLBACK}', sans-serif`;
        }
      } catch {
        aplicarFallback();
      }
    };

    linkEl.onerror = aplicarFallback;

    const nomeUrl = encodeURIComponent(nomeFonte).replace(/%20/g, "+");
    linkEl.href = `https://fonts.googleapis.com/css2?family=${nomeUrl}:wght@400;500;600;700&display=swap`;

    return () => {
      cancelado = true;
    };
  }, [fontePrincipal]);

  return null;
}