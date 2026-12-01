"use client";

import Link from "next/link";
import NextImage from "next/image";
import { useEffect, useState } from "react";
import { Template } from "@/components";
import { useImageService } from "@/resources/image/image.service";

const allowedTypes = ["image/png", "image/jpeg", "image/gif", "image/webp"];

export default function FormularioPage() {
  const service = useImageService();
  const [name, setName] = useState("");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError("");
    if (!name.trim() || !tags.split(",").some(tag => tag.trim())) { setError("Preencha o nome e pelo menos uma tag."); return; }
    if (!file || !allowedTypes.includes(file.type) || file.size === 0 || file.size > 20 * 1024 * 1024) {
      setError("Selecione uma imagem PNG, JPG, GIF ou WebP, não vazia e de até 20 MB."); return;
    }
    setLoading(true);
    try {
      await service.salvar(file, name, tags);
      setSuccess(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Falha ao enviar a imagem. Tente novamente.");
    } finally { setLoading(false); }
  }

  return (
    <Template loading={loading}>
      <div className="mx-auto max-w-2xl">
        <Link href="/galeria" className="text-sm text-blue-300 underline">Voltar para a galeria</Link>
        <h1 className="mt-6 text-3xl font-bold">Cadastrar imagem</h1>
        <p className="mt-2 text-gray-400">Dê um nome à peça e adicione tags para encontrá-la depois.</p>
        {success ? <div role="status" className="mt-8 rounded-xl border border-green-400/30 bg-green-500/10 p-6"><h2 className="text-xl font-semibold text-green-200">Imagem cadastrada com sucesso!</h2><Link href="/galeria" className="button-primary mt-5 inline-block">Ver na galeria</Link><button type="button" className="button-secondary ml-3 mt-5" onClick={() => { setSuccess(false); setName(""); setTags(""); setFile(null); setPreview(""); }}>Cadastrar outra</button></div> :
          <form onSubmit={save} className="mt-8 space-y-6 rounded-2xl border border-white/10 bg-[#111827] p-6 sm:p-8">
            {error && <p role="alert" className="rounded-lg bg-red-500/10 p-4 text-red-200">{error}</p>}
            <fieldset disabled={loading} className="space-y-6">
              <div><label className="field-label" htmlFor="name">Nome da imagem</label><input id="name" className="field" required maxLength={255} value={name} onChange={event => setName(event.target.value)} placeholder="Ex.: Placa-mãe B550" /></div>
              <div><label className="field-label" htmlFor="tags">Tags</label><input id="tags" className="field" required maxLength={255} value={tags} onChange={event => setTags(event.target.value)} aria-describedby="tags-help" placeholder="placa-mãe, computador, AMD" /><p id="tags-help" className="mt-2 text-sm text-gray-400">Separe as tags por vírgulas.</p></div>
              <div><label className="field-label" htmlFor="file">Arquivo de imagem</label><input id="file" type="file" required accept="image/png,image/jpeg,image/gif,image/webp" className="field file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white" aria-describedby="file-help" onChange={event => { const selected = event.target.files?.[0] || null; setFile(selected); setPreview(selected ? URL.createObjectURL(selected) : ""); setError(""); }} /><p id="file-help" className="mt-2 text-sm text-gray-400">PNG, JPG, GIF ou WebP. Até 20 MB.</p></div>
              {preview && <NextImage unoptimized src={preview} alt="Prévia da imagem selecionada" width={640} height={320} className="max-h-64 w-full rounded-xl bg-white object-contain p-4" />}
              <button type="submit" className="button-primary w-full">{loading ? "Salvando..." : "Salvar imagem"}</button>
            </fieldset>
          </form>}
      </div>
    </Template>
  );
}
