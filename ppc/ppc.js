/* =========================================================================
   BIA · PPC v1.6 interativo
   Mapa do currículo, ementas, mapa do documento, busca, trilha do aluno,
   guia por papel, exportação para agenda (.ics) e painel de integralização.
   Cada bloco só roda se o elemento correspondente existir na página.
   ========================================================================= */
(function () {
  "use strict";

  const D = window.PPC;
  let EMENTAS = window.PPC_EMENTAS || null;
  let carregando = null;
  /* O ementário (170 KB) só é baixado quando alguém precisa dele. */
  function garanteEmentas() {
    if (EMENTAS) return Promise.resolve(EMENTAS);
    if (!carregando) {
      carregando = new Promise((ok, falha) => {
        const s = document.createElement("script");
        s.src = "ppc-ementas.js";
        s.onload = () => { EMENTAS = window.PPC_EMENTAS || {}; ok(EMENTAS); };
        s.onerror = falha;
        document.head.appendChild(s);
      });
    }
    return carregando;
  }
  const $ = (sel, root) => (root || document).querySelector(sel);
  const fmt = (n) => Number(n).toLocaleString("pt-BR");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const pdf = (p) => `${D.PDF}#page=${p}`;
  const pdfLink = (p, txt) => `<a class="pg" href="${pdf(p)}" target="_blank" rel="noopener">${txt || "PDF, p. " + p}</a>`;
  const CH_LABELS = ["Presencial teórica", "Presencial prática", "EaD teórica", "EaD prática", "Extensão"];
  const CH_CORES = ["var(--cyan)", "var(--ia)", "var(--fm)", "var(--cg)", "var(--cp)"];
  const ementaDe = (c) => (EMENTAS ? EMENTAS[c.em || c.n] || null : null);

  /* ---------------- componente: painel de detalhes ---------------- */
  function chBar(ch, total) {
    return `<div class="ccbar" role="img" aria-label="Distribuição da carga horária">${ch
      .map((v, i) => (v ? `<span style="--c:${CH_CORES[i]};flex:${v}" title="${CH_LABELS[i]}: ${v} h"></span>` : ""))
      .join("")}</div><ul class="cclegend">${ch
      .map((v, i) => (v ? `<li><i style="--c:${CH_CORES[i]}"></i>${CH_LABELS[i]} <b>${v} h</b></li>` : ""))
      .join("")}</ul><p class="cctotal">${total} h no total</p>`;
  }

  function listaHtml(itens) {
    return `<ul class="ccl">${itens.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  }

  function abreComponente(c, tipo) {
    const mostra = () => mostraComponente(c, tipo);
    garanteEmentas().then(mostra, mostra);
  }

  function mostraComponente(c, tipo) {
    const dlg = $("#ccDialog");
    if (!dlg) return;
    const em = ementaDe(c);
    const eixo = tipo === "cccg" ? D.EIXOS.cg : D.EIXOS[c.e];
    const quando = tipo === "cccg" ? `Eletiva · a partir do ${c.de}º semestre` : `${c.s}º semestre · ${eixo.nome}`;
    let html = `<p class="cc__tag" style="--c:${eixo.cor}">${esc(quando)}</p><h2 class="cc__title" id="ccTitle">${esc(c.n)}</h2>`;
    html += `<div class="cc__meta"><span>${c.cr} créditos</span>${c.sbc ? `<span>SBC · eixo ${c.sbc}: ${esc(D.SBC[c.sbc])}</span>` : ""}</div>`;
    html += chBar(c.ch, c.h);
    if (em) {
      html += `<h3>Ementa</h3><p>${esc(em.ementa)}</p>`;
      html += `<h3>Objetivo geral</h3><p>${esc(em.objetivo)}</p>`;
      if (em.especificos.length) html += `<h3>Objetivos específicos</h3>${listaHtml(em.especificos)}`;
      html += `<details class="cc__bib"><summary>Bibliografia básica (${em.bib_basica.length})</summary>${listaHtml(em.bib_basica)}</details>`;
      html += `<details class="cc__bib"><summary>Bibliografia complementar (${em.bib_comp.length})</summary>${listaHtml(em.bib_comp)}</details>`;
      html += `<p class="cc__pdf">${pdfLink(em.pagina, "Abrir esta ementa no PDF (p. " + em.pagina + ")")}</p>`;
    } else {
      html += `<p class="note">Ementa não encontrada no ementário. Consulte o ${pdfLink(135, "capítulo 3 do PDF")}.</p>`;
    }
    $("#ccBody").innerHTML = html;
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  }

  function initDialog() {
    const dlg = $("#ccDialog");
    if (!dlg) return;
    $("#ccClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* ---------------- mapa do currículo ---------------- */
  const filtro = { eixo: null, destaque: null, sbc: "", busca: "" };

  function textoBusca(c) {
    const em = ementaDe(c);
    return norm(c.n + " " + (em ? em.ementa + " " + em.objetivo : ""));
  }
  const DESTAQUES = { ext: (c) => c.ch[4] > 0, ead: (c) => c.ch[2] + c.ch[3] > 0 };

  function casaFiltro(c, tipo) {
    const eixo = tipo === "cccg" ? "cg" : c.e;
    const testes = [
      !filtro.eixo || filtro.eixo === eixo,
      !filtro.destaque || DESTAQUES[filtro.destaque](c),
      !filtro.sbc || String(c.sbc) === filtro.sbc,
      !filtro.busca || textoBusca(c).includes(norm(filtro.busca))
    ];
    return testes.every(Boolean);
  }

  function noHtml(c, i, tipo) {
    const eixo = tipo === "cccg" ? "cg" : c.e;
    const tags = [];
    if (c.ch[4]) tags.push(`<span class="mnode__t mnode__t--ext">${c.ch[4]} h ext.</span>`);
    if (c.ch[2] || c.ch[3]) tags.push(`<span class="mnode__t">${c.ch[2] + c.ch[3]} h EaD</span>`);
    return `<button type="button" class="mnode" data-tipo="${tipo}" data-i="${i}" style="--c:${D.EIXOS[eixo].cor}">
      <span class="mnode__n">${esc(c.n)}</span><span class="mnode__h">${c.h} h${tags.join("")}</span></button>`;
  }

  function renderMapa() {
    const root = $("#mapaGrid");
    if (!root) return;
    let html = "";
    for (let s = 1; s <= 8; s += 1) {
      const comps = D.CCOG.map((c, i) => [c, i]).filter(([c]) => c.s === s && c.e !== "pi" && !/Trabalho de Conclusão/.test(c.n));
      const h = D.CCOG.filter((c) => c.s === s).reduce((a, c) => a + c.h, 0);
      html += `<div class="mcol"><div class="mcol__head"><b>${s}º</b><span>${h} h obrig.</span></div>`;
      html += comps.map(([c, i]) => noHtml(c, i, "ccog")).join("");
      for (let k = 0; k < (D.VAGAS_CCCG[s] || 0); k += 1) {
        html += `<a class="mnode mnode--slot" href="#eletivas" style="--c:var(--cg)"><span class="mnode__n">Eletiva (CCCG)</span><span class="mnode__h">escolha livre</span></a>`;
      }
      html += "</div>";
    }
    root.innerHTML = html;
    const spine = $("#mapaSpine");
    spine.innerHTML = D.CCOG.map((c, i) => [c, i])
      .filter(([c]) => c.e === "pi" || /Trabalho de Conclusão/.test(c.n))
      .map(([c, i]) => noHtml(c, i, "ccog"))
      .join("");
    aplicaFiltro();
  }

  function renderEletivas() {
    const root = $("#eletivasGrid");
    if (!root) return;
    const areas = [...new Set(D.CCCG.map((c) => c.area))];
    const chips = $("#eletivasChips");
    chips.innerHTML = `<button type="button" class="chip" aria-pressed="true" data-area="">Todas (${D.CCCG.length})</button>` +
      areas.map((a) => `<button type="button" class="chip" aria-pressed="false" data-area="${esc(a)}">${esc(a)}</button>`).join("");
    root.innerHTML = D.CCCG.map((c, i) => noHtml(c, i, "cccg").replace("mnode", `mnode mnode--el" data-area="${esc(c.area)}`).replace(`<span class="mnode__h">`, `<span class="mnode__h">desde o ${c.de}º · `)).join("");
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      root.querySelectorAll(".mnode").forEach((n) => { n.hidden = Boolean(b.dataset.area) && n.dataset.area !== b.dataset.area; });
    });
  }

  function aplicaFiltro() {
    let n = 0;
    let h = 0;
    document.querySelectorAll("#mapa .mnode[data-i]").forEach((el) => {
      const tipo = el.dataset.tipo;
      const c = (tipo === "cccg" ? D.CCCG : D.CCOG)[Number(el.dataset.i)];
      const ok = casaFiltro(c, tipo);
      el.classList.toggle("is-dim", !ok);
      if (ok && tipo === "ccog") { n += 1; h += filtro.destaque === "ext" ? c.ch[4] : c.h; }
    });
    const ativo = filtro.eixo || filtro.destaque || filtro.sbc || filtro.busca;
    const out = $("#mapaStatus");
    if (out) {
      out.textContent = ativo
        ? `${n} componentes obrigatórios em destaque, somando ${fmt(h)} h${filtro.destaque === "ext" ? " de extensão" : ""}.`
        : `33 componentes obrigatórios (2.550 h) e ${D.CCCG.length} eletivas. Toque em qualquer um para ver a ementa.`;
    }
  }

  function initMapa() {
    if (!$("#mapa")) return;
    renderMapa();
    renderEletivas();
    const chips = $("#mapaEixos");
    chips.innerHTML = Object.entries(D.EIXOS).map(([k, e]) =>
      `<button type="button" class="chip" aria-pressed="false" data-eixo="${k}" style="--c:${e.cor}"><span class="chip__dot"></span>${esc(e.nome)}</button>`).join("");
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", String(on));
      filtro.eixo = on ? b.dataset.eixo : null;
      aplicaFiltro();
    });
    const dest = $("#mapaDestaque");
    dest.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      dest.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", String(on));
      filtro.destaque = on ? b.dataset.d : null;
      aplicaFiltro();
    });
    const sbc = $("#mapaSbc");
    sbc.innerHTML = `<option value="">Todos os eixos da SBC</option>` +
      Object.entries(D.SBC).map(([k, v]) => `<option value="${k}">Eixo ${k} · ${esc(v)}</option>`).join("");
    sbc.addEventListener("change", () => { filtro.sbc = sbc.value; aplicaFiltro(); });
    $("#mapaBusca").addEventListener("input", (e) => { filtro.busca = e.target.value.trim(); garanteEmentas().then(aplicaFiltro, aplicaFiltro); });
    document.addEventListener("click", (e) => {
      const n = e.target.closest(".mnode[data-i]");
      if (!n) return;
      const tipo = n.dataset.tipo;
      abreComponente((tipo === "cccg" ? D.CCCG : D.CCOG)[Number(n.dataset.i)], tipo);
    });
  }

  /* ---------------- composição das 3.210 h ---------------- */
  function initHoras() {
    const root = $("#horasBar");
    if (!root) return;
    const H = D.HORAS;
    const partes = [
      ["Obrigatórias (demais)", H.demais, "var(--ia)", "Matemática, computação e IA, do 1º ao 6º semestre"],
      ["Extensão vinculada (ACEV)", H.acev, "var(--cp)", "270 h dentro das RPs I, II, V e VI"],
      ["TCC I e II", H.tcc, "var(--pi)", "150 h + 180 h"],
      ["Eletivas (CCCG)", H.cccg, "var(--cg)", "240 h à sua escolha"],
      ["Atividades complementares (ACG)", H.acg, "var(--fm)", "360 h em ensino, pesquisa, cultura e gestão"],
      ["Extensão específica (ACEE)", H.acee, "var(--cyan)", "60 h no Unipampa Cidadã"]
    ];
    root.innerHTML = partes.map(([n, h, c]) =>
      `<span class="hbar__seg" tabindex="0" style="--c:${c};flex:${h}" aria-label="${esc(n)}: ${fmt(h)} h"></span>`).join("");
    $("#horasLegenda").innerHTML = partes.map(([n, h, c, d]) =>
      `<li style="--c:${c}"><i></i><div><b>${fmt(h)} h</b> ${esc(n)}<span>${esc(d)}</span></div></li>`).join("");
  }

  /* ---------------- mapa do documento ---------------- */
  function initDoc() {
    const root = $("#docMapa");
    if (!root) return;
    const lista = $("#docRamos");
    lista.innerHTML = D.DOC.map((c, i) =>
      `<button type="button" class="dbranch" role="tab" aria-selected="${i === 2}" aria-controls="docPainel" data-i="${i}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join("");
    const painel = $("#docPainel");
    const mostra = (i) => {
      const c = D.DOC[i];
      painel.innerHTML = `<div class="dpanel__head"><h3>${esc(c.t)}</h3>${pdfLink(c.p, "Abrir no PDF")}</div><ol class="dleaves">${c.s
        .map(([t, p]) => `<li><a href="${pdf(p)}" target="_blank" rel="noopener"><span>${esc(t)}</span><em>p. ${p}</em></a></li>`)
        .join("")}</ol>`;
      lista.querySelectorAll(".dbranch").forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset.i) === i)));
    };
    lista.addEventListener("click", (e) => {
      const b = e.target.closest(".dbranch");
      if (b) mostra(Number(b.dataset.i));
    });
    mostra(2);
  }

  /* ---------------- busca geral ---------------- */
  function initBusca() {
    const input = $("#buscaPPC");
    if (!input) return;
    const out = $("#buscaRes");
    const base = [];
    D.CCOG.forEach((c, i) => base.push({ t: c.n, d: `${c.s}º semestre · obrigatória`, txt: () => c.n + " " + ((ementaDe(c) || {}).ementa || ""), a: () => abreComponente(D.CCOG[i], "ccog") }));
    D.CCCG.forEach((c, i) => base.push({ t: c.n, d: `eletiva · desde o ${c.de}º`, txt: () => c.n + " " + ((ementaDe(c) || {}).ementa || ""), a: () => abreComponente(D.CCCG[i], "cccg") }));
    D.DOC.forEach((c) => c.s.forEach(([t, p]) => base.push({ t, d: `${c.t} · p. ${p}`, txt: t + " " + c.t, href: pdf(p) })));
    D.REGRAS_ALUNO.forEach(([t, d, p]) => base.push({ t, d: d + ` (p. ${p})`, txt: t + " " + d, href: pdf(p) }));
    D.PAPEIS.forEach((r) => r.blocos.forEach((b) => b.itens.forEach((it) => base.push({ t: it, d: `${r.nome} · ${b.t}`, txt: it + " " + r.nome + " " + b.t, href: pdf(b.p) }))));
    let achados = [];
    const texto = (b) => norm(typeof b.txt === "function" ? b.txt() : b.txt);
    const procura = () => {
      const q = norm(input.value.trim());
      if (q.length < 2) { out.innerHTML = ""; return; }
      const termos = q.split(/\s+/);
      achados = base.filter((b) => { const t = texto(b); return termos.every((w) => t.includes(w)); }).slice(0, 12);
      out.innerHTML = achados.length
        ? achados.map((b, i) => b.href
          ? `<li><a href="${b.href}" target="_blank" rel="noopener"><b>${esc(b.t)}</b><span>${esc(b.d)}</span></a></li>`
          : `<li><button type="button" data-k="${i}"><b>${esc(b.t)}</b><span>${esc(b.d)}</span></button></li>`).join("")
        : `<li class="busca__vazio">Nada encontrado. Tente outra palavra, como “TCC”, “extensão” ou “visão”.</li>`;
    };
    input.addEventListener("focus", () => { garanteEmentas().catch(() => {}); }, { once: true });
    input.addEventListener("input", () => { procura(); garanteEmentas().then(procura, () => {}); });
    out.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-k]");
      if (b) achados[Number(b.dataset.k)].a();
    });
  }

  /* ---------------- agenda (.ics) ---------------- */
  function segundaSegunda(ano, mes) {
    const d = new Date(Date.UTC(ano, mes, 1));
    const add = (8 - d.getUTCDay()) % 7;
    return new Date(Date.UTC(ano, mes, 1 + add + 7));
  }
  function inicioSemestre(ano, metade) { return segundaSegunda(ano, metade === 1 ? 2 : 7); }
  const OFFSET = { inicio: 0, meio: 56, fim: 105 };
  const somaDias = (d, n) => new Date(d.getTime() + n * 86400000);
  const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
  const br = (d) => d.toLocaleDateString("pt-BR", { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" });
  function semestreN(ano, metade, k) {
    const idx = (ano * 2 + (metade - 1)) + (k - 1);
    return { ano: Math.floor(idx / 2), metade: (idx % 2) + 1 };
  }

  function icsEscape(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function dobra(linha) {
    const out = [];
    let resto = linha;
    while (new TextEncoder().encode(resto).length > 73) {
      let corte = 73;
      while (new TextEncoder().encode(resto.slice(0, corte)).length > 73) corte -= 1;
      out.push(resto.slice(0, corte));
      resto = " " + resto.slice(corte);
    }
    out.push(resto);
    return out.join("\r\n");
  }
  function geraIcs(eventos, nome) {
    const agora = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BIA UNIPAMPA//PPC v1.6//PT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsEscape(nome)];
    eventos.forEach((ev, i) => {
      linhas.push("BEGIN:VEVENT", `UID:bia-ppc-${ymd(ev.data)}-${i}-${Math.random().toString(36).slice(2, 8)}@bia-unipampa.github.io`, "DTSTAMP:" + agora,
        "DTSTART;VALUE=DATE:" + ymd(ev.data), "DTEND;VALUE=DATE:" + ymd(somaDias(ev.data, 1)),
        "SUMMARY:" + icsEscape(ev.t), "DESCRIPTION:" + icsEscape(ev.d + "\n\nFonte: PPC do BIA v1.6. Datas aproximadas: confira o calendário acadêmico da UNIPAMPA."));
      if (ev.rrule) linhas.push("RRULE:" + ev.rrule);
      linhas.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEscape(ev.t), "TRIGGER:-P1D", "END:VALARM", "END:VEVENT");
    });
    linhas.push("END:VCALENDAR");
    return linhas.map(dobra).join("\r\n") + "\r\n";
  }
  function baixa(conteudo, nomeArq, tipo) {
    const blob = new Blob([conteudo], { type: tipo });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nomeArq;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function linkGoogle(ev) {
    const p = new URLSearchParams({ action: "TEMPLATE", text: ev.t, dates: `${ymd(ev.data)}/${ymd(somaDias(ev.data, 1))}`, details: ev.d + "\n\nFonte: PPC do BIA v1.6. Datas aproximadas." });
    if (ev.rrule) p.set("recur", "RRULE:" + ev.rrule);
    return "https://calendar.google.com/calendar/render?" + p.toString();
  }
  function linkOutlook(ev) {
    const iso = (d) => d.toISOString().slice(0, 10);
    const p = new URLSearchParams({ subject: ev.t, body: ev.d, startdt: iso(ev.data), enddt: iso(somaDias(ev.data, 1)), allday: "true", path: "/calendar/action/compose", rru: "addevent" });
    return "https://outlook.live.com/calendar/0/deeplink/compose?" + p.toString();
  }
  function previa(root, eventos) {
    root.innerHTML = eventos.map((ev) => `<li><time>${br(ev.data)}${ev.rrule ? " · mensal" : ""}</time><div><b>${esc(ev.t)}</b><span>${esc(ev.d)}</span></div>
      <span class="agenda__links"><a href="${linkGoogle(ev)}" target="_blank" rel="noopener" aria-label="Adicionar ao Google Agenda: ${esc(ev.t)}">Google</a><a href="${linkOutlook(ev)}" target="_blank" rel="noopener" aria-label="Adicionar ao Outlook: ${esc(ev.t)}">Outlook</a></span></li>`).join("");
  }
  function opcoesSemestre(sel, padrao) {
    const anos = [2027, 2028, 2029, 2030, 2031, 2032];
    sel.innerHTML = anos.flatMap((a) => [1, 2].map((m) => `<option value="${a}-${m}"${`${a}-${m}` === padrao ? " selected" : ""}>${a}/${m}</option>`)).join("");
  }

  /* lembretes do estudante: [semestre, momento, título, descrição, categoria] */
  const AGENDA_ALUNO = [
    [1, "inicio", "Acolhida da Coordenação e Calourada", "Conheça o PPC, as normas e a monitoria. Aprovação exige nota 6,0 e 75% de frequência.", "marcos"],
    [2, "inicio", "Planejar o Unipampa Cidadã (ACEE, 60 h)", "Extensão específica obrigatória. Recomendação: concluir até o 6º semestre.", "marcos"],
    [4, "inicio", "Escolher eletivas (CCCGs)", "A maior parte das eletivas abre a partir do 4º semestre. Meta: 240 h.", "marcos"],
    [5, "meio", "Tema e orientador do TCC", "Converse com docentes do curso sobre tema e orientação.", "marcos"],
    [6, "inicio", "Concluir a extensão neste semestre", "Recomendação do PPC: extensão concluída até o 6º semestre.", "marcos"],
    [6, "meio", "Proposta simplificada do TCC I", "Matrícula no TCC I: 1.600 h integralizadas e proposta com anuência do orientador.", "marcos"],
    [7, "inicio", "TCC I: Calendário de TCC", "Confira as datas-limite do Calendário de TCC. Entregas só com autorização do orientador.", "marcos"],
    [7, "fim", "Seminário de Andamento (TCC I)", "Banca de no mínimo 3 avaliadores; até 30 min de apresentação.", "marcos"],
    [8, "inicio", "Conferir a integralização", "ACG 360 h, ACEE 60 h, eletivas 240 h e situação do Enade.", "marcos"],
    [8, "fim", "Seminário Final e versão final do TCC II", "Entregue o PDF final com as correções da banca no prazo do Calendário de TCC.", "marcos"],
    [16, "inicio", "Prazo máximo de integralização", "O 16º semestre é o limite para concluir o curso.", "marcos"]
  ];

  function eventosAluno(ingresso, cats) {
    const [ano, metade] = ingresso.split("-").map(Number);
    const ev = [];
    const quando = (k, m) => { const s = semestreN(ano, metade, k); return somaDias(inicioSemestre(s.ano, s.metade), OFFSET[m]); };
    if (cats.includes("semestre")) {
      for (let k = 1; k <= 8; k += 1) ev.push({ data: quando(k, "inicio"), t: `BIA · início do ${k}º semestre`, d: "Confira matrícula, planos de ensino e critérios de avaliação de cada componente." });
    }
    if (cats.includes("acg")) {
      for (let k = 1; k <= 8; k += 1) ev.push({ data: quando(k, "meio"), t: "BIA · registrar ACGs do semestre", d: "Envie o Formulário de Solicitação de ACG com os comprovantes à Secretaria Acadêmica, no prazo do calendário." });
    }
    if (cats.includes("marcos")) AGENDA_ALUNO.forEach(([k, m, t, d]) => ev.push({ data: quando(k, m), t: "BIA · " + t, d }));
    return ev.sort((a, b) => a.data - b.data);
  }

  function initAgendaAluno() {
    const form = $("#agendaAluno");
    if (!form) return;
    const sel = $("#agIngresso");
    opcoesSemestre(sel, "2027-1");
    const cats = () => [...form.querySelectorAll("input[data-cat]:checked")].map((i) => i.dataset.cat);
    const atualiza = () => previa($("#agPrevia"), eventosAluno(sel.value, cats()));
    form.addEventListener("change", atualiza);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      baixa(geraIcs(eventosAluno(sel.value, cats()), "BIA · minha trilha"), `bia-trilha-${sel.value}.ics`, "text/calendar;charset=utf-8");
    });
    atualiza();
  }

  /* ---------------- trilha ---------------- */
  function initTrilha() {
    const root = $("#trilha");
    if (!root) return;
    root.innerHTML = D.TRILHA.map((s) => `<li class="trail__step reveal"><div class="trail__n">${s.s}º</div><div class="trail__body"><h3>${esc(s.t)}</h3>${listaHtml(s.itens)}</div></li>`).join("");
    const regras = $("#regras");
    if (regras) regras.innerHTML = D.REGRAS_ALUNO.map(([t, d, p]) => `<div class="rule reveal"><b>${esc(t)}</b><p>${esc(d)}</p>${pdfLink(p)}</div>`).join("");
  }

  /* ---------------- guia por papel ---------------- */
  function eventosPapel(papel, inicio, nSem) {
    const [ano, metade] = inicio.split("-").map(Number);
    const ev = [];
    for (let k = 1; k <= nSem; k += 1) {
      const s = semestreN(ano, metade, k);
      const base = inicioSemestre(s.ano, s.metade);
      papel.agenda.forEach(([m, t, d]) => {
        if (m === "mensal") {
          if (k === 1) ev.push({ data: base, t: "BIA · " + t, d, rrule: `FREQ=MONTHLY;COUNT=${nSem * 6}` });
        } else {
          ev.push({ data: somaDias(base, OFFSET[m]), t: `BIA · ${t} (${s.ano}/${s.metade})`, d });
        }
      });
    }
    return ev.sort((a, b) => a.data - b.data);
  }

  function initPapeis() {
    const tabs = $("#papeisTabs");
    if (!tabs) return;
    tabs.innerHTML = D.PAPEIS.map((r, i) => `<button type="button" role="tab" class="ptab" id="tab-${r.id}" aria-controls="papelPainel" aria-selected="${i === 0}" data-id="${r.id}"><span aria-hidden="true">${r.ico}</span>${esc(r.nome)}</button>`).join("");
    const painel = $("#papelPainel");
    const mostra = (id) => {
      const r = D.PAPEIS.find((x) => x.id === id);
      tabs.querySelectorAll(".ptab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === id)));
      painel.setAttribute("aria-labelledby", "tab-" + id);
      let html = `<p class="role__lead">${esc(r.resumo)}</p><div class="grid grid--2 role__grid">`;
      html += r.blocos.map((b) => `<div class="tile tile--line" style="--c:var(--cyan)"><h3>${esc(b.t)}</h3>${listaHtml(b.itens)}<div class="tile__foot">${pdfLink(b.p, "Ver no PDF, p. " + b.p)}</div></div>`).join("");
      html += "</div>";
      if (r.agenda.length) {
        html += `<form class="agenda pcard" id="agendaPapel"><h3>Lembretes de ${esc(r.nome)} na sua agenda</h3>
          <div class="agenda__row"><div class="field"><label for="apInicio">A partir de</label><select id="apInicio"></select></div>
          <div class="field"><label for="apN">Por</label><select id="apN"><option value="2">1 ano</option><option value="4" selected>2 anos</option><option value="8">4 anos</option></select></div>
          <button class="btn btn--solid" type="submit">Baixar .ics</button></div>
          <ul class="agenda__list" id="apPrevia"></ul></form>`;
      } else {
        html += `<p class="note">Este papel não tem prazos semestrais próprios no PPC.</p>`;
      }
      painel.innerHTML = html;
      const f = $("#agendaPapel");
      if (!f) return;
      opcoesSemestre($("#apInicio"), "2027-1");
      const gera = () => eventosPapel(r, $("#apInicio").value, Number($("#apN").value));
      const at = () => previa($("#apPrevia"), gera());
      f.addEventListener("change", at);
      f.addEventListener("submit", (e) => { e.preventDefault(); baixa(geraIcs(gera(), "BIA · " + r.nome), `bia-${r.id}.ics`, "text/calendar;charset=utf-8"); });
      at();
    };
    tabs.addEventListener("click", (e) => { const b = e.target.closest(".ptab"); if (b) { mostra(b.dataset.id); history.replaceState(null, "", "#" + b.dataset.id); } });
    tabs.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const bs = [...tabs.querySelectorAll(".ptab")];
      const i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      const j = (i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length;
      bs[j].focus();
      bs[j].click();
    });
    const inicial = D.PAPEIS.find((r) => "#" + r.id === location.hash);
    mostra(inicial ? inicial.id : D.PAPEIS[0].id);
  }

  /* ---------------- integralização ---------------- */
  const KEY = "bia-integralizacao-v16";
  const GRUPOS = { 1: "I · Ensino", 2: "II · Pesquisa", 3: "III · Extensão", 4: "IV · Cultura, sociedade e gestão" };
  const vazio = () => ({ ingresso: "2027-1", ccog: {}, cccg: [], acg: [], acee: 0, enade: "pendente", reprov: false });
  let st = vazio();
  /* Valida dados vindos do armazenamento ou de arquivo importado. */
  const num = (v, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0; };
  const nota = (v) => (v === "" || v == null ? "" : num(v, 10));
  const txt90 = (v) => String(v == null ? "" : v).slice(0, 120);
  function sanitiza(bruto) {
    const b = bruto && typeof bruto === "object" ? bruto : {};
    const s = vazio();
    if (/^\d{4}-[12]$/.test(b.ingresso)) s.ingresso = b.ingresso;
    if (["pendente", "regular", "dispensado"].includes(b.enade)) s.enade = b.enade;
    s.reprov = b.reprov === true;
    s.acee = num(b.acee, 60);
    D.CCOG.forEach((c) => {
      const r = b.ccog && b.ccog[c.n];
      if (r && typeof r === "object") s.ccog[c.n] = { ok: r.ok === true, nota: nota(r.nota) };
    });
    if (Array.isArray(b.cccg)) s.cccg = b.cccg.slice(0, 40).map((c) => ({ n: txt90(c && c.n), h: num(c && c.h, 240), nota: nota(c && c.nota) }));
    if (Array.isArray(b.acg)) s.acg = b.acg.slice(0, 300).filter((a) => a && [1, 2, 3, 4].includes(Number(a.g))).map((a) => ({ d: txt90(a.d), g: Number(a.g), h: num(a.h, 500) }));
    return s;
  }
  const carrega = () => { try { const r = localStorage.getItem(KEY); if (r) st = sanitiza(JSON.parse(r)); } catch { st = vazio(); } };
  const grava = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* armazenamento indisponível */ } };

  function calcula() {
    const H = D.HORAS;
    let ccog = 0, tcc = 0, acev = 0;
    const notas = [];
    D.CCOG.forEach((c) => {
      const r = st.ccog[c.n];
      if (!r || !r.ok) return;
      ccog += c.h;
      acev += c.ch[4];
      if (/Trabalho de Conclusão/.test(c.n)) tcc += c.h;
      if (r.nota !== "" && r.nota != null) notas.push(Number(r.nota));
    });
    const cccg = st.cccg.reduce((a, c) => a + Number(c.h || 0), 0);
    st.cccg.forEach((c) => { if (c.nota !== "" && c.nota != null) notas.push(Number(c.nota)); });
    const g = { 1: 0, 2: 0, 3: 0, 4: 0 };
    st.acg.forEach((a) => { g[a.g] += Number(a.h || 0); });
    const acgTot = g[1] + g[2] + g[3] + g[4];
    const acee = Math.min(Number(st.acee || 0), H.acee);
    const total = Math.min(ccog, H.ccog) + Math.min(cccg, H.cccg) + Math.min(acgTot, H.acg) + acee;
    const media = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
    const tcc2 = (st.ccog["Trabalho de Conclusão de Curso II"] || {}).nota;
    return { ccog, tcc, acev, cccg, g, acgTot, acee, total, media, tcc2: tcc2 === "" || tcc2 == null ? null : Number(tcc2), notas: notas.length };
  }

  function medidor(rot, v, meta, cor, extra) {
    const pct = Math.min(100, (v / meta) * 100);
    const ok = v >= meta;
    return `<div class="pmeter"><div class="pmeter__row"><span>${rot}</span><b>${fmt(Math.min(v, meta))} / ${fmt(meta)} h</b></div>
      <div class="pmeter__bar"><span class="pmeter__fill" style="--c:${cor};width:${pct}%"></span></div>
      ${ok ? `<span class="pmeter__ok">✓ concluído</span>` : `<span class="pmeter__warn">faltam ${fmt(meta - v)} h${extra || ""}</span>`}</div>`;
  }
  function selo(ok, txt) { return `<li class="${ok ? "is-ok" : "is-no"}"><span aria-hidden="true">${ok ? "✓" : "○"}</span>${txt}</li>`; }

  function renderResumo() {
    const H = D.HORAS;
    const r = calcula();
    $("#itTotal").innerHTML = `${fmt(r.total)} <small>/ ${fmt(H.total)} h</small>`;
    $("#itPct").style.setProperty("--p", Math.min(100, (r.total / H.total) * 100).toFixed(1));
    $("#itPctTxt").textContent = Math.floor((r.total / H.total) * 100) + "%";
    let m = medidor("Obrigatórias (CCOG)", r.ccog, H.ccog, "var(--ia)");
    m += medidor("Eletivas (CCCG)", r.cccg, H.cccg, "var(--cg)");
    m += medidor("Atividades complementares (ACG)", r.acgTot, H.acg, "var(--fm)");
    m += `<ul class="itgroups">${[1, 2, 4].map((k) => `<li class="${r.g[k] >= H.acgGrupo ? "is-ok" : ""}">Grupo ${GRUPOS[k]}: <b>${fmt(r.g[k])} / 36 h</b></li>`).join("")}</ul>`;
    m += medidor("Extensão específica (ACEE)", r.acee, H.acee, "var(--cyan)");
    m += medidor("Extensão total (ACEV + ACEE)", r.acev + r.acee, H.extensao, "var(--cp)");
    $("#itMeters").innerHTML = m;
    const [ano, metade] = st.ingresso.split("-").map(Number);
    const lim = semestreN(ano, metade, 16);
    const tccFeito = (st.ccog["Trabalho de Conclusão de Curso I"] || {}).ok;
    let chk = selo(r.total >= H.tccMatricula || tccFeito, `TCC I liberado: 1.600 h integralizadas (você tem ${fmt(r.total)} h)`);
    chk += selo(st.enade !== "pendente", `Enade: ${esc(st.enade)}`);
    chk += selo(r.total >= H.total && st.enade !== "pendente", "Todos os requisitos para a colação de grau");
    $("#itChecks").innerHTML = chk + `<li class="is-info"><span aria-hidden="true">⏳</span>Prazo máximo (16º semestre): ${lim.ano}/${lim.metade}</li>`;
    const acg3 = r.g[1] + r.g[2] + r.g[3];
    $("#itLaurea").innerHTML = [
      selo(r.media != null && r.media >= 8.5, `Média ≥ 8,5 ${r.media != null ? `(atual: ${r.media.toFixed(2).replace(".", ",")}, ${r.notas} ${r.notas === 1 ? "nota" : "notas"})` : "(informe as notas)"}`),
      selo(r.tcc2 != null && r.tcc2 >= 9, "Nota do TCC II ≥ 9,0"),
      selo(!st.reprov, "Nenhuma reprovação"),
      selo(acg3 >= 500, `≥ 500 h de ACG em ensino, pesquisa e extensão (${fmt(acg3)} h)`)
    ].join("");
  }

  function renderObrig() {
    const root = $("#itObrig");
    let html = "";
    for (let s = 1; s <= 8; s += 1) {
      const cs = D.CCOG.filter((c) => c.s === s);
      const feitos = cs.filter((c) => (st.ccog[c.n] || {}).ok).length;
      html += `<div class="psem"><div class="psem__head"><h3>${s}º semestre</h3><span class="psem__load">${feitos}/${cs.length} concluídos</span>
        <button type="button" class="psem__all" data-sem="${s}">${feitos === cs.length ? "desmarcar" : "marcar todos"}</button></div>`;
      html += cs.map((c) => {
        const r = st.ccog[c.n] || {};
        const id = "cc" + D.CCOG.indexOf(c);
        return `<div class="pitem${r.ok ? " is-done" : ""}" style="--c:${D.EIXOS[c.e].cor}"><input type="checkbox" id="${id}" data-n="${esc(c.n)}"${r.ok ? " checked" : ""} />
          <label class="pitem__name" for="${id}">${esc(c.n)}</label><span class="pitem__right"><span class="pitem__h">${c.h} h</span>
          <input class="itnota" type="number" min="0" max="10" step="0.1" inputmode="decimal" placeholder="nota" aria-label="Nota em ${esc(c.n)}" data-nota="${esc(c.n)}" value="${r.nota != null ? esc(r.nota) : ""}"${r.ok ? "" : " disabled"} /></span></div>`;
      }).join("");
      html += "</div>";
    }
    root.innerHTML = html;
  }

  function renderEletivasIt() {
    const usados = st.cccg.map((c) => c.n);
    $("#itCccgSel").innerHTML = `<option value="">Escolha uma eletiva do PPC</option>` +
      D.CCCG.filter((c) => !usados.includes(c.n)).map((c) => `<option value="${esc(c.n)}">${esc(c.n)} (${c.h} h)</option>`).join("") +
      `<option value="__outro">Componente de outro curso (aproveitamento)</option>`;
    $("#itCccgList").innerHTML = st.cccg.length
      ? st.cccg.map((c, i) => `<li><span class="acglist__g">${fmt(c.h)} h</span><span>${esc(c.n)}</span>
        <input class="itnota" type="number" min="0" max="10" step="0.1" placeholder="nota" aria-label="Nota em ${esc(c.n)}" data-cnota="${i}" value="${c.nota != null ? esc(c.nota) : ""}" />
        <button type="button" class="pitem__rm" data-rmc="${i}" aria-label="Remover ${esc(c.n)}">✕</button></li>`).join("")
      : `<li class="acglist__empty">Nenhuma eletiva concluída ainda.</li>`;
  }

  function renderAcg() {
    $("#itAcgList").innerHTML = st.acg.length
      ? st.acg.map((a, i) => `<li><span class="acglist__g">${esc(GRUPOS[a.g].split(" · ")[0])}</span><span>${esc(a.d)}</span><b>${fmt(a.h)} h</b>
        <button type="button" class="pitem__rm" data-rma="${i}" aria-label="Remover ${esc(a.d)}">✕</button></li>`).join("")
      : `<li class="acglist__empty">Nenhuma atividade registrada ainda.</li>`;
  }

  function renderTudo() { renderObrig(); renderEletivasIt(); renderAcg(); renderResumo(); }

  function initIntegralizacao() {
    if (!$("#integra")) return;
    carrega();
    opcoesSemestre($("#itIngresso"), st.ingresso);
    $("#itAcee").value = st.acee || 0;
    $("#itEnade").value = st.enade;
    $("#itReprov").checked = Boolean(st.reprov);
    renderTudo();
    ligaObrig();
    ligaEletivas();
    ligaAcg();
    ligaAcoes();
  }

  const mudou = () => { grava(); renderResumo(); };

  function ligaObrig() {
    $("#itObrig").addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.n) { st.ccog[t.dataset.n] = Object.assign(st.ccog[t.dataset.n] || {}, { ok: t.checked }); grava(); renderObrig(); renderResumo(); }
      if (t.dataset.nota) { st.ccog[t.dataset.nota] = Object.assign(st.ccog[t.dataset.nota] || {}, { nota: t.value }); mudou(); }
    });
    $("#itObrig").addEventListener("click", (e) => {
      const b = e.target.closest(".psem__all");
      if (!b) return;
      const cs = D.CCOG.filter((c) => c.s === Number(b.dataset.sem));
      const todos = cs.every((c) => (st.ccog[c.n] || {}).ok);
      cs.forEach((c) => { st.ccog[c.n] = Object.assign(st.ccog[c.n] || {}, { ok: !todos }); });
      grava(); renderObrig(); renderResumo();
    });
  }

  function ligaEletivas() {
    const sel = $("#itCccgSel");
    sel.addEventListener("change", () => { $("#itOutro").hidden = sel.value !== "__outro"; });
    $("#itCccgForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (sel.value === "__outro") {
        const n = $("#itOutroNome").value.trim();
        const h = Number($("#itOutroH").value);
        if (!n || !h) return;
        st.cccg.push({ n: n + " (aproveitamento)", h });
        $("#itOutroNome").value = ""; $("#itOutroH").value = "";
      } else if (sel.value) {
        const c = D.CCCG.find((x) => x.n === sel.value);
        st.cccg.push({ n: c.n, h: c.h });
      } else return;
      $("#itOutro").hidden = true;
      grava(); renderEletivasIt(); renderResumo();
    });
    $("#itCccgList").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rmc]");
      if (b) { st.cccg.splice(Number(b.dataset.rmc), 1); grava(); renderEletivasIt(); renderResumo(); }
    });
    $("#itCccgList").addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.cnota != null) { st.cccg[Number(t.dataset.cnota)].nota = t.value; mudou(); }
    });
  }

  function ligaAcg() {
    $("#itAcgForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const d = $("#itAcgDesc").value.trim();
      const h = Number($("#itAcgH").value);
      if (!d || !h) return;
      st.acg.push({ d, g: Number($("#itAcgG").value), h });
      e.target.reset();
      grava(); renderAcg(); renderResumo();
    });
    $("#itAcgList").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rma]");
      if (b) { st.acg.splice(Number(b.dataset.rma), 1); grava(); renderAcg(); renderResumo(); }
    });
  }

  function ligaAcoes() {
    $("#itAcee").addEventListener("input", (e) => { st.acee = Math.max(0, Number(e.target.value) || 0); mudou(); });
    $("#itEnade").addEventListener("change", (e) => { st.enade = e.target.value; mudou(); });
    $("#itReprov").addEventListener("change", (e) => { st.reprov = e.target.checked; mudou(); });
    $("#itIngresso").addEventListener("change", (e) => { st.ingresso = e.target.value; mudou(); });
    $("#itPrint").addEventListener("click", () => window.print());
    $("#itExport").addEventListener("click", () => baixa(JSON.stringify(st, null, 1), "bia-integralizacao.json", "application/json"));
    $("#itImport").addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then((txt) => {
        try { st = sanitiza(JSON.parse(txt)); grava(); location.reload(); }
        catch { alert("Arquivo inválido. Use um arquivo exportado por este painel."); }
      });
    });
    $("#itReset").addEventListener("click", () => {
      if (!confirm("Apagar todo o progresso salvo neste navegador?")) return;
      st = vazio(); grava(); location.reload();
    });
  }

  /* ---------------- início ---------------- */
  function marcaSubnav() {
    const aqui = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".psub a").forEach((a) => {
      if (a.getAttribute("href") === aqui) a.setAttribute("aria-current", "page");
    });
  }

  marcaSubnav();
  initDialog();
  initMapa();
  initHoras();
  initDoc();
  initBusca();
  initTrilha();
  initAgendaAluno();
  initPapeis();
  initIntegralizacao();
})();
