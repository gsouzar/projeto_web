import Link from "next/link";
import type { ReactNode } from "react";

interface TemplateProps {
  children: ReactNode;
  loading?: boolean;
}

export const RenderIf = ({ condition = true, children }: { condition?: boolean; children: ReactNode }) =>
  condition ? <>{children}</> : null;

const Loading = () => (
  <div role="status" className="flex items-center justify-center gap-3 py-4 text-blue-300">
    <span className="h-6 w-6 rounded-full border-2 border-blue-400 border-t-transparent motion-safe:animate-spin" aria-hidden="true" />
    Carregando...
  </div>
);

export const Template = ({ children, loading = false }: TemplateProps) => (
  <div className="flex min-h-screen flex-col bg-[#0b1120] text-white">
    <Header />
    <main className={`mx-auto w-full max-w-7xl flex-1 px-6 py-10 ${loading ? "motion-safe:animate-pulse" : ""}`} aria-busy={loading}>
      <RenderIf condition={loading}><Loading /></RenderIf>
      {children}
    </main>
    <Footer />
  </div>
);

const Header = () => (
  <header className="border-b border-white/10 bg-[#111827]">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
      <Link href="/galeria" aria-label="ImageLite — galeria">
        <span className="text-2xl font-bold tracking-tight">Image<span className="text-blue-400">Lite</span></span>
        <span className="mt-1 block text-sm text-gray-400">Gerenciamento de imagens de peças</span>
      </Link>
      <nav aria-label="Navegação principal" className="flex gap-6 text-sm">
        <Link className="py-3 hover:text-blue-300" href="/galeria">Galeria</Link>
        <Link className="py-3 hover:text-blue-300" href="/formulario">Cadastrar imagem</Link>
      </nav>
    </div>
  </header>
);

const Footer = () => (
  <footer className="mt-12 border-t border-white/10 px-6 py-6 text-center text-sm text-gray-400">
    ImageLite — Sistema de gerenciamento de imagens
  </footer>
);
