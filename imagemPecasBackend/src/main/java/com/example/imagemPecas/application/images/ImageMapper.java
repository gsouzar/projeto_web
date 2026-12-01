
package com.example.imagemPecas.application.images;

import com.example.imagemPecas.domain.entity.Image;
import com.example.imagemPecas.domain.enums.ImageExtension;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Component
public class ImageMapper {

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
}
