// ─── Enums ────────────────────────────────────────────────────────────────────

export type Finalidade = "venda" | "aluguel";

export type TipoImovel =
  | "apartamento"
  | "casa"
  | "studio"
  | "cobertura"
  | "terreno"
  | "comercial"
  | "sobrado"
  | "kitnet";

export type StatusImovel =
  | "ativo"
  | "vendido"
  | "alugado"
  | "inativo"
  | "em_negociacao";

export type TipoContato =
  | "whatsapp"
  | "ligacao"
  | "email"
  | "formulario";

export type StatusLead =
  | "novo"
  | "em_atendimento"
  | "proposta"
  | "fechado"
  | "perdido";

export type CategoriaAmenidade =
  | "comodidade"
  | "lazer"
  | "seguranca";

// ─── Entidades ────────────────────────────────────────────────────────────────

export interface Bairro {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  imagem_capa: string;
  cidade: string;
  estado: string;
  destaque: boolean;
  total_imoveis?: number;
}

export interface Condominio {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  bairro_id: string;
  bairro?: Bairro;
  fechado: boolean;
  imagem_logo: string;
}

export interface Corretor {
  id: string;
  nome: string;
  slug: string;
  creci: string;
  telefone: string;
  whatsapp: string;
  email: string;
  foto: string;
  bio: string;
  ativo: boolean;
}

export interface GaleriaItem {
  id: string;
  imovel_id: string;
  url: string;
  alt: string;
  ordem: number;
  principal: boolean;
}

export interface Amenidade {
  id: string;
  imovel_id: string;
  categoria: CategoriaAmenidade;
  nome: string;
  icone?: string;
}

export interface Imovel {
  id: string;
  codigo: string;
  slug: string;
  tipo: TipoImovel;
  finalidade: Finalidade;
  titulo: string;
  descricao_curta: string;
  descricao_longa: string;
  preco: number;
  preco_texto: string;
  condominio?: number;
  iptu?: number;
  bairro_id: string;
  bairro?: Bairro;
  cidade: string;
  estado: string;
  endereco: string;
  quartos: number;
  suites: number;
  banheiros: number;
  vagas: number;
  salas: number;
  area_util: number;
  area_total?: number;
  area_construida?: number;
  nome_condominio?: string;
  condominio_obj?: Condominio;
  status: StatusImovel;
  destaque: boolean;
  ordem_destaque?: number;
  data_cadastro: string;
  corretor_id: string;
  corretor?: Corretor;
  galeria: GaleriaItem[];
  video_url?: string;
  amenidades: Amenidade[];
  latitude?: number;
  longitude?: number;
  // Tags SEO extras
  tags?: string[];
  meta_title?: string;
  meta_description?: string;
}

export interface Lead {
  id: string;
  imovel_id?: string;
  imovel?: Imovel;
  corretor_id?: string;
  corretor?: Corretor;
  nome: string;
  telefone: string;
  email?: string;
  tipo_contato: TipoContato;
  mensagem?: string;
  status: StatusLead;
  origem: string; // url da página de origem
  criado_em: string;
}

// ─── Filtros de busca ─────────────────────────────────────────────────────────

export interface FiltrosBusca {
  finalidade?: Finalidade;
  tipo?: TipoImovel;
  bairro_slug?: string;
  preco_min?: number;
  preco_max?: number;
  quartos_min?: number;
  suites_min?: number;
  banheiros_min?: number;
  vagas_min?: number;
  area_min?: number;
  area_max?: number;
  condominio_fechado?: boolean;
  destaque?: boolean;
  status?: StatusImovel;
  page?: number;
  per_page?: number;
  ordenar?: "recente" | "preco_asc" | "preco_desc" | "area_desc";
}

export interface ResultadoBusca {
  imoveis: Imovel[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ─── SEO helpers ──────────────────────────────────────────────────────────────

export interface PageSEO {
  title: string;
  description: string;
  canonical?: string;
  og_image?: string;
  noindex?: boolean;
}