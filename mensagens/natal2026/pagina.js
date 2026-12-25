/* Página: abre o presente, mantém a cena, a letra e a música no mesmo compasso
   e cuida do clipe e do cartão. */
(() => {
  "use strict";

  const Natal = window.Natal;
  const { DURACAO, CAPITULOS, versos, versoEm } = Natal.letra;
  const $ = (id) => document.getElementById(id);
  const palco = $("show");
  const canvas = $("mundo");
  const musica = $("musica");
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  const RECADO = CAPITULOS[CAPITULOS.length - 1].t;

  /* ================= relógio =================
     t é o tempo da apresentação: -1 com o presente fechado, depois os segundos da
     música. O áudio manda; quando ele falta, o relógio anda sozinho. */
  const relogio = { t: -1, andando: false, espera: 0, soRelogio: false };

  function passar(dt) {
    if (!relogio.andando) return;
    const comAudio = !relogio.soRelogio && relogio.t < DURACAO - 0.1;
    if (comAudio && (musica.paused || musica.readyState < 3)) {
      relogio.espera += dt;
      if (relogio.espera > 4) relogio.soRelogio = true;
      return;
    }
    relogio.espera = 0;
    relogio.t += dt;
    if (!comAudio) return;
    const atraso = musica.currentTime - relogio.t;
    relogio.t += Math.abs(atraso) > 0.25 ? atraso : atraso * 0.12;
  }

  function tocarMusica() {
    if (relogio.t >= DURACAO - 0.1) return;
    musica.currentTime = Math.max(relogio.t, 0);
    musica.play().catch(() => {
      relogio.soRelogio = true;
    });
  }

  function andar(sim) {
    relogio.andando = sim;
    palco.classList.toggle("palco--tocando", sim);
    $("tocar").setAttribute("aria-label", sim ? "Pausar" : "Continuar");
    if (sim) {
      clipe.player?.pauseVideo();
      tocarMusica();
    } else {
      musica.pause();
    }
  }

  function irPara(t) {
    relogio.t = t;
    relogio.espera = 0;
    musica.currentTime = Math.min(t, DURACAO - 0.05);
    if (relogio.andando && musica.paused) tocarMusica();
    mostrar();
  }

  /* ================= letra e controles na tela ================= */

  let versoAtual = null;

  function escreverVerso(verso) {
    versoAtual = verso;
    $("credito").textContent = verso ? verso.credito : "";
    $("verso").replaceChildren(...(verso ? verso.palavras.flatMap(({ texto }, i) => {
      const fora = document.createElement("span");
      const dentro = document.createElement("span");
      fora.className = "palavra";
      fora.style.setProperty("--ordem", i);
      dentro.textContent = texto;
      fora.append(dentro);
      return i ? [" ", fora] : [fora];
    }) : []));
  }

  function acenderPalavras(t) {
    if (!versoAtual) return;
    [...$("verso").children].forEach((el, i) => el.classList.toggle("palavra--cantada", t >= versoAtual.palavras[i].inicio - 0.04));
  }

  const inicioDe = (i) => (i < CAPITULOS.length ? CAPITULOS[i].t : DURACAO);
  const capituloEm = (t) => Math.max(CAPITULOS.findLastIndex((c) => t >= c.t - 0.01), 0);

  function criarCapitulos() {
    $("capitulos").append(...CAPITULOS.map(({ nome }, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "capitulo";
      b.setAttribute("aria-label", `Cena ${i + 1} de ${CAPITULOS.length}: ${nome}`);
      b.title = nome;
      b.addEventListener("click", () => irPara(CAPITULOS[i].t));
      return b;
    }));
  }

  function mostrarCapitulos(t) {
    const atual = capituloEm(t);
    [...$("capitulos").children].forEach((b, i) => {
      const feito = (t - inicioDe(i)) / (inicioDe(i + 1) - inicioDe(i));
      b.style.setProperty("--feito", Math.min(Math.max(feito, 0), 1).toFixed(3));
      if (i === atual) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  }

  function mostrar() {
    const { t } = relogio;
    const estado = t < 0 ? "capa" : t >= RECADO ? "fim" : "show";
    if (palco.dataset.estado !== estado) palco.dataset.estado = estado;
    const verso = estado === "show" ? versoEm(t) : null;
    if (verso !== versoAtual) escreverVerso(verso);
    acenderPalavras(t);
    if (estado !== "capa") mostrarCapitulos(t);
  }

  /* ================= mundo 3D ================= */

  const cena = { mundo: null, tempo: 3, visivel: true, densidade: 1, lentos: 0, pose: null };
  const arrasto = { x: 0, y: 0, de: null };
  const nitidez = () => Math.min(window.devicePixelRatio || 1, 2);

  function medir() {
    if (!cena.mundo) return;
    const { clientWidth: w, clientHeight: h } = palco;
    cena.mundo.redimensionar(w, h, nitidez() * cena.densidade);
    cena.pose = null;
  }

  /* Em aparelhos mais lentos, baixa a resolução aos poucos até a cena fluir, mas nunca
     a menos de 0,75 ponto por pixel da página: dali para baixo, a imagem borra. */
  function aliviar(dt) {
    cena.lentos = dt > 0.026 ? cena.lentos + 1 : Math.max(cena.lentos - 1, 0);
    const menor = cena.densidade - 0.125;
    if (cena.lentos < 24 || menor < Math.max(0.5, 0.75 / nitidez())) return;
    cena.lentos = 0;
    cena.densidade = menor;
    medir();
  }

  /* Com movimento reduzido, cada verso vira um quadro parado. */
  function poseParada(t) {
    if (t < 0) return -1;
    const v = versoEm(t);
    if (v) return v.inicio + (v.fim - v.inicio) * 0.62;
    return t < versos[0].inicio ? 4.2 : DURACAO;
  }

  function desenhar(dt) {
    const parado = semMovimento.matches;
    const t = parado ? poseParada(relogio.t) : relogio.t;
    if (parado && cena.pose === t && !arrasto.de) return;
    cena.pose = t;
    if (!arrasto.de) {
      const volta = parado ? 0 : Math.exp(-dt * 1.6);
      arrasto.x *= volta;
      arrasto.y *= volta;
    }
    /* O véu branco da letra se antecipa um pouco ao voo da câmera. */
    palco.classList.toggle("palco--inteiro", cena.mundo.centro(t + 0.7) > 0.5 && t >= 0);
    cena.mundo.desenhar({ t, relogio: parado ? 3 : cena.tempo, dt: parado ? 0 : dt, arrasto });
  }

  let antes = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min((agora - antes) / 1000, 0.1);
    antes = agora;
    if (relogio.andando) {
      passar(dt);
      mostrar();
    }
    if (!cena.mundo || !cena.visivel) return;
    if (relogio.andando || relogio.t < 0) cena.tempo += dt;
    desenhar(dt);
    if (relogio.andando) aliviar(dt);
  }

  function ligarArrasto() {
    canvas.addEventListener("pointerdown", (e) => {
      arrasto.de = [e.clientX, e.clientY, arrasto.x, arrasto.y];
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!arrasto.de) return;
      const [x, y, ax, ay] = arrasto.de;
      arrasto.x = Math.min(Math.max(ax - (e.clientX - x) * 0.006, -1.1), 1.1);
      if (e.pointerType === "mouse") arrasto.y = Math.min(Math.max(ay + (e.clientY - y) * 0.004, -0.3), 0.7);
    });
    ["pointerup", "pointercancel"].forEach((nome) => canvas.addEventListener(nome, () => {
      arrasto.de = null;
    }));
  }

  /* Sem WebGL ou sem rede, a foto da banda faz as vezes da maquete. */
  function usarFoto() {
    const img = document.querySelector(".palco__espera");
    const foto = document.querySelector(".cartao__frente img");
    img.src = foto.src;
    img.alt = foto.alt;
    palco.classList.add("palco--foto");
  }

  /* Os arquivos da maquete, na ordem em que dependem uns dos outros. Eles só descem
     depois que a página já apareceu, para não atrasar a primeira imagem. */
  const PECAS = ["escultor", "oficina", "instrumentos", "banda", "cenario", "coreografia", "mundo"];

  const trazer = (nome) => new Promise((ok, falha) => {
    const script = document.createElement("script");
    script.async = false;
    script.src = `${nome}.js`;
    script.onload = ok;
    script.onerror = () => falha(new Error(`Não foi possível carregar ${script.src}`));
    document.head.append(script);
  });

  async function montarMundo() {
    const fontes = ['64px "Lobster"', '800 42px "Manrope"'].map((f) => document.fonts.load(f, "Natal BIA"));
    const [T] = await Promise.all([import("three"), Promise.allSettled(fontes), ...PECAS.map(trazer)]);
    const leve = window.matchMedia("(pointer: coarse)").matches || Math.min(window.screen.width, window.screen.height) < 700;
    cena.mundo = await Natal.criarMundo(T, canvas, { leve });
    medir();
    await new Promise((ok) => requestAnimationFrame(ok));
    desenhar(0);
    palco.classList.add("palco--pronto");
    new ResizeObserver(medir).observe(palco);
    ligarArrasto();
  }

  /* ================= abrir o presente ================= */

  let montado = null;

  function carregar() {
    montado ??= montarMundo().catch((erro) => {
      console.warn("A apresentação 3D não pôde ser montada:", erro);
      usarFoto();
    });
    return montado;
  }

  function ajustarSom(ligado) {
    musica.muted = !ligado;
    $("som").setAttribute("aria-pressed", String(ligado));
  }

  async function abrir(comSom, botao) {
    ajustarSom(comSom);
    /* Um toque curto já dentro do clique libera o áudio nos navegadores mais rígidos. */
    musica.play().then(() => {
      if (!relogio.andando) musica.pause();
    }).catch(() => {});
    const rotulo = botao.textContent;
    botao.setAttribute("aria-busy", "true");
    if (!cena.mundo) botao.textContent = "Afinando a banda…";
    await carregar();
    botao.removeAttribute("aria-busy");
    botao.textContent = rotulo;
    if (relogio.andando) return;
    comecarDoZero();
  }

  function comecarDoZero() {
    irPara(0);
    andar(true);
    $("tocar").focus({ preventScroll: true });
  }

  function mudarDeCena(passo) {
    const atual = capituloEm(relogio.t);
    /* Voltar no começo de uma cena leva à anterior; no meio, ao início dela. */
    const recomeca = passo < 0 && relogio.t - CAPITULOS[atual].t > 1.5;
    const i = Math.min(Math.max(recomeca ? atual : atual + passo, 0), CAPITULOS.length - 1);
    irPara(CAPITULOS[i].t);
  }

  function telaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else palco.requestFullscreen().catch(() => {});
  }

  const TECLAS = {
    " ": () => andar(!relogio.andando),
    ArrowRight: () => mudarDeCena(1),
    ArrowLeft: () => mudarDeCena(-1),
    m: () => ajustarSom(musica.muted),
    f: telaCheia,
  };

  function ligarControles() {
    $("abrir").hidden = false;
    $("abrir-som").addEventListener("click", (e) => abrir(true, e.currentTarget));
    $("abrir-mudo").addEventListener("click", (e) => abrir(false, e.currentTarget));
    $("tocar").addEventListener("click", () => andar(!relogio.andando));
    $("anterior").addEventListener("click", () => mudarDeCena(-1));
    $("proximo").addEventListener("click", () => mudarDeCena(1));
    $("som").addEventListener("click", () => ajustarSom(musica.muted));
    $("de-novo").addEventListener("click", comecarDoZero);
    $("tela-cheia").hidden = !document.fullscreenEnabled;
    $("tela-cheia").addEventListener("click", telaCheia);
    document.addEventListener("keydown", (e) => {
      const acao = TECLAS[e.key];
      if (!acao || e.ctrlKey || e.metaKey || e.altKey || relogio.t < 0 || !cena.visivel) return;
      /* No espaço, um botão ou link em foco fica com a própria ação. */
      if (e.target.closest(e.key === " " ? "button, a" : ".clipe, .postal")) return;
      e.preventDefault();
      acao();
    });
    /* Fora da tela, a apresentação para; ao voltar, continua de onde estava. */
    let retomar = false;
    new IntersectionObserver(([e]) => {
      cena.visivel = e.isIntersecting;
      if (!cena.visivel && relogio.andando) {
        retomar = relogio.t < DURACAO;
        andar(false);
      } else if (cena.visivel && retomar && !clipe.tocando) {
        retomar = false;
        andar(true);
      }
    }, { threshold: 0.12 }).observe(palco);
  }

  /* ================= clipe =================
     O clipe fica no YouTube. Nada é pedido ao YouTube antes do primeiro toque; se o
     player não abrir aqui (rede que bloqueia, arquivo local), o toque leva ao site dele. */
  const capa = $("capa-clipe");
  const clipe = {
    player: null,
    abrindo: null,
    inicio: 0,
    tocando: false,
    compasso: 0,
    semLegenda: false,
    semPlayer: window.location.protocol === "file:",
  };

  function chamarYoutube() {
    return new Promise((ok, erro) => {
      const script = document.createElement("script");
      window.onYouTubeIframeAPIReady = () => ok(window.YT);
      script.src = "https://www.youtube.com/iframe_api";
      script.addEventListener("error", erro);
      document.head.append(script);
    });
  }

  async function criarPlayer() {
    const YT = await chamarYoutube();
    const lugar = document.createElement("div");
    $("tela-clipe").append(lugar);
    return new Promise((ok) => {
      const player = new YT.Player(lugar, {
        host: "https://www.youtube-nocookie.com",
        videoId: new URL(capa.href).searchParams.get("v"),
        playerVars: { autoplay: 1, start: Math.floor(clipe.inicio), playsinline: 1, rel: 0, hl: "pt-BR" },
        events: {
          onReady: () => ok(player),
          onStateChange: aoMudarClipe,
          /* A letra já vem gravada no clipe, e a legenda automática do YouTube ficaria por
             cima dela. Só na abertura: quem quiser liga de novo no botão CC. */
          onApiChange: () => {
            if (clipe.semLegenda) return;
            clipe.semLegenda = true;
            player.setOption("captions", "track", {});
          },
          onError: () => {
            ok(null);
            desistirDoPlayer();
          },
        },
      });
    });
  }

  function desistirDoPlayer() {
    clipe.semPlayer = true;
    clipe.player = null;
    clipe.tocando = false;
    clearInterval(clipe.compasso);
    capa.hidden = false;
    capa.removeAttribute("aria-busy");
    $("tela-clipe").replaceChildren(capa);
    $("aviso-clipe").textContent = "O clipe não abriu aqui. Toque de novo para assistir no YouTube.";
  }

  async function assistir(inicio) {
    if (clipe.semPlayer) {
      window.open(`${capa.href}&t=${Math.floor(inicio)}s`, "_blank", "noopener");
      return;
    }
    clipe.inicio = inicio;
    if (relogio.andando) andar(false);
    capa.setAttribute("aria-busy", "true");
    clipe.abrindo = clipe.abrindo || Promise.race([
      criarPlayer().catch(() => null),
      new Promise((ok) => setTimeout(ok, 20000, null)),
    ]);
    /* Em tela cheia só a apresentação aparece: é preciso sair para ver o clipe. */
    if (document.fullscreenElement) await document.exitFullscreen();
    $("tela-clipe").scrollIntoView({ block: "center" });
    clipe.player = await clipe.abrindo;
    if (!clipe.player) {
      desistirDoPlayer();
      return;
    }
    capa.hidden = true;
    clipe.player.seekTo(clipe.inicio, true);
    clipe.player.playVideo();
  }

  /* A capa some quando o player abre: o foco do teclado passa para ele. */
  async function assistirDoComeco() {
    await assistir(0);
    clipe.player?.getIframe().focus({ preventScroll: true });
  }

  const linhas = [...document.querySelectorAll("#letra button")];

  function marcarVerso() {
    const v = versoEm(clipe.player?.getCurrentTime() ?? 0);
    linhas.forEach((l, i) => l.setAttribute("aria-current", String(Boolean(v) && versos[i] === v)));
  }

  function aoMudarClipe({ data }) {
    const { PLAYING, BUFFERING } = window.YT.PlayerState;
    clipe.tocando = data === PLAYING || data === BUFFERING;
    clearInterval(clipe.compasso);
    if (clipe.tocando) {
      if (relogio.andando) andar(false);
      clipe.compasso = setInterval(marcarVerso, 200);
    }
    marcarVerso();
  }

  function ligarClipe() {
    $("letra").addEventListener("click", (e) => {
      const linha = e.target.closest("button");
      if (linha) assistir(Number(linha.dataset.tempo));
    });
    $("ver-clipe").addEventListener("click", (e) => {
      e.preventDefault();
      assistirDoComeco();
    });
    capa.addEventListener("click", (e) => {
      if (clipe.semPlayer || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      assistirDoComeco();
    });
  }

  /* ================= cartão ================= */

  function ligarCartao() {
    const cartao = document.querySelector(".cartao");
    const virar = () => {
      const virado = cartao.classList.toggle("cartao--virado");
      $("virar").setAttribute("aria-pressed", String(virado));
    };
    $("virar").addEventListener("click", virar);
    cartao.addEventListener("click", virar);

    if (!navigator.share) return;
    $("compartilhar").hidden = false;
    $("compartilhar").addEventListener("click", () => {
      navigator.share({
        title: "Feliz Natal, meu Pampa!",
        text: "O Natal do Pampa tem banda! A turma do BIA, da UNIPAMPA, preparou um presente para você.",
        url: document.querySelector('link[rel="canonical"]').href,
      }).catch(() => {});
    });
  }

  /* ================= início ================= */

  /* "?quadro=27.9" abre a apresentação parada naquele instante. */
  async function congelar(t) {
    await carregar();
    relogio.t = t;
    mostrar();
    if (cena.mundo) desenhar(0);
  }

  criarCapitulos();
  ligarControles();
  ligarClipe();
  ligarCartao();
  requestAnimationFrame(quadro);

  const pedido = new URLSearchParams(window.location.search).get("quadro");
  const comecar = () => {
    musica.preload = "auto";
    if (pedido) congelar(Number(pedido) || 0);
    else carregar();
  };
  const quandoDer = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  /* A maquete espera a página terminar de carregar, mas não para sempre: um recurso
     externo emperrado (a contagem de visitas, por exemplo) não pode segurar o show. */
  new Promise((ok) => {
    if (document.readyState === "complete") ok();
    window.addEventListener("load", ok);
    setTimeout(ok, 3000);
  }).then(() => quandoDer(comecar));
})();
