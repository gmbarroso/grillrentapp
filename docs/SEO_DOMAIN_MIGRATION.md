# Domínio oficial e indexação do Seu.Zé

## Diagnóstico em 19/11/2026

- `https://seuzelandingpage.vercel.app/` responde 200 com a landing antiga, sem redirecionamento para o domínio oficial. O Google ainda pode escolher essa URL como resultado.
- `https://seuze.tech/` responde 200, mas o HTML publicado não possui descrição, canonical ou dados estruturados do nome do site.
- No domínio oficial, `/robots.txt` e `/sitemap.xml` respondem com o HTML da aplicação, pois os arquivos ainda não existem na versão publicada.
- O resultado `seuze.app` mostrado na captura usa outro domínio. As mudanças aqui consolidam a identidade de `seuze.tech`; não alteram resultados de outro domínio nem garantem posição no Google.

## Alterações preparadas

1. No repositório `gmbarroso/seuzelandingpage`, redirecionamento permanente do projeto antigo para `https://seuze.tech/`, preservando caminhos e parâmetros de consulta.
2. Neste frontend, título e descrição claros sobre gestão condominial, endereço canônico, Open Graph e dados estruturados `WebSite` com o nome Seu.Zé.
3. Arquivos públicos `robots.txt` e `sitemap.xml`, com a página inicial oficial no sitemap. Rotas de acesso, onboarding e aplicação recebem `X-Robots-Tag: noindex, follow`; continuam funcionando normalmente e não são bloqueadas pelo robots.txt.

O redirecionamento da landing antiga depende do deploy do projeto antigo. Adicionar uma regra só ao projeto `grillrentapp` não afeta o domínio vinculado ao projeto `seuzelandingpage`.

## Verificação após integrar os PRs e concluir os dois deploys

- Acessar `https://seuzelandingpage.vercel.app/`: deve retornar 308 e apontar para `https://seuze.tech/`.
- Conferir `https://seuze.tech/`: 200 com canonical `https://seuze.tech/`, descrição e nome Seu.Zé no HTML.
- Conferir `/robots.txt`: conteúdo de texto com Sitemap; `/sitemap.xml`: XML válido com a página inicial.
- Conferir `/login`, `/signup` e uma rota `/admin/...`: header `X-Robots-Tag: noindex, follow`.
- Confirmar que login, reservas e os demais fluxos continuam acessíveis aos usuários; a regra de indexação não é controle de acesso.

## Google Search Console

Na propriedade `seuze.tech`, enviar `https://seuze.tech/sitemap.xml`, inspecionar `https://seuze.tech/` e solicitar indexação. Se a propriedade antiga também estiver verificada, avaliar a ferramenta Mudança de endereço conforme as condições do Search Console.

Não bloquear o domínio antigo no robots.txt: o Google precisa poder visitar o redirecionamento para reconhecer a mudança. Não é necessário apagar o projeto antigo; manter o redirecionamento permanente evita links quebrados.

O Google precisa rastrear e processar as alterações. A troca do endereço e do nome nos resultados não é instantânea e não tem prazo garantido.

Referências: [mudança de endereço](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes), [URLs canônicas](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [nome do site](https://developers.google.com/search/docs/appearance/site-names), [redirecionamentos Vercel](https://vercel.com/docs/redirects).
