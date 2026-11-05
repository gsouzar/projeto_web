
package com.example.imagemPecas.domain.enums;

import lombok.Getter;
import org.springframework.http.MediaType;

import java.util.Arrays;

public enum ImageExtension {

    PNG(MediaType.IMAGE_PNG),
    JPG(MediaType.IMAGE_JPEG),
    GIF(MediaType.IMAGE_GIF),
    WEBP(MediaType.parseMediaType("image/webp"));

    @Getter
    private final MediaType mediaType;

    ImageExtension(MediaType mediaType) {
        this.mediaType = mediaType;
    }

    public static ImageExtension valueof(MediaType mediaType) {
        return Arrays.stream(values())
                .filter(ie -> ie.mediaType.isCompatibleWith(mediaType))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Formato de imagem não suportado: " + mediaType
                        )
                );
    }

    public static ImageExtension ofName(String name) {
        if (name == null || name.isBlank()) {
            return null;
        }

        return Arrays.stream(values())
                .filter(ie -> ie.name().equalsIgnoreCase(name))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Extensão inválida: " + name
                        )
                );
    }
}
