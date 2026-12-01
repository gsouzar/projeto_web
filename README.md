# ImageLite — imagens de peças

Projeto de Aplicações Web com Next.js, React, TypeScript, Tailwind CSS, Spring Boot e PostgreSQL.

## O que está pronto

- Galeria inicial em `/galeria`, com redirecionamento de `/`.
- Pesquisa na API por nome **ou tags**, combinada com formato (PNG, JPG/JPEG, GIF e WebP).
- Cards reutilizáveis com formato, tamanho em Bytes/KB/MB/GB e data brasileira.
- Download ao clicar na imagem ou em **Baixar**, com nome e extensão corretos; **Visualizar** abre uma janela com fechamento por Escape.
- Cadastro em `/formulario`: nome, tags, arquivo, prévia, validação, envio multipart e confirmação.
- Estados de carregamento, erro e nenhum resultado; navegação por teclado e layout responsivo.

## Relação com os roteiros

| Roteiro | Implementação final |
| --- | --- |
| Aula 12 | `Template` com Header/Footer, container, barrel, alias `@`, `ImageCard`, modelo `Image`, `ImageService`, estado e componentes cliente. |
| Aula 13 | Consulta assíncrona, CORS para `http://localhost:3000`, lista dinâmica com `renderImageCard`/`renderImageCards` e chave pela URL. |
| Aula 14 | Input, select, Buscar e Adicionar imagem; parâmetros `query`/`extension`; download; ponto e extensão minúscula no nome do arquivo. |
| Aula 15 | `formatBytes`, `@JsonFormat`, extensão no card, hover, `Template.loading`, spinner, `RenderIf`, animação e navegação com `Link` ao formulário. |

O formulário de upload foi concluído usando o POST que o backend já oferecia, além da preparação de tela descrita na aula 15. Os exemplos intermediários das aulas foram substituídos pelo resultado final. A aparência escura do projeto foi preservada. A opção JPEG usa o valor `JPG` do enum existente, evitando alterar os registros do banco. WebP também já era suportado.

## Executar localmente

Pré-requisitos: **JDK 21 ou superior**, Node.js compatível com o Next.js 16 (20.9 ou superior) e Docker com Compose para o banco. O Maven Wrapper baixa o Maven automaticamente.

### Banco e backend

```powershell
cd imagemPecasBackend
docker compose up -d
.\mvnw.cmd spring-boot:run
```

No Linux/macOS, use `./mvnw spring-boot:run`.

- PostgreSQL: `localhost:5433`, banco `imagelite`, usuário/senha locais `postgres`.
- pgAdmin: `http://localhost:15432`, acesso local `admin@admin.com` / `admin`.
- API: `http://localhost:8080/v1/images`.

As credenciais do Compose são apenas para desenvolvimento local. Os dados ficam em `imagemPecasBackend/data` (ignorado pelo Git). Não é necessário apagar o banco para executar as atividades.

### Frontend

Em outro terminal:

```powershell
cd imagemPecasFront
npm ci
npm run dev
```

Abra `http://localhost:3000`. Opcionalmente copie `.env.example` para `.env.local` e ajuste `NEXT_PUBLIC_API_URL`. Ao alterar a origem do frontend, ajuste também o CORS do `ImagesController`.

### Contrato da API

- `GET /v1/images?query=memória&extension=JPG`: pesquisa; filtros vazios retornam todos os registros.
- `POST /v1/images`: multipart com `file`, `name` e `tags` separadas por vírgulas. Retorna `201` e `Location`.
- `GET /v1/images/{id}`: conteúdo original para visualização.
- `GET /v1/images/{id}?download=true`: conteúdo com `Content-Disposition: attachment` e nome do arquivo.
- Upload: até 20 MB por arquivo, 21 MB para o corpo multipart. Nome e tags: até 255 caracteres cada.

## Verificar

```powershell
cd imagemPecasBackend
.\mvnw.cmd test
cd ../imagemPecasFront
npm run lint
npm run build
```

Os testes Java usam H2 isolado, sem depender do PostgreSQL nem modificar dados reais. Cobrem upload, listagem, data, CORS, visualização, download, filtros por nome/tags/formato e entradas inválidas. H2 não substitui a verificação específica do PostgreSQL.

Verificação manual: cadastrar uma imagem, voltar à galeria, pesquisar por uma tag e formato, visualizar, fechar com Escape e baixar; conferir também busca sem resultado e erro com a API desligada.
