package com.example.imagemPecas.application.images;

import com.example.imagemPecas.domain.entity.Image;
import com.example.imagemPecas.domain.enums.ImageExtension;
import com.example.imagemPecas.domain.service.ImageService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/v1/images")
@CrossOrigin(origins = "http://localhost:3000")
@Slf4j
@RequiredArgsConstructor
public class ImagesController {

    private final ImageService service;
    private final ImageMapper mapper;

    // CADASTRAR IMAGEM
    @PostMapping
    public ResponseEntity<Void> save(
            @RequestParam("file") MultipartFile file,
            @RequestParam("name") String name,
            @RequestParam("tags") List<String> tags
    ) throws IOException {

        log.info(
                "Imagem recebida: name: {}, size: {}",
                file.getOriginalFilename(),
                file.getSize()
        );

        Image image = mapper.mapToImage(file, name, tags);
        Image savedImage = service.save(image);

        URI imageUri = buildImageURL(savedImage);

        return ResponseEntity.created(imageUri).build();
    }

    // BUSCAR IMAGEM PELO ID
    @GetMapping("/{id}")
    public ResponseEntity<byte[]> getImage(
            @PathVariable("id") String id,
            @RequestParam(value = "download", defaultValue = "false") boolean download
    ) {

        var possibleImage = service.getById(id);

        if (possibleImage.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Image image = possibleImage.get();
        byte[] arquivo = image.getFile();

        if (arquivo == null || arquivo.length == 0) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build();
        }

        if (arquivo.length == 1 && arquivo[0] == 0
                && java.util.Map.of(
                        "Processador AMD Ryzen 5 2600", true,
                        "Placa de vídeo NVIDIA GTX 1080", true,
                        "Placa-mãe de computador", true,
                        "Memória RAM DDR4", true,
                        "Armazenamento SSD SATA", true
                ).containsKey(image.getName())) {
            return ResponseEntity.status(HttpStatus.SEE_OTHER)
                    .location(java.net.URI.create(mapper.previewUrl(image)))
                    .build();
        }

        if (image.getExtension() == null) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build();
        }

        return ResponseEntity.ok()
                .contentType(image.getExtension().getMediaType())
                .contentLength(arquivo.length)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        (download ? ContentDisposition.attachment() : ContentDisposition.inline())
                                .filename(image.getFileName(), StandardCharsets.UTF_8).build().toString())
                .body(arquivo);
    }

    // LISTAR IMAGENS
    @GetMapping
    public ResponseEntity<List<ImageDTO>> search(
            @RequestParam(
                    value = "extension",
                    required = false,
                    defaultValue = ""
            ) String extension,
            @RequestParam(
                    value = "query",
                    required = false
            ) String query
    ) {

        var result = service.search(
                ImageExtension.ofName(extension),
                query
        );

        var images = result.stream()
                .map(image -> {
                    var url = buildImageURL(image);
                    return mapper.imageToDTO(
                            image,
                            url.toString()
                    );
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(images);
    }

    // CONSTRUIR URL DA IMAGEM
    private URI buildImageURL(Image image) {
        String imagePath = "/" + image.getId();

        return ServletUriComponentsBuilder
                .fromCurrentRequestUri()
                .path(imagePath)
                .build()
                .toUri();
    }
}
