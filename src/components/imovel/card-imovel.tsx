"use client";

import Link from "next/link";
import Image from "next/image";
import type { Imovel } from "../../types";
import { formatarPreco, linkWhatsAppImovel, trackWhatsAppClick } from "../../lib/utils";

interface Props {
  imovel: Imovel;
  view?: "grid" | "list";
}

const SELOS: Record<string, { label: string; className: string }> = {
  exclusivo: { label: "Exclusivo", className: "bg-blue-50 text-blue-700 border border-blue-200" },
  novo: { label: "Novo", className: "bg-amber-50 text-amber-700 border border-amber-200" },
  pronto: { label: "Pronto para morar", className: "bg-green-50 text-green-700 border border-green-200" },
};

export function CardImovel({ imovel, view = "grid" }: Props) {
  const fotoPrincipal = imovel.galeria.find((g) => g.principal) ?? imovel.galeria[0];
  const selos = imovel.tags?.filter((t) => SELOS[t]) ?? [];

  const fichaItems = [
    { label: `${imovel.quartos} qto${imovel.quartos > 1 ? "s" : ""}`, icon: "🛏" },
    imovel.suites > 0 && { label: `${imovel.suites} suíte${imovel.suites > 1 ? "s" : ""}`, icon: "✨" },
    { label: `${imovel.banheiros} ban.`, icon: "🚿" },
    { label: `${imovel.vagas} vaga${imovel.vagas > 1 ? "s" : ""}`, icon: "🚗" },
    { label: `${imovel.area_util}m²`, icon: "📐" },
  ].filter(Boolean) as { label: string; icon: string }[];

  if (view === "list") {
    return (
      <article className="flex gap-0 border border-zinc-100 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors">
        {/* Foto */}
        <div className="relative w-56 flex-shrink-0">
          {fotoPrincipal ? (
            <Image src={fotoPrincipal.url} alt={fotoPrincipal.alt || imovel.titulo} fill className="object-cover" sizes="224px" />
          ) : (
            <div className="w-full h-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">Sem foto</div>
          )}
          {selos[0] && <SeloBadge tag={selos[0]} />}
        </div>
        {/* Conteúdo */}
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <p className="text-xs text-zinc-400 mb-1">{imovel.bairro?.nome} · {imovel.cidade}</p>
            <Link href={`/imoveis/${imovel.slug}`} className="text-base font-medium text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2 leading-snug block mb-2">
              {imovel.titulo}
            </Link>
            <div className="flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              {fichaItems.map((fi) => (
                <span key={fi.label}>{fi.icon} {fi.label}</span>
              ))}
            </div>
          </div>
          <div className="flex items-end justify-between mt-3">
            <div>
              <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-none">{imovel.preco_texto}</p>
              {(imovel.condominio || imovel.iptu) && (
                <p className="text-xs text-zinc-400 mt-0.5">
                  {imovel.condominio ? `Cond. ${formatarPreco(imovel.condominio)}/mês` : ""}
                  {imovel.condominio && imovel.iptu ? " · " : ""}
                  {imovel.iptu ? `IPTU ${formatarPreco(imovel.iptu)}/mês` : ""}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <a
                href={linkWhatsAppImovel(imovel)}
                onClick={() => trackWhatsAppClick(imovel)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs px-3 py-2 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
              >
                WhatsApp
              </a>
              <Link
                href={`/imoveis/${imovel.slug}`}
                className="text-xs px-3 py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Ver imóvel →
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Grid view
  return (
    <article className="border border-zinc-100 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors group">
      {/* Foto */}
      <div className="relative h-44 overflow-hidden">
        {fotoPrincipal ? (
          <Image
            src={fotoPrincipal.url}
            alt={fotoPrincipal.alt || imovel.titulo}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">Sem foto</div>
        )}
        {/* Selos */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {selos.map((t) => <SeloBadge key={t} tag={t} />)}
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-3">
        <p className="text-xs text-zinc-400 mb-1">{imovel.bairro?.nome}</p>
        <Link
          href={`/imoveis/${imovel.slug}`}
          className="text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2 leading-snug block mb-2"
        >
          {imovel.titulo}
        </Link>

        {/* Ficha rápida */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 mb-3">
          {fichaItems.map((fi) => (
            <span key={fi.label}>{fi.icon} {fi.label}</span>
          ))}
        </div>

        {/* Preço */}
        <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100 leading-none mb-0.5">{imovel.preco_texto}</p>
        {(imovel.condominio || imovel.iptu) && (
          <p className="text-xs text-zinc-400 mb-3">
            {imovel.condominio ? `Cond. ${formatarPreco(imovel.condominio)}` : ""}
            {imovel.condominio && imovel.iptu ? " · " : ""}
            {imovel.iptu ? `IPTU ${formatarPreco(imovel.iptu)}` : ""}
          </p>
        )}

        {/* CTAs */}
        <div className="flex gap-2">
          <Link
            href={`/imoveis/${imovel.slug}`}
            className="flex-1 text-center text-xs py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Ver imóvel
          </Link>
          <a
            href={linkWhatsAppImovel(imovel)}
            onClick={() => trackWhatsAppClick(imovel)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-3 py-2 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors whitespace-nowrap"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

function SeloBadge({ tag }: { tag: string }) {
  const selo = SELOS[tag];
  if (!selo) return null;
  return (
    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-sm leading-tight backdrop-blur-sm ${selo.className}`}>
      {selo.label}
    </span>
  );
}