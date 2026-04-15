import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarBairroPorSlug, buscarImoveis, listarSlugsBairros } from "@/lib/api";
import { CardImovel } from "@/components/imovel/card-imovel";
import { BuscaAvancada } from "@/components/home/busca-avancada";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await listarSlugsBairros();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bairro = await buscarBairroPorSlug(params.slug);
  if (!bairro) return { title: "Bairro não encontrado" };
  return {
    title: `Imóveis no ${bairro.nome}, ${bairro.cidade} | Anne Imóveis`,
    description: `Apartamentos e casas para comprar e alugar no ${bairro.nome}, ${bairro.cidade}. Especialistas na Zona Sul de SP.`,
    alternates: { canonical: `https://anneimoveis.com.br/bairros/${bairro.slug}` },
  };
}

export default async function PaginaBairro({ params }: Props) {
  const bairro = await buscarBairroPorSlug(params.slug);
  if (!bairro) notFound();

  const [venda, aluguel] = await Promise.all([
    buscarImoveis({ bairro_slug: params.slug, finalidade: "venda", per_page: 6, status: "ativo" }),
    buscarImoveis({ bairro_slug: params.slug, finalidade: "aluguel", per_page: 6, status: "ativo" }),
  ]);

  const total = venda.total + aluguel.total;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
      {/* Header SEO */}
      <div className="mb-8">
        <p className="text-xs text-zinc-400 uppercase tracking-wider mb-2">Zona Sul · São Paulo</p>
        <h1 className="text-2xl sm:text-3xl font-medium text-zinc-900 dark:text-zinc-100 mb-3">
          Imóveis no {bairro.nome}, {bairro.cidade}
        </h1>
        <p className="text-base text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
          {bairro.descricao || `Encontre apartamentos, casas e studios à venda e para alugar no ${bairro.nome}. ${total} imóveis disponíveis com atendimento especializado da Anne Imóveis.`}
        </p>
        <p className="text-sm text-zinc-400 mt-2">{total.toLocaleString("pt-BR")} imóveis disponíveis</p>
      </div>

      {/* Busca */}
      <div className="mb-10">
        <BuscaAvancada initialFiltros={{ bairro_slug: params.slug }} />
      </div>

      {/* Venda */}
      {venda.imoveis.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-medium text-zinc-900 dark:text-zinc-100 mb-5">
            À venda no {bairro.nome}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {venda.imoveis.map((im) => <CardImovel key={im.id} imovel={im} />)}
          </div>
        </section>
      )}

      {/* Aluguel */}
      {aluguel.imoveis.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-medium text-zinc-900 dark:text-zinc-100 mb-5">
            Para alugar no {bairro.nome}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {aluguel.imoveis.map((im) => <CardImovel key={im.id} imovel={im} />)}
          </div>
        </section>
      )}

      {/* Conteúdo editorial SEO */}
      <section className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-800 prose prose-sm dark:prose-invert max-w-none">
        <h2>Sobre o bairro {bairro.nome}</h2>
        <p>
          O {bairro.nome} é um dos bairros mais valorizados da Zona Sul de São Paulo, com excelente infraestrutura,
          transporte público (metrô e ônibus), comércio local diversificado e qualidade de vida acima da média.
          A Anne Imóveis atua há mais de 15 anos na região com atendimento especializado e carteira exclusiva de imóveis.
        </p>
        <h3>Por que morar no {bairro.nome}?</h3>
        <ul>
          <li>Ótima localização com acesso rápido ao centro e Paulista</li>
          <li>Bairro seguro com forte identidade comunitária</li>
          <li>Infraestrutura completa: supermercados, escolas, hospitais</li>
          <li>Valorização imobiliária consistente nos últimos anos</li>
        </ul>
      </section>
    </main>
  );
}