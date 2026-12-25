/* Mundo: reúne cenário e banda, cuida da luz e leva a câmera de uma cena à outra. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});
  const { limitar, fase, saida, suave, lerp, elastico } = Natal.tempo;
  const { BATIDA, DURACAO, versoEm, boca } = Natal.letra;
  const { MARCO, ARVORE, MESA } = Natal.coreografia;

  const FOV = 26;
  const TROCA = 3 * BATIDA;
  const ALTURA_DO_TOPO = 56;
  const rad = (g) => (g * Math.PI) / 180;

  /* ================= tomadas da câmera =================
     t: quando começa; alvo: para onde olha; az e el: ângulo em graus; tam: quantos
     metros cabem no quadro. Um par [de, até] faz a câmera deslizar durante a
     tomada. centro: 1 usa a tela toda, sem reservar lugar para a letra; texto,
     de 0 a 1, reserva mais altura no celular para a capa e o recado final. */
  const TOMADAS = [
    { t: -1e4, alvo: [0, 2.55, 0], az: [-24, -24], el: 12, tam: [7.0, 7.0], texto: 0.75 },
    { t: 0, alvo: [0, 2.9, 0], az: [-14, 6], el: 12, tam: [8.5, 13.5], centro: 1 },
    { t: 4.45, alvo: [0.05, 1.95, -0.2], az: [32, 20], el: 7, tam: [5.0, 4.5] },
    { t: 8.25, alvo: [0.05, 2.45, -0.2], az: [4, 16], el: 4, tam: [5.4, 6.0] },
    { t: 10.95, alvo: [4.35, 1.95, -0.9], az: [-30, -24], el: 9, tam: [5.6, 5.4] },
    { t: 12.95, alvo: [0.3, 3.0, -0.6], az: [30, 18], el: 11, tam: [14.5, 14] },
    { t: 15.1, alvo: [4.55, 1.45, 4.2], az: [26, 10], el: 19, tam: [4.9, 4.5] },
    { t: 18.4, alvo: [0, 4.0, -0.4], az: [-16, 4], el: 5, tam: [14.8, 13.6] },
    { t: 21.9, alvo: [-1.9, 1.5, 4.0], az: [-38, -18], el: 17, tam: [8.6, 8.0] },
    { t: 25.3, alvo: [0, 4.35, 0], az: [10, -4], el: 5, tam: [23.4, 22.6] },
    { t: 28.85, alvo: [-0.2, 2.3, 0.2], az: [14, -8], el: 6, tam: [9.6, 8.8] },
    { t: 32.0, alvo: [-2.2, 4.1, -2.0], az: [-10, 10], el: -2, tam: [7.8, 8.6] },
    { t: 35.0, alvo: [-1.5, 6.1, -2.4], alvo2: [-2.3, 3.75, -2.4], az: [18, 8], el: 1, tam: [12.2, 5.2] },
    { t: 38.95, alvo: [2.3, 1.95, -1.4], az: [6, 18], el: 10, tam: [6.4, 6.0] },
    { t: 42.5, alvo: [4.5, 1.5, 3.9], az: [-20, -6], el: 19, tam: [6.0, 5.4] },
    { t: 45.7, alvo: [-4.3, 1.7, 0.5], az: [36, 22], el: 12, tam: [5.6, 6.2] },
    { t: 49.1, alvo: [-2.1, 1.3, 4.7], az: [-14, 14], el: 9, tam: [4.9, 4.3] },
    { t: 52.8, alvo: [0, 3.7, 0], az: [24, 6], el: 8, tam: [15.2, 14.2] },
    { t: 56.3, alvo: [-1.4, 2.0, 3.2], az: [-30, -12], el: 18, tam: [10.6, 9.8] },
    { t: 59.6, alvo: [0, 4.35, 0], az: [-12, 4], el: 5, tam: [23.4, 22.6] },
    { t: 63.05, alvo: [-3.4, 2.4, -1.2], alvo2: [3.2, 2.4, -1.2], az: [14, -14], el: 4, tam: [7.2, 7.2] },
    { t: 67.6, alvo: [0, 3.9, 0.2], az: [-8, 6], el: 7, tam: [15.6, 14.6] },
    { t: 72.4, alvo: [0, 5.65, 0], az: [0, 8], el: 6, tam: [23.8, 23.4], texto: 1 },
  ];

  function pose(i, t) {
    const c = TOMADAS[i];
    const ate = i + 1 < TOMADAS.length ? TOMADAS[i + 1].t : c.t + 7;
    const k = limitar((t - c.t) / (ate - c.t));
    const alvo = c.alvo2 ? c.alvo.map((v, e) => lerp(v, c.alvo2[e], suave(k))) : c.alvo;
    return { alvo, az: lerp(c.az[0], c.az[1], k), el: c.el, tam: lerp(c.tam[0], c.tam[1], k), centro: c.centro || 0, texto: c.texto || 0 };
  }

  /* Entre uma tomada e outra, a câmera voa num arco: abre um pouco e volta a fechar. */
  function tomada(t) {
    const i = TOMADAS.findLastIndex((c) => t >= c.t);
    const b = pose(i, t);
    const k = i ? suave(fase(t, TOMADAS[i].t, TROCA)) : 1;
    if (k >= 1) return b;
    const a = pose(i - 1, t);
    const m = (x, y) => lerp(x, y, k);
    return {
      alvo: a.alvo.map((v, e) => m(v, b.alvo[e])), az: m(a.az, b.az), el: m(a.el, b.el), centro: m(a.centro, b.centro), texto: m(a.texto, b.texto),
      tam: m(a.tam, b.tam) + Math.sin(k * Math.PI) * 0.1 * Math.min(a.tam, b.tam),
    };
  }

  function criarCamera(T) {
    const camera = new T.PerspectiveCamera(FOV, 1, 0.5, 260);
    const quadro = { w: 1, h: 1 };

    /* Lado do quadrado em que a cena precisa caber, e quanto ele foge do centro da
       tela. natal.css usa as mesmas contas em .palco__espera e em --reserva. */
    function moldura({ centro, texto }) {
      const { w, h } = quadro;
      const inteira = Math.min(w * 0.96, h * 0.94);
      if (w / h > 1.02) return { lado: lerp(Math.min(w * 0.56, h), inteira, centro), dx: -w * 0.22 * (1 - centro), dy: 0 };
      const reserva = lerp(200 + w * 0.16, 300 + w * 0.11, texto);
      const livre = Math.max(h - reserva - ALTURA_DO_TOPO, h * 0.3);
      return { lado: lerp(Math.min(w, livre), inteira, centro), dx: 0, dy: lerp((reserva - ALTURA_DO_TOPO) / 2, h * 0.05, centro) };
    }

    function enquadrar(t, relogio, arrasto) {
      const c = tomada(t);
      const { w, h } = quadro;
      const { lado, dx, dy } = moldura(c);
      const vaivem = t < 0 ? Math.sin(relogio * 0.5) * 7 : t > DURACAO ? Math.sin((t - DURACAO) * 0.16) * 15 : 0;
      const az = rad(c.az + vaivem) + arrasto.x;
      const el = limitar(rad(c.el) + arrasto.y, -0.08, 0.95);
      const d = (c.tam * h) / lado / 2 / Math.tan(rad(FOV / 2));
      camera.position.set(c.alvo[0] + Math.sin(az) * Math.cos(el) * d, Math.max(c.alvo[1] + Math.sin(el) * d, 0.35), c.alvo[2] + Math.cos(az) * Math.cos(el) * d);
      camera.lookAt(...c.alvo);
      camera.setViewOffset(w, h, dx, dy, w, h);
    }

    function redimensionar(w, h) {
      quadro.w = w;
      quadro.h = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    return { camera, enquadrar, redimensionar, centro: (t) => tomada(t).centro };
  }

  /* ================= luz ================= */

  function criarLuz(T, { TEX, grupo }, renderer, leve) {
    const sol = new T.DirectionalLight(0xfff2e0, 2.3);
    sol.position.set(-7, 15, 11);
    sol.castShadow = true;
    sol.shadow.mapSize.setScalar(leve ? 1024 : 2048);
    Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 2, far: 44 });
    sol.shadow.bias = -0.0005;
    sol.shadow.normalBias = 0.03;
    sol.shadow.radius = 4;
    const ceu = new T.HemisphereLight(0xffffff, 0xe8e2d8, 0.35);
    const lampada = new T.PointLight(0xffb060, 0, 20, 1.6);
    lampada.position.set(0, 5.0, 1.5);

    const dia = new T.Color(0xfff2e0);
    const luar = new T.Color(0x9db8ff);

    /* Sombra macia embaixo de tudo, para a maquete pousar no branco da página. */
    const mancha = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({
      map: TEX.brilho, color: 0x2a2420, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false,
    }));
    mancha.rotation.x = -Math.PI / 2;
    mancha.renderOrder = -3;

    function atualizar({ noite, globo, disco }) {
      sol.intensity = lerp(2.3, 0.9, noite);
      sol.color.lerpColors(dia, luar, noite);
      ceu.intensity = lerp(0.35, 0.15, noite);
      lampada.intensity = noite * 85;
      renderer.toneMappingExposure = lerp(0.8, 0.56, noite);
      mancha.position.y = lerp(lerp(-0.01, -0.53, limitar(disco)), -3.13, globo);
      mancha.scale.setScalar(lerp(lerp(3.1, 13.2, limitar(disco)), 15.5, globo));
    }

    return { grupo: grupo(sol, sol.target, ceu, lampada, mancha), mancha, atualizar };
  }

  /* ================= montagem ================= */

  /* A CapivAI ergue a tampa, espia dos dois lados e se esconde de novo. */
  function espiar(relogio) {
    const u = relogio % 7;
    return suave(fase(u, 0.9, 0.7)) * (1 - suave(fase(u, 4.6, 0.45)));
  }

  function criarRenderer(T, canvas) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setClearColor(0xffffff, 1);
    renderer.toneMapping = T.LinearToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    /* A conferência de erros dos shaders segura a página e só serve durante o desenvolvimento. */
    renderer.debug.checkShaderErrors = false;
    return renderer;
  }

  /* Monta as peças do cenário, uma por vez, para a página continuar respondendo. */
  async function montarCenario(O, raiz) {
    const C = Natal.cenario;
    const A = Natal.coreografia;
    const p = {};
    const passos = [
      async () => (p.banda = await A.criarBanda(O)),
      () => (p.casal = A.criarCasal(O)),
      () => (p.campo = C.campo(O)),
      () => (p.galpao = C.galpao(O)),
      async () => (p.letreiro = await C.letreiro(O)),
      () => (p.arvore = C.arvore(O)),
      () => (p.mesa = C.mesa(O)),
      () => (p.povo = A.criarPovo(O)),
      () => (p.ceu = C.ceu(O)),
      () => (p.estrela = A.criarEstrela(O, p.banda.gorro)),
      () => (p.coracoes = A.criarCoracoes(O)),
      () => (p.confetes = A.criarConfetes(O)),
      () => (p.fogos = A.criarFogos(O)),
    ];
    for (const passo of passos) {
      await O.respiro();
      raiz.add((await passo()).grupo);
    }
    p.letreiro.grupo.position.set(0, 7.12, 1.45);
    p.arvore.grupo.position.set(...ARVORE.pos);
    p.arvore.grupo.scale.setScalar(ARVORE.escala);
    p.mesa.grupo.position.set(MESA[0], 0, MESA[1]);
    return p;
  }

  function atualizarCenario(p, cena) {
    const { t, som } = cena;
    p.campo.grupo.visible = cena.disco > 0;
    p.campo.grupo.scale.setScalar(Math.max(cena.disco, 0.001));
    p.galpao.grupo.visible = t > MARCO.galpao - 1.3;
    if (p.galpao.grupo.visible) p.galpao.erguer(t, MARCO.galpao);
    p.galpao.cordoes.forEach(({ mat, halos }, i) => {
      const k = (Math.floor(som.compasso) + i) % 2 ? 1 : 0.55;
      mat.emissiveIntensity = 0.5 + k * (0.4 + cena.noite * 1.4);
      halos.opacity = 0.2 + k * 0.25 + cena.noite * 0.45;
    });
    const [entra, sai, volta] = MARCO.letreiro;
    p.letreiro.grupo.visible = t < sai || t > volta;
    p.letreiro.atualizar(t, t < volta ? entra : volta, som);
    p.arvore.atualizar(t, MARCO.arvore, som);
    p.mesa.atualizar(t, MARCO.mesa);
    p.ceu.atualizar(cena.relogio, cena.noite, cena.globo);
    [p.banda, p.casal, p.povo, p.estrela, p.coracoes, p.confetes, p.fogos].forEach((x) => x.atualizar(cena));
  }

  /* Estado da cena no instante t da música (negativo: antes de abrir o presente). */
  function lerCena(t, relogio, dt) {
    const compasso = Math.max(t, 0) / BATIDA;
    const verso = t < 0 ? null : versoEm(t);
    const noite = Natal.coreografia.noite(t);
    return {
      t, relogio, dt, noite,
      quem: verso ? verso.quem : null,
      boca: boca(t),
      globo: suave(fase(t, MARCO.globo, 2)),
      disco: elastico(fase(t, 0.35, 1.3)),
      espiada: espiar(relogio) * (1 - saida(fase(t, 0, 0.3))),
      som: {
        compasso, noite,
        pulso: t < 0 ? 0 : Math.exp(-(compasso % 1) * 4.5),
        festa: t < 0 ? 0 : lerp(1, 0.55, fase(t, DURACAO - 2, 3)),
      },
    };
  }

  function mexerPresente(presente, { t, relogio, espiada }) {
    const voo = t < 0 ? 0 : saida(fase(t, 0, 1.15));
    const k = 1 - suave(fase(t, 2.95, 0.5));
    presente.grupo.visible = k > 0;
    presente.grupo.scale.setScalar(Math.max(k, 0.001));
    const treme = t < 0 ? Math.max(Math.sin(relogio * 9) * fase(relogio % 7, 0.2, 0.3) * (1 - fase(relogio % 7, 0.7, 0.3)), 0) : 0;
    presente.mexer({ aberto: t < 0 ? 0 : elastico(fase(t, 0.38, 0.75)), voo, fresta: espiada * 1.28 + treme * 0.12, balanco: Math.sin(relogio * 26) * treme });
  }

  /* Compila os materiais de uma peça por vez e espera a placa de vídeo terminar. */
  async function compilar(renderer, pecas, camera, cena3d, respiro) {
    const prontas = [];
    for (const peca of pecas) {
      await respiro();
      prontas.push(renderer.compileAsync(peca, camera, cena3d));
    }
    await Promise.all(prontas);
  }

  /* Desenha cada peça uma vez, com a tela ainda escondida. Assim formas, texturas e sombras
     já estão na placa de vídeo quando a peça estreia, e o show não engasga. */
  async function ensaiar(renderer, pecas, camera, cena3d, respiro) {
    const antes = [];
    cena3d.traverse((o) => antes.push([o, o.visible, o.frustumCulled]));
    for (const peca of pecas) {
      await respiro();
      pecas.forEach((x) => (x.visible = false));
      peca.traverse((o) => Object.assign(o, { visible: true, frustumCulled: false }));
      renderer.render(cena3d, camera);
    }
    antes.forEach(([o, visible, frustumCulled]) => Object.assign(o, { visible, frustumCulled }));
  }

  /* Monta a maquete em passos curtos e devolve os comandos quando a banda está pronta. */
  Natal.criarMundo = async (T, canvas, { leve = false } = {}) => {
    const O = Natal.criarOficina(T, { detalhe: leve ? 1.25 : 1 });
    await O.respiro();
    const renderer = criarRenderer(T, canvas);
    const camera = criarCamera(T);
    const cena3d = new T.Scene();
    cena3d.background = new T.Color(0xffffff);
    await O.respiro();
    cena3d.environment = await O.estudio(renderer);
    await O.respiro();
    const luz = criarLuz(T, O, renderer, leve);
    const presente = Natal.cenario.presente(O);
    const raiz = O.grupo();
    const pecas = await montarCenario(O, raiz);
    await O.concluir();
    cena3d.add(luz.grupo, presente.grupo, raiz);
    atualizarCenario(pecas, { ...lerCena(-1, 0, 0), camera: [0, 3, 20] });
    const [banda, ...outras] = raiz.children;
    const elenco = [presente.grupo, luz.mancha, ...banda.children, ...outras];
    await compilar(renderer, elenco, camera.camera, cena3d, O.respiro);
    await ensaiar(renderer, elenco, camera.camera, cena3d, O.respiro);

    function desenhar({ t, relogio, dt = 0, arrasto = { x: 0, y: 0 } }) {
      const cena = lerCena(t, relogio, dt);
      camera.enquadrar(t, relogio, arrasto);
      cena.camera = camera.camera.position.toArray();
      mexerPresente(presente, cena);
      luz.atualizar(cena);
      atualizarCenario(pecas, cena);
      pecas.ceu.pontos.uniforms.escala.value = canvas.height;
      renderer.render(cena3d, camera.camera);
    }

    function redimensionar(w, h, densidade) {
      renderer.setPixelRatio(densidade);
      renderer.setSize(w, h, false);
      camera.redimensionar(w, h);
    }

    return { desenhar, redimensionar, centro: camera.centro, info: renderer.info };
  };

  Natal.TOMADAS = TOMADAS.map((c) => c.t);
})();
