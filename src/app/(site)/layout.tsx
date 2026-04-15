import Link from "next/link";
import { linkWhatsApp } from "../../lib/utils";

const NAV_LINKS = [
  { href: "/comprar", label: "Comprar" },
  { href: "/alugar", label: "Alugar" },
  { href: "/anuncie", label: "Anuncie" },
  { href: "/indique-e-ganhe", label: "Indique" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const waLink = linkWhatsApp(
    "Olá! Vim pelo site e gostaria de mais informações sobre imóveis na Zona Sul."
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <Link href="/" className="text-base font-medium text-zinc-900 dark:text-zinc-100">
            Anne Imóveis
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Navegação principal">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-2 text-xs font-medium px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full border border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
          >
            <span className="text-sm">💬</span> WhatsApp
          </a>
        </div>
      </header>

      {children}

      <footer className="border-t border-zinc-100 dark:border-zinc-800 mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-3">Anne Imóveis</p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Especialistas em imóveis na Zona Sul de São Paulo há mais de 15 anos.
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
                Buscar
              </p>
              <ul className="space-y-2">
                <li><Link href="/comprar" className="text-xs text-zinc-400 hover:text-zinc-600">Imóveis à venda</Link></li>
                <li><Link href="/alugar" className="text-xs text-zinc-400 hover:text-zinc-600">Imóveis para alugar</Link></li>
                <li><Link href="/busca" className="text-xs text-zinc-400 hover:text-zinc-600">Busca avançada</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
                Bairros
              </p>
              <ul className="space-y-2">
                {["saude", "moema", "vila-mariana", "paraiso", "ipiranga"].map((b) => (
                  <li key={b}>
                    <Link href={`/bairros/${b}`} className="text-xs text-zinc-400 hover:text-zinc-600 capitalize">
                      {b.replace(/-/g, " ")}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
                Empresa
              </p>
              <ul className="space-y-2">
                <li><Link href="/sobre" className="text-xs text-zinc-400 hover:text-zinc-600">Sobre nós</Link></li>
                <li><Link href="/anuncie" className="text-xs text-zinc-400 hover:text-zinc-600">Anuncie seu imóvel</Link></li>
                <li><Link href="/indique-e-ganhe" className="text-xs text-zinc-400 hover:text-zinc-600">Indique e ganhe</Link></li>
                <li><Link href="/contato" className="text-xs text-zinc-400 hover:text-zinc-600">Contato</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-zinc-100 dark:border-zinc-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-zinc-400">
              © {new Date().getFullYear()} Anne Imóveis · CRECI-SP · Zona Sul de São Paulo
            </p>
            <p className="text-xs text-zinc-400">
              <Link href="/privacidade" className="hover:text-zinc-600">
                Política de privacidade
              </Link>
            </p>
          </div>
        </div>
      </footer>

      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-50 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg flex items-center justify-center text-2xl transition-all hover:scale-105 active:scale-95"
        style={{ width: 52, height: 52 }}
      >
        💬
      </a>
    </>
  );
}