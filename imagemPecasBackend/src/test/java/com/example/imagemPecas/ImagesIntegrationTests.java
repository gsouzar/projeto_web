package com.example.imagemPecas;

import com.example.imagemPecas.infra.repository.ImageRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class ImagesIntegrationTests {
    @Autowired WebApplicationContext context;
    @Autowired ImageRepository repository;
    MockMvc mvc;

    @BeforeEach
    void setup() {
        repository.deleteAll();
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    String upload(String name, String tags, String contentType) throws Exception {
        return mvc.perform(multipart("/v1/images")
                        .file(new MockMultipartFile("file", "piece", contentType, new byte[]{1, 2, 3}))
                        .param("name", name).param("tags", tags))
                .andExpect(status().isCreated()).andReturn().getResponse().getHeader("Location");
    }

    @Test
    void uploadListPreviewAndDownload() throws Exception {
        String location = upload("placa mãe", "hardware, AMD", "image/png");
        mvc.perform(get("/v1/images").header("Origin", "http://localhost:3000"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("placa mãe"))
                .andExpect(jsonPath("$[0].size").value(3))
                .andExpect(jsonPath("$[0].uploadDate").value(LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))));
        mvc.perform(get(location)).andExpect(status().isOk())
                .andExpect(content().contentType("image/png"))
                .andExpect(content().bytes(new byte[]{1, 2, 3}))
                .andExpect(header().string("Content-Disposition", startsWith("inline;")));
        mvc.perform(get(location).param("download", "true"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", startsWith("attachment;")))
                .andExpect(header().string("Content-Disposition", containsString(".png")));
    }

    @Test
    void combinesFormatWithNameOrTagsIgnoringCase() throws Exception {
        upload("Placa", "AMD", "image/png");
        upload("Memória", "AMD", "image/jpeg");
        upload("Processador", "Intel", "image/png");
        mvc.perform(get("/v1/images").param("query", "amd").param("extension", "PNG"))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Placa"));
        mvc.perform(get("/v1/images").param("query", "MEMÓRIA").param("extension", "JPG"))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/v1/images").param("query", "inexistente"))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get("/v1/images")).andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void rejectsInvalidExtension() throws Exception {
        mvc.perform(get("/v1/images").param("extension", "PDF"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message", containsString("Extensão inválida")));
    }

    @Test
    void rejectsEmptyFile() throws Exception {
        mvc.perform(multipart("/v1/images").file(new MockMultipartFile("file", new byte[0]))
                        .param("name", "Placa").param("tags", "hardware"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsUnsupportedFile() throws Exception {
        mvc.perform(multipart("/v1/images").file(new MockMultipartFile("file", "test.txt", "text/plain", new byte[]{1}))
                        .param("name", "Placa").param("tags", "hardware"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsBlankNameAndTags() throws Exception {
        for (String[] values : new String[][]{{" ", "hardware"}, {"Placa", " , "}}) {
            mvc.perform(multipart("/v1/images").file(new MockMultipartFile("file", "test.png", "image/png", new byte[]{1}))
                            .param("name", values[0]).param("tags", values[1]))
                    .andExpect(status().isBadRequest());
        }
    }

    @Test
    void missingImageReturnsNotFound() throws Exception {
        mvc.perform(get("/v1/images/unknown")).andExpect(status().isNotFound());
    }
}
