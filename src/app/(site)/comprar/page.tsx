import type { Metadata } from "next";
import { Suspense } from "react";
import { buscarImoveis } from "../../../lib/api";
import { seoListagem, queryParaFiltros } from "../../../lib/utils";
import { CardImovel } from "../../../components/imovel/card-imovel";
import { BuscaAvancada } from "../../../components/home/busca-avancada";

interface Props {
  searchParams: Record<string, string>;
}

export async function generateMetadata(): Promise<Metadata> {
  const seo = seoListagem("venda");
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
  };
}

const ORDENACOES = [
  { value: "recente", label: "Mais recentes" },
  { value: "preco_asc", label: "Menor preço" },
  { value: "preco_desc", label: "Maior preço" },
  { value: "area_desc", label: "Maior área" },
];

export default async function ComprarPage({ searchParams }: Props) {
  const filtros = queryParaFiltros(new URLSearchParams(searchParams));
  filtros.finalidade = "venda";
  filtros.status = "ativo";

  const resultado = await buscarImoveis(filtros);
  const seo = seoListagem("venda");

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
      <h1 className="text-2xl font-medium text-zinc-900 dark:text-zinc-100 mb-6">
        {seo.title.split("|")[0].trim()}
      </h1>

      <div className="mb-6">
        <BuscaAvancada initialFiltros={filtros} compact />
      </div>

      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {resultado.total.toLocaleString("pt-BR")} imóveis encontrados
        </p>
        <div className="flex items-center gap-3">
          <select
            defaultValue={filtros.ordenar ?? "recente"}
            className="text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none"
          >
            {ORDENACOES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Suspense fallback={<GridSkeleton />}>
        {resultado.imoveis.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resultado.imoveis.map((im) => (
              <CardImovel key={im.id} imovel={im} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-zinc-400">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-base font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Nenhum imóvel encontrado
            </p>
            <p className="text-sm">Tente ampliar os filtros ou nos contate pelo WhatsApp.</p>
          </div>
        )}
      </Suspense>

      {resultado.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          {Array.from({ length: resultado.total_pages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`?${new URLSearchParams({
                ...Object.fromEntries(new URLSearchParams(searchParams)),
                page: String(p),
              })}`}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm transition-colors ${
                p === resultado.page
                  ? "bg-blue-600 text-white"
                  : "border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </main>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border border-zinc-100 dark:border-zinc-800 rounded-xl overflow-hidden animate-pulse">
          <div className="h-44 bg-zinc-100 dark:bg-zinc-800" />
          <div className="p-3 space-y-2">
            <div className="h-3 w-1/3 bg-zinc-100 dark:bg-zinc-800 rounded" />
            <div className="h-4 w-4/5 bg-zinc-100 dark:bg-zinc-800 rounded" />
            <div className="h-3 w-2/3 bg-zinc-100 dark:bg-zinc-800 rounded" />
            <div className="h-5 w-1/2 bg-zinc-100 dark:bg-zinc-800 rounded mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}