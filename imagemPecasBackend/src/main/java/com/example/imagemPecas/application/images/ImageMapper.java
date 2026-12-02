
package com.example.imagemPecas.application.images;

import com.example.imagemPecas.domain.entity.Image;
import com.example.imagemPecas.domain.enums.ImageExtension;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Component
public class ImageMapper {
    private static final Map<String, String> DEMO_IMAGE_URLS = Map.of(
            "Processador AMD Ryzen 5 2600", "https://upload.wikimedia.org/wikipedia/commons/1/16/AMD_Ryzen_5_2600_%2839851733273%29.jpg",
            "Placa de vídeo NVIDIA GTX 1080", "https://upload.wikimedia.org/wikipedia/commons/7/75/NVIDIA_GTX1080.jpg",
            "Placa-mãe de computador", "https://upload.wikimedia.org/wikipedia/commons/6/68/Computer_motherboard.jpg",
            "Memória RAM DDR4", "https://upload.wikimedia.org/wikipedia/commons/6/6c/RAM_Module_%28SDRAM-DDR4%29.jpg",
            "Armazenamento SSD SATA", "https://upload.wikimedia.org/wikipedia/commons/3/3e/A_SATA_SSD.jpg"
    );

    public Image mapToImage(
            MultipartFile file,
            String name,
            List<String> tags
    ) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Arquivo vazio ou inválido");
        }

        if (name == null || name.isBlank() || name.trim().length() > 255) {
            throw new IllegalArgumentException("Informe um nome com até 255 caracteres");
        }
        String normalizedTags = tags == null ? "" : tags.stream()
                .map(String::trim).filter(tag -> !tag.isEmpty())
                .collect(java.util.stream.Collectors.joining(","));
        if (normalizedTags.isEmpty() || normalizedTags.length() > 255) {
            throw new IllegalArgumentException("Informe tags com até 255 caracteres no total");
        }

        String contentType = file.getContentType();

        if (contentType == null) {
            throw new IllegalArgumentException(
                    "Não foi possível identificar o formato da imagem"
            );
        }

        ImageExtension extension = ImageExtension.valueof(
                MediaType.parseMediaType(contentType)
        );

        return Image.builder()
                .name(name.trim())
                .tags(normalizedTags)
                .size(file.getSize())
                .extension(extension)
                .file(file.getBytes())
                .build();
    }

    public ImageDTO imageToDTO(Image image, String url) {

        return ImageDTO.builder()
                .url(url)
                .previewUrl(DEMO_IMAGE_URLS.get(image.getName()))
                .extension(
                        image.getExtension() != null
                                ? image.getExtension().name()
                                : null
                )
                .name(image.getName())
                .size(image.getSize())
                .uploadDate(image.getUploadDate().toLocalDate())
                .build();
    }

    public String previewUrl(Image image) {
        return DEMO_IMAGE_URLS.get(image.getName());
    }
}
