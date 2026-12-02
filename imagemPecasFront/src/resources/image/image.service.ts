import type { Image } from "./image.resource";

export class ImageService {
  baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/v1/images";

  async buscar(query = "", extension = "", signal?: AbortSignal): Promise<Image[]> {
    const params = new URLSearchParams({ query: query.trim(), extension });
    const response = await fetch(`${this.baseURL}?${params}`, { cache: "no-store", signal })
      .catch(() => { throw new Error("Não foi possível conectar à API. Inicie o backend e tente novamente."); });
    await this.checkResponse(response);
    return response.json();
  }

  async salvar(file: File, name: string, tags: string): Promise<void> {
    const form = new FormData();
    form.append("file", file);
    form.append("name", name.trim());
    form.append("tags", tags);
    const response = await fetch(this.baseURL, { method: "POST", body: form })
      .catch(() => { throw new Error("Não foi possível conectar à API. Inicie o backend e tente novamente."); });
    await this.checkResponse(response);
  }

  private async checkResponse(response: Response): Promise<void> {
    if (response.ok) return;
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || `Não foi possível concluir a operação (HTTP ${response.status}).`);
  }
}

const service = new ImageService();
export const useImageService = () => service;
