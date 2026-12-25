# BIA · Bacharelado em Inteligência Artificial — UNIPAMPA

Site oficial do **Bacharelado em Inteligência Artificial (BIA)** da Universidade
Federal do Pampa (UNIPAMPA), Campus Alegrete-RS — *o curso de IA mais disruptivo
do Brasil*.

🔗 **https://bia-unipampa.github.io**

## Sobre

Site estático (HTML + CSS + JavaScript vanilla, **sem build step**), publicado via
GitHub Pages. Trilíngue (PT / ES / EN), com estética neural / cyber-futurista e
matriz curricular interativa baseada no PPC (v1.4, 2026).

## Estrutura

```
index.html                 Página inicial (trilíngue PT/ES/EN)
matriz.html                Matriz passo a passo (explorador por semestre e por eixo)
grade.html                 Monte sua grade (planejador salvo no navegador)
ppc/index.html             PPC v1.6: mapa do currículo, ementas, horas e mapa do documento
ppc/trilha.html            Trilha do aluno, regras de ouro e lembretes (.ics)
ppc/integralizacao.html    Acompanhamento da integralização (salvo no navegador)
ppc/papeis.html            Guia do PPC por papel (docentes, coordenações, NDE, Comissão)
ppc/ppc-dados.js           Dados do PPC v1.6 (tabelas, trilha, papéis, mapa do documento)
ppc/ppc-ementas.js         Ementário extraído do PDF (gerado)
ppc/ppc.js                 Lógica das páginas do PPC
ppc/PDFs/                  PDFs do PPC (v1.4 e v1.6)
slides/                    Apresentações do curso (PDF, PPTX e HTML)
mercado.html               Mercado de IA: dados e estatísticas
inovacao.html              Inovação e criação de empresas com IA
por-que-bia.html           Por que o BIA é único
alegrete.html              Por que estudar em Alegrete / UNIPAMPA
stats.html                 Painel de estatísticas de acesso (não listado)
assets/css/styles.css       Estilos base
assets/css/pages.css        Componentes das páginas internas
assets/js/curriculum.js     Dados da matriz (8 semestres + eletivas com CH e semestre mínimo)
assets/js/i18n.js           Traduções PT/ES/EN (página inicial)
assets/js/app.js            i18n, render, modal e interações da página inicial
assets/js/neural.js         Fundo animado de rede neural (todas as páginas)
assets/js/site.js           Nav, revelação e tooltip das páginas internas
assets/js/matriz-guia.js    Lógica da página da matriz
assets/js/grade.js          Lógica do planejador de grade
assets/img/                 Favicon e OG image
```

As páginas internas estão, por ora, apenas em português.

## Desenvolvimento

Como é estático, basta servir a pasta:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

## Estatísticas de acesso

As visitas são contadas pelo [Umami](https://umami.is), sem cookies, no servidor `stats-bia.iotedu.org`. Toda página traz o mesmo contador, copiado do `index.html`, que só conta visitas a `bia.mutuca.org` e ao endereço antigo, `bia-unipampa.github.io` (cópias locais ficam de fora). O painel fica em [stats.html](https://bia-unipampa.github.io/stats.html).

As páginas também trazem o [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/), igualmente sem cookies, logo abaixo do contador do Umami. Os dados ficam no painel da Cloudflare, em Observability > Analytics > Web analytics.

Para conferir se todas as páginas têm o contador:

```bash
python3 -I .claude/skills/bia-conteudo/scripts/verifica-site.py .
```

Para o painel abrir dentro de `stats.html`, o Umami precisa permitir o domínio do site: `ALLOWED_FRAME_URLS=https://bia.mutuca.org` nas variáveis de ambiente do servidor.

## Créditos

Coordenado e impulsionado pelo [AI Horizon Labs](https://ai-horizon-labs.github.io).

© 2026 AI Horizon Labs · UNIPAMPA. Todos os direitos reservados.
