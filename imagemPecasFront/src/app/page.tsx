
"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:8080/v1/images";

interface Imagem {
  id?: string;
  name: string;
  extension: string;
  size: number;
  uploadDate?: string;
  url: string;
}

export default function Home() {
  const [imagens, setImagens] = useState<Imagem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [selecionada, setSelecionada] = useState<Imagem | null>(null);

  const carregarImagens = useCallback(async () => {
    try {
      setLoading(true);
      setErro("");

      const response = await fetch(API_URL, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status}`);
      }

      const data: Imagem[] = await response.json();
      setImagens(data);
    } catch (error) {
      console.error("Erro ao buscar imagens:", error);
      setErro(
        "Não foi possível carregar as imagens. Verifique se o backend está funcionando."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarImagens();
  }, [carregarImagens]);

  const imagensFiltradas = imagens.filter((imagem) =>
    imagem.name.toLowerCase().includes(busca.toLowerCase())
  );

  function formatarTamanho(bytes: number) {
    if (!bytes) return "0 KB";
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return (
    <main className="min-h-screen bg-[#0b1120] text-white">

      {/* CABEÇALHO */}
      <header className="border-b border-white/10 bg-[#111827]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Image<span className="text-blue-500">Lite</span>
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Gerenciamento de imagens de peças
            </p>
          </div>

          <button
            onClick={carregarImagens}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Carregando..." : "Atualizar imagens"}
          </button>
        </div>
      </header>

      {/* CONTEÚDO */}
      <section className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold">
            Biblioteca de Imagens
          </h2>

          <p className="mt-2 text-gray-400">
            Visualize as imagens cadastradas no banco de dados PostgreSQL.
          </p>
        </div>

        {/* PESQUISA */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Pesquisar imagem pelo nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#1f2937] px-5 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 sm:max-w-md"
          />

          <div className="rounded-lg border border-white/10 bg-[#1f2937] px-4 py-3 text-sm text-gray-300">
            {imagensFiltradas.length} imagem(ns)
          </div>
        </div>

        {/* ERRO */}
        {erro && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
            {erro}
          </div>
        )}

        {/* CARREGAMENTO */}
        {loading && (
          <div className="py-20 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
            <p className="mt-4 text-gray-400">
              Buscando imagens no servidor...
            </p>
          </div>
        )}

        {/* SEM IMAGENS */}
        {!loading && !erro && imagensFiltradas.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/20 bg-[#111827] px-6 py-20 text-center">
            <h3 className="text-xl font-semibold">
              Nenhuma imagem encontrada
            </h3>

            <p className="mt-2 text-gray-400">
              Cadastre imagens pelo Postman ou tente outra pesquisa.
            </p>
          </div>
        )}

        {/* GALERIA */}
        {!loading && !erro && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {imagensFiltradas.map((imagem, index) => (
              <div
                key={imagem.id ?? imagem.url ?? index}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111827] transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5"
              >
                {/* IMAGEM */}
                <div className="flex h-56 items-center justify-center bg-white p-5">
                  <img
                    src={imagem.url}
                    alt={imagem.name}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>

                {/* INFORMAÇÕES */}
                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="truncate text-lg font-semibold">
                      {imagem.name}
                    </h3>

                    <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs font-semibold text-blue-400">
                      {imagem.extension}
                    </span>
                  </div>

                  <div className="mb-5 space-y-2 text-sm text-gray-400">
                    <p>
                      Tamanho: {formatarTamanho(imagem.size)}
                    </p>

                    {imagem.uploadDate && (
                      <p>
                        Data: {imagem.uploadDate}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setSelecionada(imagem)}
                    className="w-full rounded-lg border border-blue-500/30 bg-blue-500/10 py-2.5 font-medium text-blue-400 transition hover:bg-blue-600 hover:text-white"
                  >
                    Visualizar imagem
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL */}
      {selecionada && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelecionada(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Visualizar ${selecionada.name}`}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#111827] px-6 py-4">
              <h3 className="font-semibold text-white">
                {selecionada.name}
              </h3>

              <button
                onClick={() => setSelecionada(null)}
                className="text-2xl text-gray-400 hover:text-white"
                aria-label="Fechar"
              >
                ×
              </button>
            </div>

            <div className="flex max-h-[70vh] min-h-64 items-center justify-center p-6">
              <img
                src={selecionada.url}
                alt={selecionada.name}
                className="max-h-[60vh] max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* RODAPÉ */}
      <footer className="mt-16 border-t border-white/10 py-6 text-center text-sm text-gray-500">
        ImageLite — Sistema de gerenciamento de imagens
      </footer>
    </main>
  );
}