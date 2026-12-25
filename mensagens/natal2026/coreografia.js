/* Coreografia: quem está onde, e fazendo o quê, em cada instante da música.
   Tudo é calculado a partir do tempo, então dá para avançar, voltar ou congelar
   a apresentação em qualquer ponto. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});
  const { limitar, fase, saida, suave, lerp, elastico, quique, sorteio } = Natal.tempo;
  const VOLTA = Math.PI * 2;

  const LUGAR = {
    capivara: { pos: [0, 0, -0.4], giro: 0, pouso: 1.29 },
    ema: { pos: [-2.3, 0, -2.4], giro: 0.12, pouso: 1.71 },
    veado: { pos: [2.2, 0, -2.4], giro: -0.12, pouso: 2.14 },
    gamba: { pos: [-4.4, 0, -0.6], giro: 0.35, pouso: 2.57 },
    tatu: { pos: [4.4, 0, -1.75], giro: -0.35, pouso: 3.0 },
  };
  const TERREIRO = [-2.1, 4.7];
  const MESA = [4.6, 4.2];
  const ARVORE = { pos: [7.7, 0, -0.9], escala: 0.85 };

  /* Momentos da história, no tempo da música. */
  const MARCO = {
    arvore: 2.3, estrelaNaArvore: 4.2, galpao: 13.04, mesa: 15.29, letreiro: [18.62, 31.6, 52.86],
    noites: [[25.3, 28.75], [59.6, 63.0], [72.4, 1e6]],
    globo: 72.7, casal: 49.0,
  };

  /* O assoalho do galpão levanta a banda alguns centímetros. */
  const alturaDoPiso = (t) => 0.14 * saida(fase(t, MARCO.galpao - 1.3, 0.8));
  const noite = (t) => Math.max(...MARCO.noites.map(([a, b]) => suave(fase(t, a, 0.9)) * (1 - suave(fase(t, b, 0.9)))));

  /* ================= banda ================= */

  /* As luzinhas da galhada do Veado piscam alternadas, na batida. */
  function acender(luzes, { som }) {
    luzes.forEach(({ mat, halo, i }) => {
      const k = (i + Math.floor(som.compasso)) % 2 ? 1 : 0.25;
      mat.emissiveIntensity = 0.35 + k * 0.9;
      halo.opacity = 0.2 + k * 0.5;
    });
  }

  function tocarBateria(bateria, { som }) {
    bateria.pele.scale.setScalar(1 + som.pulso * 0.035);
    bateria.bumbo.scale.set(1 + som.pulso * 0.02, 1, 1 + som.pulso * 0.02);
    bateria.pratos.forEach(({ disco, base }, i) => {
      const u = (som.compasso + i * 2) % 4;
      disco.rotation.x = base[0] + Math.sin(u * 15) * Math.exp(-u * 1.6) * 0.16;
    });
  }

  const VOO = 0.66;

  /* Um músico por vez, para a página continuar respondendo. */
  async function chamarMusicos(O, grupo) {
    const musicos = [];
    for (const [nome, lugar] of Object.entries(LUGAR)) {
      await O.respiro();
      const m = Natal.musicos[nome](O);
      const g = O.grupo(m.grupo);
      grupo.add(g);
      musicos.push({ nome, lugar, m, g, i: musicos.length, olhar: 0 });
    }
    return musicos;
  }

  async function criarBanda(O) {
    const grupo = O.grupo();
    const bateria = Natal.bateria(O);
    const musicos = await chamarMusicos(O, grupo);
    const tatu = musicos.find((x) => x.nome === "tatu");
    bateria.grupo.position.set(0, 0, 1.02);
    tatu.m.elevacao = 0.36;
    tatu.g.add(bateria.grupo, O.malha(O.GEO.bloco(1.9, 0.36, 1.2, 0.07), "vermelho", { pos: [0, 0.18, -0.08] }));

    /* Cada músico salta do presente e pousa no seu lugar, em cima da batida. */
    function entrar({ g, lugar, nome }, t, espiada) {
      const k = fase(t, lugar.pouso - VOO, VOO);
      const s = suave(k);
      const u = t - lugar.pouso;
      const mola = u > 0 ? Math.exp(-u * 6) * Math.cos(u * 21) * 0.24 : 0;
      const espia = nome === "capivara" ? espiada : 0;
      const naCaixa = lerp(-0.2, 1.22, espia);
      const tam = lerp(0.72, 1, s);
      g.visible = k > 0 || espia > 0.02;
      g.position.set(lugar.pos[0] * s, lerp(naCaixa, alturaDoPiso(t), k) + Math.sin(k * Math.PI) * 3.6, lugar.pos[2] * s);
      g.rotation.y = lugar.giro * k + (nome === "capivara" ? 0 : (1 - s) * VOLTA);
      g.scale.set(tam * (1 + mola * 0.5), tam * (1 - mola), tam * (1 + mola * 0.5));
    }

    /* Quem canta olha para a plateia; os outros olham para quem canta. */
    function direcaoDoOlhar(x, solista, camera) {
      const alvo = solista && solista !== x ? solista.lugar.pos : camera;
      const a = Math.atan2(alvo[0] - x.lugar.pos[0], alvo[2] - x.lugar.pos[2]) - x.lugar.giro;
      return limitar(Math.atan2(Math.sin(a), Math.cos(a)), -0.62, 0.62) * (solista && solista !== x ? 0.75 : 0.9);
    }

    function animar(x, cena, canta) {
      const { t, som, relogio, dt } = cena;
      const energia = canta ? 1.35 : 0.8;
      const b = som.compasso;
      const corpo = x.m.grupo;
      corpo.position.y = (x.m.elevacao || 0) + Math.abs(Math.sin(b * Math.PI)) * 0.07 * energia * som.festa;
      corpo.rotation.z = Math.sin(b * Math.PI + x.i) * 0.035 * energia * som.festa;
      const cabeca = x.m.cabeca.grupo;
      const alvo = t < 0 ? Math.sin(relogio * 1.5) * 0.55 : direcaoDoOlhar(x, cena.solista, cena.camera);
      x.olhar = dt > 0 && dt < 0.2 ? lerp(x.olhar, alvo, 1 - Math.exp(-dt * 6)) : alvo;
      cabeca.rotation.set(som.pulso * 0.07 * som.festa - (canta ? 0.07 : 0), x.olhar, Math.sin(b * Math.PI + x.i * 1.3) * 0.06 * energia * som.festa);
      x.m.cabeca.abrir(canta ? cena.boca : 0.04);
      const u = (relogio / (3.1 + x.i * 0.43) + x.i * 0.27) % 1;
      x.m.cabeca.piscar(u < 0.045 ? Math.sin((u / 0.045) * Math.PI) : 0);
      x.m.tocar(som);
    }

    const veado = musicos.find((x) => x.nome === "veado");
    function atualizar(cena) {
      cena.solista = musicos.find((x) => x.nome === cena.quem) || null;
      musicos.forEach((x) => {
        entrar(x, cena.t, cena.espiada);
        if (x.g.visible) animar(x, cena, cena.quem === "todos" || cena.quem === x.nome);
      });
      acender(veado.m.cabeca.luzes, cena);
      tocarBateria(bateria, cena);
    }

    return { grupo, atualizar, gorro: musicos.find((x) => x.nome === "ema").m.cabeca.topo };
  }

  /* ================= vovô e vovó ================= */

  function criarCasal(O) {
    /* De rosto colado: cada um um pouco para o lado, para os focinhos não se baterem. */
    const pares = [["vovo", -0.86, 0.34, Math.PI / 2], ["vovoh", 0.86, -0.34, -Math.PI / 2]].map(([nome, x, z, giro]) => {
      const m = Natal.musicos[nome](O);
      m.grupo.position.set(x, 0, z);
      m.grupo.rotation.y = giro;
      return m;
    });
    const grupo = O.grupo(...pares.map((m) => m.grupo));
    grupo.position.set(TERREIRO[0], 0, TERREIRO[1]);

    function atualizar({ t, som, relogio, boca, quem }) {
      const k = elastico(fase(t, MARCO.casal, 0.8));
      grupo.visible = k > 0;
      if (k <= 0) return;
      const passo = som.compasso / 2;
      grupo.scale.setScalar(0.66 * Math.max(k, 0.001));
      grupo.rotation.set(0, som.compasso * 0.42, Math.sin(passo * Math.PI) * 0.07);
      grupo.position.y = Math.abs(Math.sin(passo * Math.PI)) * 0.1;
      pares.forEach((m, i) => {
        m.tocar();
        m.cabeca.grupo.rotation.set(0.02, i ? 0.25 : -0.2, Math.sin(passo * Math.PI + i) * 0.1);
        m.cabeca.abrir(quem === "todos" ? boca : 0.18);
        m.cabeca.piscar(Math.sin(relogio * 0.8 + i) > 0.5 ? 1 : 0);
      });
    }

    return { grupo, atualizar };
  }

  /* ================= povo ================= */

  const noCirculo = ([cx, cz], a, raio, giro) => ({ x: cx + Math.sin(a) * raio, z: cz + Math.cos(a) * raio, giro });

  /* Duas rodas de dança, uma em cada sentido. */
  function danca(i, b) {
    const fora = i < 12;
    const n = fora ? 12 : 6;
    const sentido = fora ? 1 : -1;
    const a = ((i % 12) / n) * VOLTA + sentido * b * 0.1;
    return noCirculo(TERREIRO, a, (fora ? 2.2 : 1.12) + Math.sin((b * Math.PI) / 4) * 0.16, a + Math.PI - sentido * 1.0);
  }

  /* Meia-lua de palmas, com o vovô e a vovó no meio e a frente livre para a plateia. */
  function emVoltaDoCasal(i, b) {
    if (i >= 14) return EM_VOLTA_DA_MESA[i - 12];
    const a = 0.85 + (i / 13) * (VOLTA - 1.7) + Math.sin((b * Math.PI) / 8) * 0.12;
    return noCirculo(TERREIRO, a, 2.6 + Math.sin((b * Math.PI) / 2 + i * Math.PI) * 0.1, a + Math.PI);
  }

  const chegada = (i) => ({ ...noCirculo([0, 0], ((i % 9) - 4) * 0.27, 8.7, Math.PI), escala: 0 });

  /* "A alegria vem atrás": um trenzinho cruza a frente do palco até a mesa. */
  function trem(i, b, t) {
    if (i >= 12) return danca(i, b);
    const x = 1.9 + (t - 39.6) * 1.75 - i * 0.82;
    return { x, z: 2.45 + Math.sin(x * 0.9) * 0.28, giro: Math.PI / 2 - 0.55 };
  }

  const EM_VOLTA_DA_MESA = [
    [-1.2, -1.12], [-0.4, -1.2], [0.4, -1.2], [1.2, -1.12], [-2.0, -0.35], [-1.95, 0.5], [2.0, -0.35], [1.95, 0.5], [-1.75, -1.75], [0, -1.95],
  ].map(([x, z]) => ({ x: MESA[0] + x, z: MESA[1] + z, giro: Math.atan2(-x, -z) }));
  const aMesa = (i, b) => EM_VOLTA_DA_MESA[i] || danca(i, b);

  /* O boneco sozinho ganha companhia a cada nota do teclado. */
  const PLATEIA = [
    [-1.75, 1.75], [-2.25, 1.2], [-1.15, 2.25], [1.9, 1.6], [-2.55, 2.0], [1.3, 2.25], [-1.95, 2.6], [2.4, 1.05], [0.1, 2.6], [2.05, 2.4],
  ].map(([x, z]) => {
    const { pos, giro } = LUGAR.gamba;
    const [c, s] = [Math.cos(giro), Math.sin(giro)];
    return { x: pos[0] + x * c + z * s, z: pos[2] - x * s + z * c, giro: giro + Math.atan2(-x, -z) };
  });
  function companhia(i, b, t) {
    if (i === 0) return PLATEIA[0];
    if (i >= PLATEIA.length) return { ...danca(i, b), escala: 0 };
    return misturar(aMesa(i, b), PLATEIA[i], suave(fase(t, 47.0 + i * 0.17, 0.65)), 1.3);
  }

  function turma(i, b) {
    if (i < 6) return EM_VOLTA_DA_MESA[i + (i > 3 ? 2 : 0)];
    const j = i - 6;
    const fila = j < 7 ? 0 : 1;
    const x = fila ? -6.0 + (j - 7) * 1.95 : -6.6 + j * 1.35;
    return { x, z: fila ? 3.15 + Math.abs(x + 2) * 0.12 : 2.15, giro: Math.sin((b * Math.PI) / 4 + i) * 0.4 };
  }

  const FORMACOES = [
    { t: 21.6, onde: danca },
    { t: 38.8, onde: trem },
    { t: 42.35, onde: aMesa },
    { t: 45.1, onde: companhia },
    { t: 48.7, onde: emVoltaDoCasal },
    { t: 67.2, onde: turma },
  ];

  function misturar(p, q, k, salto = 0) {
    const [ep, eq] = [p.escala ?? 1, q.escala ?? 1];
    const giro = Math.atan2(Math.sin(q.giro - p.giro), Math.cos(q.giro - p.giro));
    return {
      x: lerp(p.x, q.x, k), z: lerp(p.z, q.z, k), giro: p.giro + giro * k, escala: lerp(ep, eq, k),
      y: lerp(p.y || 0, q.y || 0, k) + Math.sin(k * Math.PI) * salto,
    };
  }

  function criarPovo(O) {
    const povo = Natal.cenario.povo(O);

    function lugarDe(i, t, b) {
      const n = FORMACOES.findLastIndex((f) => t >= f.t + (i % 9) * 0.045);
      if (n < 0) return chegada(i);
      const antes = n ? FORMACOES[n - 1].onde(i, b, t) : chegada(i);
      const k = suave(fase(t, FORMACOES[n].t + (i % 9) * 0.045, 0.85));
      return misturar(antes, FORMACOES[n].onde(i, b, t), k, 1.1);
    }

    function atualizar({ t, som }) {
      povo.grupo.visible = t > FORMACOES[0].t;
      if (!povo.grupo.visible) return;
      const b = som.compasso;
      const triste = fase(t, 45.6, 0.5) * (1 - fase(t, 47.5, 0.8));
      for (let i = 0; i < povo.total; i++) {
        const p = lugarDe(i, t, b);
        const animo = i === 0 ? 1 - triste : 1;
        p.y += Math.abs(Math.sin((b + (i % 2) * 0.5) * Math.PI)) * 0.17 * animo * som.festa;
        p.inclina = Math.sin(b * Math.PI + i) * 0.1 * animo * som.festa;
        povo.por(i, p);
      }
      povo.tingir(0, 1 - triste);
      povo.fim();
    }

    return { grupo: povo.grupo, atualizar };
  }

  /* ================= estrela ================= */

  const NO_CEU = [0.4, 11.3, -1.6];

  function criarEstrela(O, gorro) {
    const { T, TEX } = O;
    const estrela = Natal.cenario.estrela(O);
    const N = 18;
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(new Float32Array(N * 3), 3));
    const rastro = new T.Points(geo, new T.PointsMaterial({ map: TEX.brilho, color: 0xffb21c, size: 0.7, transparent: true, depthWrite: false, toneMapped: false }));
    rastro.frustumCulled = false;
    const noTopo = [ARVORE.pos[0], 5.62 * ARVORE.escala, ARVORE.pos[2]];
    const ponto = new T.Vector3();
    let noGorro = [0, 0, 0];

    /* Viagens da estrela: [início, duração, de, até, tamanho do desvio]. */
    const viagens = [
      [25.45, 1.9, () => noTopo, () => NO_CEU, 1.6],
      [35.0, 2.86, () => NO_CEU, () => noGorro, 1.7],
      [39.1, 1.5, () => noGorro, () => noTopo, 1.2],
      [59.75, 1.9, () => noTopo, () => NO_CEU, -1.6],
    ];

    function onde(t) {
      const v = viagens.findLast((x) => t >= x[0]);
      if (!v) return [noTopo[0], noTopo[1] + (1 - quique(fase(t, MARCO.estrelaNaArvore, 0.7))) * 7, noTopo[2]];
      const k = suave(fase(t, v[0], v[1]));
      const [de, ate] = [v[2](), v[3]()];
      const curva = Math.sin(k * Math.PI);
      return [lerp(de[0], ate[0], k) + Math.sin(k * VOLTA) * v[4], lerp(de[1], ate[1], k) + curva * 0.8, lerp(de[2], ate[2], k) + curva * Math.abs(v[4]) * 0.8];
    }

    const pico = (t, t0) => fase(t, t0 - 0.12, 0.3) * (1 - 0.55 * fase(t, t0 + 0.9, 1.2));

    function atualizar({ t, som, noite: escuro }) {
      gorro.localToWorld(ponto.set(-0.1, 1.12, -0.04));
      noGorro = ponto.toArray();
      estrela.grupo.visible = t > MARCO.estrelaNaArvore;
      rastro.visible = estrela.grupo.visible;
      if (!estrela.grupo.visible) return;
      estrela.grupo.position.set(...onde(t));
      const forca = Math.max(0.08 + som.pulso * 0.1, escuro * 0.45, pico(t, 27.62) * (t < 32), pico(t, 37.88) * (t < 41) * 0.7, pico(t, 61.92) * (t < 67));
      const noChapeu = fase(t, 36.6, 1.2) * (1 - fase(t, 39.1, 0.8));
      estrela.grupo.scale.setScalar(lerp(lerp(0.95, 1.35, escuro), 0.72, noChapeu));
      estrela.brilhar(forca, som.compasso * 0.35);
      const p = geo.attributes.position;
      for (let i = 0; i < N; i++) p.setXYZ(i, ...onde(t - i * 0.045));
      p.needsUpdate = true;
      const v = viagens.findLast((x) => t >= x[0]);
      rastro.material.opacity = v ? 0.8 * (1 - fase(t, v[0] + v[1], 0.6)) : 0;
    }

    return { grupo: O.grupo(estrela.grupo, rastro), atualizar };
  }

  /* ================= corações, confetes e fogos ================= */

  const FORA = [0, -50, 0];

  function criarCoracoes(O) {
    const { T, MAT, repetida, colocar } = O;
    const forma = new T.Shape();
    forma.moveTo(0, -0.5);
    forma.bezierCurveTo(-0.95, 0.12, -0.5, 0.8, 0, 0.3);
    forma.bezierCurveTo(0.5, 0.8, 0.95, 0.12, 0, -0.5);
    const geo = new T.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.09, bevelSegments: 3, curveSegments: 10 });
    const r = sorteio(55);
    /* [início, intervalo, quantidade, origem, abertura] */
    const ondas = [
      [9.95, 0.16, 12, [0, 3.4, 0.2], 1.5], [44.0, 0.12, 16, [MESA[0], 1.6, MESA[1]], 1.7],
      [49.4, 0.24, 18, [TERREIRO[0], 2.3, TERREIRO[1]], 1.1], [69.0, 0.2, 18, [0, 3.6, 0.6], 5],
    ].flatMap(([t0, passo, n, origem, abre]) => Array.from({ length: n }, (_, i) => ({
      t0: t0 + i * passo, x: origem[0] + (r() - 0.5) * abre * 2, y: origem[1], z: origem[2] + (r() - 0.5) * abre * 0.6, tam: 0.24 + r() * 0.24, giro: r() * 6,
    })));
    const inst = repetida(geo, MAT.laca(0xd4141f), ondas.length);

    function atualizar({ t }) {
      inst.visible = ondas.some((o) => t > o.t0 && t < o.t0 + 2.4);
      if (!inst.visible) return;
      ondas.forEach((o, i) => {
        const u = (t - o.t0) / 2.4;
        if (u <= 0 || u >= 1) {
          colocar(inst, i, FORA, 0);
          return;
        }
        const tam = o.tam * elastico(limitar(u * 3)) * (1 - suave(limitar((u - 0.72) / 0.28)));
        colocar(inst, i, [o.x + Math.sin(u * 6 + o.giro) * 0.22, o.y + saida(u) * 2.1, o.z], tam, [0, Math.sin(u * 5 + o.giro) * 0.7, Math.sin(u * 7 + o.giro) * 0.18]);
      });
      inst.instanceMatrix.needsUpdate = true;
    }

    return { grupo: inst, atualizar };
  }

  const PAPEL = [0xc4161c, 0x1f9a4a, 0xf2b52a, 0x2bbfae, 0xf07a2a, 0xffffff];

  function criarConfetes(O) {
    const { T, repetida, colocar } = O;
    const N = 320;
    const r = sorteio(71);
    const inst = repetida(new T.PlaneGeometry(0.17, 0.11), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.6 }), N);
    const cor = new T.Color();
    const papeis = Array.from({ length: N }, (_, i) => {
      inst.setColorAt(i, cor.setHex(PAPEL[i % PAPEL.length]));
      const a = r() * VOLTA;
      return { a, abre: 0.25 + r() * 0.75, sobe: 0.55 + r() * 0.6, atraso: r(), giro: [r() * 6, r() * 6, r() * 6], roda: 3 + r() * 7 };
    });
    /* [início, duração do sopro, origens, força para o lado, força para cima] */
    const rajadas = [
      [0.1, 0.25, [[0, 2.4, 0]], 9, 15],
      [19.0, 0.5, [[-3.2, 7.2, 1.6], [3.2, 7.2, 1.6]], 7, 7],
      [53.1, 0.5, [[-3.2, 7.2, 1.6], [3.2, 7.2, 1.6]], 7, 7],
      [67.8, 0.7, [[-6.4, 0.8, 3.4], [6.4, 0.8, 3.0]], 6, 18],
      [71.3, 0.6, [[-4.6, 0.8, 3.4], [4.6, 0.8, 3.0], [0, 7.4, 1]], 5, 15],
    ];
    const VIDA = 5.2;

    function atualizar({ t }) {
      const e = rajadas.findLast((x) => t >= x[0]);
      inst.visible = Boolean(e) && t < e[0] + e[1] + VIDA;
      if (!inst.visible) return;
      papeis.forEach((p, i) => {
        const u = t - e[0] - p.atraso * e[1];
        const origem = e[2][i % e[2].length];
        if (u <= 0 || u >= VIDA) {
          colocar(inst, i, FORA, 0);
          return;
        }
        const f = (1 - Math.exp(-1.7 * u)) / 1.7;
        const y = Math.max(origem[1] + (e[4] * p.sobe + 1.7) * f - 1.7 * u, 0.03);
        const solto = y > 0.03 ? 1 : 0;
        const x = origem[0] + Math.sin(p.a) * p.abre * e[3] * f + Math.sin(u * 2.4 + p.a) * 0.24 * solto;
        const giro = p.giro.map((g) => (solto ? g + u * p.roda : 0));
        if (!solto) giro[0] = Math.PI / 2;
        colocar(inst, i, [x, y, origem[2] + Math.cos(p.a) * p.abre * e[3] * f], 1 - fase(u, VIDA - 0.7, 0.7), giro);
      });
      inst.instanceMatrix.needsUpdate = true;
    }

    return { grupo: inst, atualizar };
  }

  /* Fogos de artifício em riscos de papel colorido. [instante, x, y, z, raio] */
  const FOGOS = [
    [32.42, -4.0, 5.9, 1.8, 1.5], [32.85, -0.5, 6.4, 1.8, 1.7], [33.58, -2.5, 7.2, 1.8, 2.2], [33.92, -5.0, 6.3, 1.8, 1.6],
    [34.27, 0.4, 6.0, 1.8, 1.6], [34.71, -2.1, 7.0, 1.8, 2.4], [35.05, -4.6, 7.0, 1.8, 1.8], [37.9, -2.6, 6.2, 0.4, 1.9],
    [68.5, -5.2, 9.2, -3, 2.2], [69.1, 4.6, 9.8, -3.4, 2.4], [70.0, -3.4, 10.8, -3.6, 2.2], [70.8, 5.4, 8.8, -3, 2.0],
    [71.4, -5.6, 9.4, -3, 2.4], [72.2, 3.6, 10.8, -3.6, 2.4], [73.1, -4.2, 10.2, -3.4, 2.3], [74.0, 5.0, 9.6, -3, 2.3],
    [75.2, -5.4, 9.0, -3, 2.1], [76.3, 3.8, 10.6, -3.4, 2.4], [77.5, -3.8, 10.8, -3.6, 2.2],
  ];
  const RISCOS = 54;

  function criarFogos(O) {
    const { T, repetida } = O;
    const VIVOS = 4;
    const inst = repetida(new T.CapsuleGeometry(0.035, 0.3, 3, 6), new T.MeshBasicMaterial({ toneMapped: false }), RISCOS * VIVOS, false);
    const cor = new T.Color();
    /* A cor existe desde já: se viesse só com o primeiro fogo, o shader seria refeito no meio do show. */
    inst.setColorAt(0, cor);
    const Y = new T.Vector3(0, 1, 0);
    const peca = new T.Object3D();
    const rumo = Array.from({ length: RISCOS }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / RISCOS;
      const a = i * 2.39996;
      const c = Math.sqrt(1 - y * y);
      return new T.Vector3(Math.cos(a) * c, y, Math.sin(a) * c);
    });

    function estourar(n, [t0, x, y, z, raio], t, semente) {
      const u = (t - t0) / 1.35;
      rumo.forEach((d, i) => {
        const anel = i % 3 === 0 ? 0.62 : 1;
        const dist = raio * anel * (1 - Math.exp(-3.4 * u));
        peca.position.set(x + d.x * dist, y + d.y * dist - u * u * 0.9, z + d.z * dist);
        peca.quaternion.setFromUnitVectors(Y, d);
        peca.scale.set(1 - u, (1 - u) * 1.25, 1 - u);
        peca.updateMatrix();
        inst.setMatrixAt(n * RISCOS + i, peca.matrix);
        inst.setColorAt(n * RISCOS + i, cor.setHex(PAPEL[(semente + (anel < 1 ? 2 : 0)) % 5]));
      });
    }

    function atualizar({ t }) {
      const vivos = FOGOS.map((f, i) => [f, i]).filter(([f]) => t > f[0] && t < f[0] + 1.35).slice(-VIVOS);
      inst.visible = vivos.length > 0;
      inst.count = vivos.length * RISCOS;
      if (!inst.visible) return;
      vivos.forEach(([f, i], n) => estourar(n, f, t, i));
      inst.instanceMatrix.needsUpdate = true;
      inst.instanceColor.needsUpdate = true;
    }

    return { grupo: inst, atualizar };
  }

  Natal.coreografia = {
    LUGAR, TERREIRO, MESA, ARVORE, MARCO, noite, criarBanda, criarCasal, criarPovo, criarEstrela, criarCoracoes, criarConfetes, criarFogos,
  };
})();
