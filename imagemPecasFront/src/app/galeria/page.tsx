"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImageCard, Template } from "@/components";
import type { Image } from "@/resources/image/image.resource";
import { useImageService } from "@/resources/image/image.service";

export default function GaleriaPage() {
  const service = useImageService();
  const [images, setImages] = useState<Image[]>([]);
  const [query, setQuery] = useState("");
  const [extension, setExtension] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);

  const searchImages = useCallback(async (text = "", format = "") => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    try {
      const result = await service.buscar(text, format, controller.signal);
      if (!controller.signal.aborted) setImages(result);
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Não foi possível carregar as imagens.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    service.buscar("", "", controller.signal)
      .then(result => { if (!controller.signal.aborted) setImages(result); })
      .catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Não foi possível carregar as imagens."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [service]);

  function renderImageCard(image: Image) {
    return <ImageCard key={image.url} nome={image.name} tamanho={image.size} dataUpload={image.uploadDate} src={image.url} previewSrc={image.previewUrl} extension={image.extension} />;
  }
  function renderImageCards() { return images.map(renderImageCard); }

  return (
    <Template loading={loading}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Biblioteca de imagens</h1>
        <p className="mt-2 text-gray-400">Encontre suas peças por nome, tag ou formato. Clique na imagem para baixar.</p>
      </div>
      <form className="mb-8 flex flex-col items-stretch gap-4 lg:flex-row lg:items-end" onSubmit={event => { event.preventDefault(); void searchImages(query, extension); }}>
        <div className="flex-1">
          <label htmlFor="query" className="field-label">Nome ou tags</label>
          <input id="query" type="search" className="field" placeholder="Ex.: placa-mãe, memória, processador" value={query} onChange={event => setQuery(event.target.value)} />
        </div>
        <div>
          <label htmlFor="extension" className="field-label">Formato</label>
          <select id="extension" className="field lg:min-w-44" value={extension} onChange={event => setExtension(event.target.value)}>
            <option value="">Todos os formatos</option>
            <option value="PNG">PNG</option><option value="JPG">JPEG / JPG</option><option value="GIF">GIF</option><option value="WEBP">WebP</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="button-primary">{loading ? "Buscando..." : "Buscar"}</button>
        <Link href="/formulario" className="button-secondary text-center">Adicionar imagem</Link>
      </form>
      {error && <div role="alert" className="mb-6 rounded-xl border border-red-400/40 bg-red-500/10 p-5 text-red-200">{error}</div>}
      {!error && images.some(image => image.demo) && <p role="status" className="mb-5 rounded-xl border border-blue-400/30 bg-blue-500/10 p-4 text-sm text-blue-200">Exibindo imagens de demonstração enquanto a API está indisponível.</p>}
      {!loading && !error && <p role="status" className="mb-5 text-sm text-gray-400">{images.length} imagem(ns) encontrada(s)</p>}
      {!loading && !error && images.length === 0 && <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center"><h2 className="text-xl font-semibold">Nenhuma imagem encontrada</h2><p className="mt-2 text-gray-400">Tente outros filtros ou cadastre sua primeira imagem.</p><Link href="/formulario" className="mt-5 inline-block text-blue-300 underline">Cadastrar imagem</Link></div>}
      {!error && <section aria-label="Imagens cadastradas" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{renderImageCards()}</section>}
    </Template>
  );
}
