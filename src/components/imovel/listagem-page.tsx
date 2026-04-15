import { buscarImoveis } from "@/lib/api";
import { seoListagem, queryParaFiltros } from "@/lib/utils";
import { CardImovel } from "@/components/imovel/card-imovel";
import { BuscaAvancada } from "@/components/home/busca-avancada";
import type { Finalidade } from "@/types";

interface Props {
  finalidade: Finalidade;
  searchParams?: Record<string, string | string[] | undefined>;
}

const ORDENACOES = [
  { value: "recente", label: "Mais recentes" },
  { value: "preco_asc", label: "Menor preço" },
  { value: "preco_desc", label: "Maior preço" },
  { value: "area_desc", label: "Maior área" },
];

function normalizarSearchParams(
  searchParams?: Record<string, string | string[] | undefined>
) {
  const params = new URLSearchParams();

  if (!searchParams) return params;

  Object.entries(searchParams).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      if (value[0]) params.set(key, value[0]);
      return;
    }

    if (value !== undefined) {
      params.set(key, value);
    }
  });

  return params;
}

export async function ListagemPage({ finalidade, searchParams }: Props) {
  const params = normalizarSearchParams(searchParams);
  const filtros = queryParaFiltros(params);

  filtros.finalidade = finalidade;
  filtros.status = "ativo";

  const resultado = await buscarImoveis(filtros);
  const seo = seoListagem(finalidade);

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
          <p className="text-sm">
            Tente ampliar os filtros ou nos contate pelo WhatsApp.
          </p>
        </div>
      )}

      {resultado.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          {Array.from({ length: resultado.total_pages }, (_, i) => i + 1).map((p) => {
            const novosParams = new URLSearchParams(params);
            novosParams.set("page", String(p));

            return (
              <a
                key={p}
                href={`?${novosParams.toString()}`}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm transition-colors ${
                  p === resultado.page
                    ? "bg-blue-600 text-white"
                    : "border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                {p}
              </a>
            );
          })}
        </div>
      )}
    </main>
  );
}