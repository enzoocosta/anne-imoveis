import type { Imovel, FiltrosBusca, PageSEO } from "@/types";

// ─── Formatação ───────────────────────────────────────────────────────────────

export function formatarPreco(valor: number): string {
  if (valor >= 1_000_000) {
    const m = valor / 1_000_000;
    return `R$ ${m % 1 === 0 ? m : m.toFixed(1).replace(".", ",")} milhão`;
  }
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function formatarArea(m2: number): string {
  return `${m2.toLocaleString("pt-BR")} m²`;
}

// ─── WhatsApp ─────────────────────────────────────────────────────────────────

const WA_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5511999999999";

export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(mensagem)}`;
}

export function linkWhatsAppImovel(imovel: Imovel): string {
  const msg = `Olá! Tenho interesse no imóvel *${imovel.titulo}* (Cód. ${imovel.codigo}) — ${imovel.preco_texto}. Pode me dar mais informações?`;
  return linkWhatsApp(msg);
}

// ─── SEO ──────────────────────────────────────────────────────────────────────

const SITE_NAME = "Anne Imóveis";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://anneimoveis.com.br";

export function seoImovel(imovel: Imovel): PageSEO {
  return {
    title: imovel.meta_title ?? `${imovel.titulo} | ${SITE_NAME}`,
    description:
      imovel.meta_description ??
      `${imovel.descricao_curta} – ${imovel.quartos} quartos, ${formatarArea(imovel.area_util)}, ${imovel.bairro?.nome ?? imovel.cidade}. ${imovel.preco_texto}.`,
    canonical: `${BASE_URL}/imoveis/${imovel.slug}`,
    og_image: imovel.galeria.find((g) => g.principal)?.url,
  };
}

export function seoBairro(bairro: string, finalidade: string): PageSEO {
  const finalLabel = finalidade === "venda" ? "venda" : "alugar";
  return {
    title: `Imóveis para ${finalLabel} no ${bairro}, São Paulo | ${SITE_NAME}`,
    description: `Apartamentos e casas para ${finalLabel} no ${bairro} na Zona Sul de SP. Atendimento especializado, imóveis exclusivos.`,
    canonical: `${BASE_URL}/bairros/${slugify(bairro)}`,
  };
}

export function seoListagem(finalidade: "venda" | "aluguel"): PageSEO {
  return finalidade === "venda"
    ? {
        title: `Imóveis à venda na Zona Sul de São Paulo | ${SITE_NAME}`,
        description: "Apartamentos, casas e studios à venda no Saúde, Vila Mariana, Moema e toda Zona Sul de SP.",
        canonical: `${BASE_URL}/comprar`,
      }
    : {
        title: `Imóveis para alugar na Zona Sul de São Paulo | ${SITE_NAME}`,
        description: "Apartamentos e casas para alugar no Saúde, Vila Mariana, Moema e toda Zona Sul de SP.",
        canonical: `${BASE_URL}/alugar`,
      };
}

// ─── Slugify ──────────────────────────────────────────────────────────────────

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// ─── Filtros → QueryString ────────────────────────────────────────────────────

export function filtrosParaQuery(filtros: FiltrosBusca): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      params.set(k, String(v));
    }
  });
  return params;
}

export function queryParaFiltros(params: URLSearchParams): FiltrosBusca {
  return {
    finalidade: (params.get("finalidade") as FiltrosBusca["finalidade"]) ?? undefined,
    tipo: (params.get("tipo") as FiltrosBusca["tipo"]) ?? undefined,
    bairro_slug: params.get("bairro_slug") ?? undefined,
    preco_min: params.get("preco_min") ? Number(params.get("preco_min")) : undefined,
    preco_max: params.get("preco_max") ? Number(params.get("preco_max")) : undefined,
    quartos_min: params.get("quartos_min") ? Number(params.get("quartos_min")) : undefined,
    suites_min: params.get("suites_min") ? Number(params.get("suites_min")) : undefined,
    banheiros_min: params.get("banheiros_min") ? Number(params.get("banheiros_min")) : undefined,
    vagas_min: params.get("vagas_min") ? Number(params.get("vagas_min")) : undefined,
    area_min: params.get("area_min") ? Number(params.get("area_min")) : undefined,
    area_max: params.get("area_max") ? Number(params.get("area_max")) : undefined,
    condominio_fechado: params.get("condominio_fechado") === "true",
    page: params.get("page") ? Number(params.get("page")) : 1,
    per_page: params.get("per_page") ? Number(params.get("per_page")) : 12,
    ordenar: (params.get("ordenar") as FiltrosBusca["ordenar"]) ?? "recente",
  };
}

// ─── Dados estruturados (JSON-LD) ─────────────────────────────────────────────

export function jsonLdImovel(imovel: Imovel): object {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: imovel.titulo,
    description: imovel.descricao_curta,
    url: `${BASE_URL}/imoveis/${imovel.slug}`,
    image: imovel.galeria.map((g) => g.url),
    offers: {
      "@type": "Offer",
      price: imovel.preco,
      priceCurrency: "BRL",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: imovel.endereco,
      addressLocality: imovel.cidade,
      addressRegion: imovel.estado,
      addressCountry: "BR",
    },
    floorSize: {
      "@type": "QuantitativeValue",
      value: imovel.area_util,
      unitCode: "MTK",
    },
    numberOfRooms: imovel.quartos,
  };
}

// ─── Tracking ─────────────────────────────────────────────────────────────────

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackWhatsAppClick(imovel?: Imovel): void {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "whatsapp_click", {
    event_category: "lead",
    event_label: imovel ? `imovel_${imovel.codigo}` : "geral",
  });
  window.fbq?.("track", "Contact");
}

export function trackLeadFormSubmit(imovel?: Imovel): void {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "generate_lead", {
    event_category: "lead",
    event_label: imovel ? `imovel_${imovel.codigo}` : "geral",
  });
  window.fbq?.("track", "Lead");
}