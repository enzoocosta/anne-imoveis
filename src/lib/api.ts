import type { Imovel, Bairro, Corretor, FiltrosBusca, ResultadoBusca } from "../types";

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

function buildApiUrl(path: string): string {
  if (API_BASE.startsWith("http://") || API_BASE.startsWith("https://")) {
    return `${API_BASE}${path}`;
  }

  return `${SITE_URL}${API_BASE}${path}`;
}

async function fetchJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(buildApiUrl(path), {
    next: { revalidate: 60 },
    ...init,
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${path}`);
  }

  return res.json() as Promise<T>;
}

// ─── Imóveis ──────────────────────────────────────────────────────────────────

export async function buscarImoveis(filtros: FiltrosBusca): Promise<ResultadoBusca> {
  const params = new URLSearchParams();

  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      params.set(k, String(v));
    }
  });

  return fetchJSON<ResultadoBusca>(`/imoveis?${params.toString()}`);
}

export async function buscarImoveisPorSlug(slug: string): Promise<Imovel | null> {
  try {
    return await fetchJSON<Imovel>(`/imoveis/${slug}`);
  } catch {
    return null;
  }
}

export async function listarImoveisDestaque(finalidade?: "venda" | "aluguel"): Promise<Imovel[]> {
  const q = finalidade
    ? `?finalidade=${finalidade}&destaque=true&per_page=6`
    : "?destaque=true&per_page=6";

  const result = await fetchJSON<ResultadoBusca>(`/imoveis${q}`);
  return result.imoveis;
}

export async function listarImoveisRecentes(limit = 6): Promise<Imovel[]> {
  const result = await fetchJSON<ResultadoBusca>(`/imoveis?ordenar=recente&per_page=${limit}`);
  return result.imoveis;
}

export async function listarImoveisSemelhantes(imovel: Imovel, limit = 3): Promise<Imovel[]> {
  const result = await fetchJSON<ResultadoBusca>(
    `/imoveis?finalidade=${imovel.finalidade}&tipo=${imovel.tipo}&bairro_slug=${imovel.bairro?.slug ?? ""}&per_page=${limit + 1}`
  );

  return result.imoveis.filter((i) => i.id !== imovel.id).slice(0, limit);
}

// ─── Bairros ──────────────────────────────────────────────────────────────────

export async function listarBairros(apenasDestaque = false): Promise<Bairro[]> {
  return fetchJSON<Bairro[]>(`/bairros${apenasDestaque ? "?destaque=true" : ""}`);
}

export async function buscarBairroPorSlug(slug: string): Promise<Bairro | null> {
  try {
    return await fetchJSON<Bairro>(`/bairros/${slug}`);
  } catch {
    return null;
  }
}

// ─── Corretores ───────────────────────────────────────────────────────────────

export async function listarCorretores(): Promise<Corretor[]> {
  return fetchJSON<Corretor[]>("/corretores?ativo=true");
}

// ─── Leads ────────────────────────────────────────────────────────────────────

export interface CriarLeadPayload {
  imovel_id?: string;
  nome: string;
  telefone: string;
  email?: string;
  tipo_contato: string;
  mensagem?: string;
  origem: string;
}

export async function criarLead(payload: CriarLeadPayload): Promise<{ id: string }> {
  return fetchJSON<{ id: string }>("/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    next: { revalidate: 0 },
  });
}

// ─── Slugs estáticos ──────────────────────────────────────────────────────────

export async function listarSlugsImoveis(): Promise<string[]> {
  const result = await fetchJSON<{ slugs: string[] }>("/imoveis/slugs");
  return result.slugs;
}

export async function listarSlugsBairros(): Promise<string[]> {
  const bairros = await listarBairros();
  return bairros.map((b) => b.slug);
}