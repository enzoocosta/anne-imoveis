"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FiltrosBusca, Finalidade, TipoImovel } from "../../types";
import { filtrosParaQuery } from "../../lib/utils";
const BAIRROS = [
  { slug: "saude", nome: "Saúde" },
  { slug: "vila-mariana", nome: "Vila Mariana" },
  { slug: "paraiso", nome: "Paraíso" },
  { slug: "moema", nome: "Moema" },
  { slug: "vila-clementino", nome: "Vila Clementino" },
  { slug: "jabaquara", nome: "Jabaquara" },
  { slug: "mirandopolis", nome: "Mirandópolis" },
  { slug: "planalto-paulista", nome: "Planalto Paulista" },
  { slug: "ipiranga", nome: "Ipiranga" },
];

const TIPOS: { value: TipoImovel; label: string }[] = [
  { value: "apartamento", label: "Apartamento" },
  { value: "casa", label: "Casa" },
  { value: "studio", label: "Studio" },
  { value: "cobertura", label: "Cobertura" },
  { value: "sobrado", label: "Sobrado" },
  { value: "terreno", label: "Terreno" },
  { value: "comercial", label: "Comercial" },
];

const PRECOS_VENDA = [
  { value: 200000, label: "R$ 200 mil" },
  { value: 400000, label: "R$ 400 mil" },
  { value: 600000, label: "R$ 600 mil" },
  { value: 800000, label: "R$ 800 mil" },
  { value: 1000000, label: "R$ 1 milhão" },
  { value: 1500000, label: "R$ 1,5 milhão" },
  { value: 2000000, label: "R$ 2 milhões" },
];

const PRECOS_ALUGUEL = [
  { value: 1500, label: "R$ 1.500" },
  { value: 2500, label: "R$ 2.500" },
  { value: 4000, label: "R$ 4.000" },
  { value: 6000, label: "R$ 6.000" },
  { value: 10000, label: "R$ 10.000" },
];

interface Props {
  initialFiltros?: Partial<FiltrosBusca>;
  compact?: boolean;
}

export function BuscaAvancada({ initialFiltros, compact = false }: Props) {
  const router = useRouter();
  const [finalidade, setFinalidade] = useState<Finalidade>(
    initialFiltros?.finalidade ?? "venda"
  );
  const [filtros, setFiltros] = useState<Partial<FiltrosBusca>>(
    initialFiltros ?? {}
  );
  const [mostrarMais, setMostrarMais] = useState(false);

  const set = (key: keyof FiltrosBusca, value: unknown) => {
    setFiltros((prev) => ({ ...prev, [key]: value || undefined }));
  };

  const handleBuscar = () => {
    const query = filtrosParaQuery({ ...filtros, finalidade, page: 1 });
    const base = finalidade === "venda" ? "/comprar" : "/alugar";
    router.push(`${base}?${query}`);
  };

  const precos = finalidade === "venda" ? PRECOS_VENDA : PRECOS_ALUGUEL;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-5 shadow-sm">
      {/* Tabs finalidade */}
      <div className="flex gap-0 mb-5 border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden w-fit">
        {(["venda", "aluguel"] as Finalidade[]).map((f) => (
          <button
            key={f}
            onClick={() => setFinalidade(f)}
            className={`px-5 py-2 text-sm font-medium transition-colors capitalize ${
              finalidade === f
                ? "bg-blue-600 text-white"
                : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            }`}
          >
            {f === "venda" ? "Comprar" : "Alugar"}
          </button>
        ))}
      </div>

      {/* Linha 1: tipo, bairro, quartos */}
      <div className={`grid gap-3 mb-3 ${compact ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-3"}`}>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Tipo de imóvel</label>
          <select
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filtros.tipo ?? ""}
            onChange={(e) => set("tipo", e.target.value as TipoImovel)}
          >
            <option value="">Todos os tipos</option>
            {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Bairro / Localidade</label>
          <select
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filtros.bairro_slug ?? ""}
            onChange={(e) => set("bairro_slug", e.target.value)}
          >
            <option value="">Qualquer bairro</option>
            {BAIRROS.map((b) => <option key={b.slug} value={b.slug}>{b.nome}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Quartos</label>
          <select
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filtros.quartos_min ?? ""}
            onChange={(e) => set("quartos_min", Number(e.target.value) || undefined)}
          >
            <option value="">Qualquer</option>
            <option value={1}>1+</option>
            <option value={2}>2+</option>
            <option value={3}>3+</option>
            <option value={4}>4+</option>
          </select>
        </div>
      </div>

      {/* Linha 2: preço min, preço max, vagas + CTA */}
      <div className={`grid gap-3 mb-3 ${compact ? "grid-cols-4 items-end" : "grid-cols-1 sm:grid-cols-4 items-end"}`}>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Preço mínimo</label>
          <select
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filtros.preco_min ?? ""}
            onChange={(e) => set("preco_min", Number(e.target.value) || undefined)}
          >
            <option value="">Sem mínimo</option>
            {precos.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Preço máximo</label>
          <select
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filtros.preco_max ?? ""}
            onChange={(e) => set("preco_max", Number(e.target.value) || undefined)}
          >
            <option value="">Sem máximo</option>
            {precos.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Vagas</label>
          <select
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filtros.vagas_min ?? ""}
            onChange={(e) => set("vagas_min", Number(e.target.value) || undefined)}
          >
            <option value="">Qualquer</option>
            <option value={1}>1+</option>
            <option value={2}>2+</option>
          </select>
        </div>
        <button
          onClick={handleBuscar}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          Buscar imóveis →
        </button>
      </div>

      {/* Filtros avançados */}
      {!compact && (
        <>
          <button
            onClick={() => setMostrarMais(!mostrarMais)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            {mostrarMais ? "− Menos filtros" : "+ Mais filtros (suítes, banheiros, área, condomínio fechado)"}
          </button>

          {mostrarMais && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Suítes</label>
                <select
                  className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                  value={filtros.suites_min ?? ""}
                  onChange={(e) => set("suites_min", Number(e.target.value) || undefined)}
                >
                  <option value="">Qualquer</option>
                  <option value={1}>1+</option>
                  <option value={2}>2+</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Banheiros</label>
                <select
                  className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                  value={filtros.banheiros_min ?? ""}
                  onChange={(e) => set("banheiros_min", Number(e.target.value) || undefined)}
                >
                  <option value="">Qualquer</option>
                  <option value={1}>1+</option>
                  <option value={2}>2+</option>
                  <option value={3}>3+</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Área mín. (m²)</label>
                <input
                  type="number"
                  placeholder="Ex: 60"
                  className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                  value={filtros.area_min ?? ""}
                  onChange={(e) => set("area_min", Number(e.target.value) || undefined)}
                />
              </div>
              <div className="flex items-center gap-2 pt-4">
                <input
                  type="checkbox"
                  id="cond-fechado"
                  checked={filtros.condominio_fechado ?? false}
                  onChange={(e) => set("condominio_fechado", e.target.checked || undefined)}
                  className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="cond-fechado" className="text-sm text-zinc-600 dark:text-zinc-300">
                  Cond. fechado
                </label>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}