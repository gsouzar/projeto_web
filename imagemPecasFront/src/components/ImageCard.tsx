"use client";

import { useRef } from "react";
import NextImage from "next/image";

interface ImageCardProps {
  nome?: string;
  tamanho?: number;
  dataUpload?: string;
  src?: string;
  previewSrc?: string;
  extension?: string;
}

export function formatBytes(bytes = 0, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 Bytes";
  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${Number((bytes / 1024 ** index).toFixed(Math.max(0, decimals)))} ${units[index]}`;
}

export const ImageCard = ({ nome = "Imagem", tamanho = 0, dataUpload, src, previewSrc, extension }: ImageCardProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  function download() {
    if (!src) return;
    const url = new URL(src, window.location.origin);
    url.searchParams.set("download", "true");
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827] transition-shadow hover:border-blue-400/40 hover:shadow-lg">
      <button type="button" onClick={download} disabled={!src} className="block h-56 w-full cursor-pointer bg-white p-5" aria-label={`Baixar ${nome}`}>
        {(previewSrc || src) && <NextImage unoptimized width={480} height={320} src={previewSrc || src!} alt={nome} className="h-full w-full object-contain" />}
      </button>
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="min-w-0 break-words text-lg font-semibold">{nome}</h2>
          <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs font-semibold text-blue-300">{extension}</span>
        </div>
        <p className="text-sm text-gray-400">Tamanho: {formatBytes(tamanho)}</p>
        <p className="mt-2 text-sm text-gray-400">Enviada em: {dataUpload || "Data indisponível"}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button className="button-secondary" type="button" disabled={!src} onClick={() => dialog.current?.showModal()}>Visualizar</button>
          <button className="button-primary" type="button" disabled={!src} onClick={download}>Baixar</button>
        </div>
      </div>
      <dialog ref={dialog} aria-label={`Visualizar ${nome}`} className="m-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl bg-[#111827] p-0 text-white backdrop:bg-black/80" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="flex items-center justify-between gap-4 p-5">
          <h2 className="min-w-0 break-words font-semibold">{nome}</h2>
          <button className="button-secondary" type="button" onClick={() => dialog.current?.close()}>Fechar</button>
        </div>
        <div className="bg-white p-6">
          {(previewSrc || src) && <NextImage unoptimized width={1200} height={800} src={previewSrc || src!} alt={nome} className="max-h-[65vh] w-full object-contain" />}
        </div>
      </dialog>
    </article>
  );
};
