import type { Image } from "./image.resource";

export class ImageService {
  baseURL = process.env.NEXT_PUBLIC_API_URL || "/api/backend/v1/images";

  private readonly demoImages: Image[] = [
    { name: "Processador AMD Ryzen 5 2600", extension: "JPG", size: 184_200, uploadDate: "23/09/2026", previewUrl: "https://upload.wikimedia.org/wikipedia/commons/1/16/AMD_Ryzen_5_2600_%2839851733273%29.jpg" },
    { name: "Placa de vídeo NVIDIA GTX 1080", extension: "PNG", size: 426_800, uploadDate: "07/10/2026", previewUrl: "https://upload.wikimedia.org/wikipedia/commons/7/75/NVIDIA_GTX1080.jpg" },
    { name: "Placa-mãe de computador", extension: "JPG", size: 358_400, uploadDate: "29/10/2026", previewUrl: "https://upload.wikimedia.org/wikipedia/commons/6/68/Computer_motherboard.jpg" },
    { name: "Memória RAM DDR4", extension: "GIF", size: 96_700, uploadDate: "18/11/2026", previewUrl: "https://upload.wikimedia.org/wikipedia/commons/6/6c/RAM_Module_%28SDRAM-DDR4%29.jpg" },
    { name: "Armazenamento SSD SATA", extension: "WEBP", size: 212_500, uploadDate: "01/12/2026", previewUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3e/A_SATA_SSD.jpg" },
  ].map(image => ({ ...image, url: image.previewUrl, demo: true }));

  async buscar(query = "", extension = "", signal?: AbortSignal): Promise<Image[]> {
    const params = new URLSearchParams({ query: query.trim(), extension });
    try {
      const response = await fetch(`${this.baseURL}?${params}`, { cache: "no-store", signal });
      await this.checkResponse(response);
      const images: Image[] = await response.json();
      return this.proxyImageUrls(images);
    } catch (error) {
      if (signal?.aborted) throw error;
      const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
      return this.demoImages.filter(image =>
        (!extension || image.extension === extension) &&
        (!normalizedQuery || `${image.name} ${image.extension}`.toLocaleLowerCase("pt-BR").includes(normalizedQuery))
      );
    }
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

  private proxyImageUrls(images: Image[]): Image[] {
    if (process.env.NEXT_PUBLIC_API_URL) return images;

    return images.map(image => ({
      ...image,
      url: image.url.replace(/^https?:\/\/[^/]+\/v1\/images/, "/api/backend/v1/images"),
    }));
  }

  private async checkResponse(response: Response): Promise<void> {
    if (response.ok) return;
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || `Não foi possível concluir a operação (HTTP ${response.status}).`);
  }
}

const service = new ImageService();
export const useImageService = () => service;
