"use client";

import { useState } from "react";
import type { Imovel } from "@/types";
import { criarLead } from "@/lib/api";
import { linkWhatsAppImovel, trackLeadFormSubmit, trackWhatsAppClick } from "@/lib/utils";

interface Props {
  imovel: Imovel;
}

type TipoContato = "visita" | "informacoes" | "ligacao";

export function FormularioLead({ imovel }: Props) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [tipo, setTipo] = useState<TipoContato>("visita");
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  const tiposContato: { value: TipoContato; label: string }[] = [
    { value: "visita", label: "Quero agendar uma visita" },
    { value: "informacoes", label: "Quero mais informações" },
    { value: "ligacao", label: "Prefiro receber uma ligação" },
  ];

  const handleEnviar = async () => {
    if (!nome.trim() || !telefone.trim()) {
      setErro("Preencha nome e telefone para continuar.");
      return;
    }
    setErro("");
    setLoading(true);
    try {
      const mensagens: Record<TipoContato, string> = {
        visita: `Olá! Gostaria de agendar uma visita ao imóvel *${imovel.titulo}* (Cód. ${imovel.codigo}).`,
        informacoes: `Olá! Gostaria de mais informações sobre o imóvel *${imovel.titulo}* (Cód. ${imovel.codigo}).`,
        ligacao: `Olá! Vi o imóvel *${imovel.titulo}* (Cód. ${imovel.codigo}) e gostaria de receber uma ligação.`,
      };

      await criarLead({
        imovel_id: imovel.id,
        nome: nome.trim(),
        telefone: telefone.trim(),
        tipo_contato: "whatsapp",
        mensagem: mensagens[tipo],
        origem: window.location.href,
      });

      trackLeadFormSubmit(imovel);
      setEnviado(true);

      // Abre WhatsApp após breve delay
      setTimeout(() => {
        window.open(
          `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagens[tipo])}`,
          "_blank"
        );
      }, 400);
    } catch {
      setErro("Ocorreu um erro. Tente nos chamar diretamente no WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  if (enviado) {
    return (
      <div className="border border-green-200 dark:border-green-800 rounded-xl p-5 bg-green-50 dark:bg-green-900/20 text-center">
        <p className="text-2xl mb-2">✓</p>
        <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">Mensagem enviada!</p>
        <p className="text-xs text-green-700 dark:text-green-300">Você será redirecionado para o WhatsApp. Em breve entraremos em contato.</p>
      </div>
    );
  }

  return (
    <div className="border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 bg-white dark:bg-zinc-900">
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-4">Tenho interesse neste imóvel</p>

      <div className="space-y-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Seu nome</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">WhatsApp</label>
          <input
            type="tel"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            placeholder="(11) 99999-9999"
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">O que deseja?</label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoContato)}
            className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {tiposContato.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        {erro && <p className="text-xs text-red-600 dark:text-red-400">{erro}</p>}

        <button
          onClick={handleEnviar}
          disabled={loading}
          className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {loading ? "Enviando…" : "Enviar pelo WhatsApp →"}
        </button>

        <a
          href={linkWhatsAppImovel(imovel)}
          onClick={() => trackWhatsAppClick(imovel)}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center py-2.5 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 text-sm rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          Ou chame diretamente no WhatsApp
        </a>
      </div>

      <p className="text-xs text-zinc-400 text-center mt-3">Sem spam. Apenas o corretor responsável entrará em contato.</p>
    </div>
  );
}