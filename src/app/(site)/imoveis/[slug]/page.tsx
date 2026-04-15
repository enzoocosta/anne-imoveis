import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { buscarImoveisPorSlug, listarImoveisSemelhantes, listarSlugsImoveis } from "@/lib/api";
import { CardImovel } from "@/components/imovel/card-imovel";
import { FormularioLead } from "@/components/imovel/formulario-lead";;
import { formatarPreco, seoImovel, linkWhatsAppImovel, jsonLdImovel } from "@/lib/utils";
import type { CategoriaAmenidade } from "@/types";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await listarSlugsImoveis();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const imovel = await buscarImoveisPorSlug(params.slug);
  if (!imovel) return { title: "Imóvel não encontrado" };
  const seo = seoImovel(imovel);
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
    openGraph: {
      title: seo.title,
      description: seo.description,
      images: seo.og_image ? [seo.og_image] : undefined,
      type: "website",
    },
  };
}

const CATEGORIA_LABELS: Record<CategoriaAmenidade, string> = {
  comodidade: "Comodidades",
  lazer: "Lazer",
  seguranca: "Segurança",
};

export default async function PaginaImovel({ params }: Props) {
  const imovel = await buscarImoveisPorSlug(params.slug);
  if (!imovel) notFound();

  const semelhantes = await listarImoveisSemelhantes(imovel);
  const fotosPorCategoria = Object.groupBy(
    imovel.amenidades,
    (a) => a.categoria
  ) as Partial<Record<CategoriaAmenidade, typeof imovel.amenidades>>;

  const fotos = imovel.galeria.sort((a, b) => a.ordem - b.ordem);
  const fotoPrincipal = fotos.find((f) => f.principal) ?? fotos[0];
  const fotosSecundarias = fotos.filter((f) => f !== fotoPrincipal).slice(0, 4);

  return (
    <>
      <Script id="json-ld-imovel" type="application/ld+json">
        {JSON.stringify(jsonLdImovel(imovel))}
      </Script>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-6">
        {/* BREADCRUMB */}
        <nav aria-label="breadcrumb" className="text-xs text-zinc-400 mb-5 flex flex-wrap gap-1">
          <Link href="/" className="hover:text-zinc-600">Início</Link>
          <span>›</span>
          <Link href={imovel.finalidade === "venda" ? "/comprar" : "/alugar"} className="hover:text-zinc-600">
            {imovel.finalidade === "venda" ? "Imóveis à venda" : "Imóveis para alugar"}
          </Link>
          {imovel.bairro && (
            <>
              <span>›</span>
              <Link href={`/bairros/${imovel.bairro.slug}`} className="hover:text-zinc-600">{imovel.bairro.nome}</Link>
            </>
          )}
          <span>›</span>
          <span className="text-zinc-500 truncate max-w-[200px]">{imovel.titulo}</span>
        </nav>

        {/* GALERIA */}
        <div className="grid grid-cols-4 grid-rows-2 gap-2 h-72 sm:h-96 mb-6 rounded-2xl overflow-hidden">
          {fotoPrincipal && (
            <div className="col-span-3 row-span-2 relative bg-zinc-100 dark:bg-zinc-800">
              <Image src={fotoPrincipal.url} alt={fotoPrincipal.alt || imovel.titulo} fill className="object-cover" priority sizes="(max-width: 768px) 100vw, 60vw" />
            </div>
          )}
          {fotosSecundarias.slice(0, 2).map((foto, i) => (
            <div key={foto.id} className="relative bg-zinc-100 dark:bg-zinc-800">
              <Image src={foto.url} alt={foto.alt || `Foto ${i + 2}`} fill className="object-cover" sizes="200px" />
              {i === 1 && fotos.length > 5 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">+{fotos.length - 5} fotos</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CONTEÚDO PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
          {/* LEFT */}
          <div>
            {/* Selos e código */}
            <div className="flex flex-wrap gap-2 mb-3">
              {imovel.tags?.map((tag) => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                  {tag}
                </span>
              ))}
              <span className="text-xs px-2 py-0.5 text-zinc-400">Cód. {imovel.codigo}</span>
            </div>

            {/* Título e localização */}
            <h1 className="text-xl sm:text-2xl font-medium text-zinc-900 dark:text-zinc-100 leading-snug mb-2">
              {imovel.titulo}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">
              📍 {imovel.endereco} — {imovel.bairro?.nome}, {imovel.cidade} – {imovel.estado}
            </p>

            {/* Preço (mobile) */}
            <div className="lg:hidden mb-5 p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900">
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{imovel.preco_texto}</p>
              {(imovel.condominio || imovel.iptu) && (
                <p className="text-xs text-zinc-400 mt-1">
                  {imovel.condominio ? `Cond. ${formatarPreco(imovel.condominio)}/mês` : ""}
                  {imovel.condominio && imovel.iptu ? " · " : ""}
                  {imovel.iptu ? `IPTU ${formatarPreco(imovel.iptu)}/mês` : ""}
                </p>
              )}
            </div>

            {/* Ficha técnica */}
            <div className="grid grid-cols-3 sm:grid-cols-6 border border-zinc-100 dark:border-zinc-800 rounded-xl overflow-hidden mb-6">
              {[
                { label: "Quartos", value: imovel.quartos },
                { label: "Suítes", value: imovel.suites },
                { label: "Banheiros", value: imovel.banheiros },
                { label: "Vagas", value: imovel.vagas },
                { label: "Área útil", value: `${imovel.area_util}m²` },
                imovel.area_total && { label: "Área total", value: `${imovel.area_total}m²` },
              ].filter(Boolean).map((item, i, arr) => (
                <div
                  key={item!.label}
                  className={`p-3 text-center bg-white dark:bg-zinc-900 ${
                    i % 3 !== 0 ? "border-l border-zinc-100 dark:border-zinc-800" : ""
                  } ${i >= 3 ? "border-t border-zinc-100 dark:border-zinc-800" : ""}`}
                >
                  <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-none">{item!.value}</p>
                  <p className="text-xs text-zinc-400 mt-1">{item!.label}</p>
                </div>
              ))}
            </div>

            {/* Descrição */}
            <h2 className="text-base font-medium text-zinc-900 dark:text-zinc-100 mb-3">Sobre o imóvel</h2>
            <div
              className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8 prose-sm"
              dangerouslySetInnerHTML={{ __html: imovel.descricao_longa.replace(/\n/g, "<br/>") }}
            />

            {/* Amenidades por categoria */}
            {(["comodidade", "lazer", "seguranca"] as CategoriaAmenidade[]).map((cat) => {
              const items = fotosPorCategoria[cat];
              if (!items?.length) return null;
              return (
                <div key={cat} className="mb-6">
                  <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
                    {CATEGORIA_LABELS[cat]}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {items.map((a) => (
                      <span
                        key={a.id}
                        className="text-sm px-3 py-1.5 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300"
                      >
                        {a.nome}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Mapa da região */}
            <h2 className="text-base font-medium text-zinc-900 dark:text-zinc-100 mb-3">Conheça a região</h2>
            {imovel.latitude && imovel.longitude ? (
              <div className="rounded-xl overflow-hidden h-48 mb-8">
                <iframe
                  title="Localização do imóvel"
                  src={`https://maps.google.com/maps?q=${imovel.latitude},${imovel.longitude}&z=15&output=embed`}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="bg-zinc-100 dark:bg-zinc-800 rounded-xl h-40 flex items-center justify-center text-sm text-zinc-400 mb-8">
                {imovel.bairro?.nome}, {imovel.cidade}
              </div>
            )}
          </div>

          {/* RIGHT: CTA Sidebar */}
          <div>
            <div className="sticky top-4">
              {/* Preço (desktop) */}
              <div className="hidden lg:block border border-zinc-100 dark:border-zinc-800 rounded-xl p-4 bg-white dark:bg-zinc-900 mb-4">
                <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">{imovel.preco_texto}</p>
                {(imovel.condominio || imovel.iptu) && (
                  <p className="text-xs text-zinc-400">
                    {imovel.condominio ? `Cond. ${formatarPreco(imovel.condominio)}/mês` : ""}
                    {imovel.condominio && imovel.iptu ? " · " : ""}
                    {imovel.iptu ? `IPTU ${formatarPreco(imovel.iptu)}/mês` : ""}
                  </p>
                )}
              </div>

              {/* Formulário de lead */}
              <FormularioLead imovel={imovel} />

              {/* Corretor */}
              {imovel.corretor && (
                <div className="mt-4 flex items-center gap-3 p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-sm font-medium text-blue-700 dark:text-blue-300 flex-shrink-0">
                    {imovel.corretor.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{imovel.corretor.nome}</p>
                    <p className="text-xs text-zinc-400">CRECI {imovel.corretor.creci}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SEMELHANTES */}
        {semelhantes.length > 0 && (
          <section className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-800">
            <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 mb-5">Imóveis semelhantes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {semelhantes.map((im) => <CardImovel key={im.id} imovel={im} />)}
            </div>
          </section>
        )}
      </main>
    </>
  );
}