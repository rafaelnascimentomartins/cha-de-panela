"use client";

import { Phone, MessageSquareHeart, Gift, UserCheck } from "lucide-react";
import { ProdutoComVisitante } from "@/core/entities/produto";

interface TabAdminVisitantesProps {
  itens: ProdutoComVisitante[];
}

export function TabAdminVisitantes({ itens }: TabAdminVisitantesProps) {
  const itensReservados = itens.filter((item) => Boolean(item.visitanteId));

  const agrupadoPorVisitante = itensReservados.reduce<
    Record<
      string,
      {
        visitanteId: string;
        nome: string;
        telefone: string;
        produtos: ProdutoComVisitante[];
      }
    >
  >((acc, item) => {
    const visitanteId = item.visitanteId!;
    if (!acc[visitanteId]) {
      acc[visitanteId] = {
        visitanteId,
        nome: item.visitante?.nome || "Convidado",
        telefone: item.visitante?.telefone || "",
        produtos: [],
      };
    }
    acc[visitanteId].produtos.push(item);
    return acc;
  }, {});

  const listaVisitantes = Object.values(agrupadoPorVisitante).sort((a, b) =>
    a.nome.localeCompare(b.nome)
  );

  const formatarPreco = (valor: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);

  if (listaVisitantes.length === 0) {
    return (
      <p className="text-center text-sm text-ink-muted py-12">
        Nenhum convidado reservou presentes ainda.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {listaVisitantes.map((registro) => {
        const whatsappLimpo = registro.telefone.replace(/\D/g, "");
        const valorTotal = registro.produtos.reduce(
          (soma, produto) => soma + produto.preco,
          0
        );

        return (
          <div
            key={registro.visitanteId}
            className="bg-surface border border-border rounded-2xl p-5 shadow-2xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-ink">
                    {registro.nome}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {registro.produtos.length}{" "}
                    {registro.produtos.length === 1
                      ? "presente reservado"
                      : "presentes reservados"}{" "}
                    • Total estimado: {formatarPreco(valorTotal)}
                  </p>
                </div>
              </div>

              {whatsappLimpo && (
                <a
                  href={`https://wa.me/55${whatsappLimpo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors self-start sm:self-auto"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {registro.telefone}
                </a>
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              {registro.produtos.map((produto) => (
                <div
                  key={produto.id}
                  className="p-3 rounded-xl bg-page/70 border border-border/70 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5 text-primary" />
                      {produto.titulo}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatarPreco(produto.preco)}
                    </span>
                  </div>

                  {produto.mensagemReserva && (
                    <p className="text-xs text-ink-muted italic flex items-start gap-1.5">
                      <MessageSquareHeart className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      <span>&ldquo;{produto.mensagemReserva}&rdquo;</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}