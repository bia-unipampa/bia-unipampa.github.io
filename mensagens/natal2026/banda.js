/* A banda do Pampa: CapivAI, Tatu, Ema, Veado-campeiro e Gambá.
   Cada músico é esculpido por formas simples e tem cabeça, mandíbula e braços
   articulados, para cantar e tocar no compasso da música. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});
  const { bola, tubo, caixa, rosca, cavar, pintar, par } = Natal.escultor;
  const { lerp, sorteio } = Natal.tempo;

  const NEON = 0x35cf5b;
  const MOLETOM = 0x232c2c;
  const PATA = 0x3b2a22;
  const JEANS = 0x263a5e;

  /* ================= corpo ================= */

  function moletom(cor) {
    return [
      bola([0, 1.14, 0], [0.58, 0.6, 0.46], cor),
      bola([0, 0.86, 0.03], [0.63, 0.46, 0.53], cor, { k: 0.25 }),
      rosca([0, 0.6, 0.02], 0.5, 0.09, cor, { k: 0.05 }),
      bola([0, 1.6, -0.27], [0.46, 0.22, 0.27], cor, { k: 0.12 }),
      rosca([0, 1.62, 0], 0.34, 0.125, cor, { giro: [0.22, 0, 0], k: 0.07 }),
      caixa([0, 0.82, 0.52], [0.34, 0.17, 0.07], 0.05, cor, { k: 0.04, giro: [0.06, 0, 0] }),
    ];
  }

  function cordoes(O, cor) {
    const { GEO, MAT, malha, grupo } = O;
    const mat = MAT.fosco(cor, { roughness: 0.55 });
    const g = grupo();
    [-1, 1].forEach((s) => {
      g.add(malha(GEO.cano([[s * 0.1, 1.62, 0.42], [s * 0.135, 1.5, 0.475], [s * 0.15, 1.32, 0.485], [s * 0.165, 1.14, 0.515]], 0.02, 24, 8), mat));
      g.add(malha(GEO.bloco(0.055, 0.1, 0.055, 0.024), mat, { pos: [s * 0.166, 1.1, 0.525] }));
    });
    return g;
  }

  function pernasEmPe(calca, bota) {
    return [
      par(tubo([0.24, 0.62, 0.02], [0.27, 0.2, 0.02], 0.22, calca, { raio2: 0.17, k: 0.06 })),
      par(bola([0.28, 0.11, 0.1], [0.17, 0.13, 0.25], bota, { k: 0.05 })),
      par(caixa([0.28, 0.035, 0.1], [0.165, 0.035, 0.25], 0.03, 0x15100d, { k: 0.02 })),
    ];
  }

  function pernasSentadas(calca, bota) {
    return [
      par(tubo([0.24, 0.74, 0.1], [0.4, 0.72, 0.6], 0.22, calca, { raio2: 0.19, k: 0.08 })),
      par(tubo([0.4, 0.72, 0.6], [0.42, 0.24, 0.62], 0.19, calca, { raio2: 0.165, k: 0.08 })),
      par(bola([0.43, 0.12, 0.7], [0.17, 0.13, 0.26], bota, { k: 0.05 })),
      par(caixa([0.43, 0.035, 0.7], [0.165, 0.035, 0.26], 0.03, 0x15100d, { k: 0.02 })),
    ];
  }

  /* ================= olhos, óculos e enfeites ================= */

  function olhos(O, { pos, raio, brilho = 0.3 }) {
    const { T, MAT, malha, grupo } = O;
    const geo = new T.SphereGeometry(raio, 24, 18);
    const luz = new T.SphereGeometry(raio * brilho, 10, 8);
    const branco = new T.MeshBasicMaterial({ color: 0xffffff });
    return [-1, 1].map((s) => {
      const ponto = malha(luz, branco, { pos: [s * raio * 0.18 + raio * 0.24, raio * 0.42, raio * 0.8], sombra: false });
      const g = grupo(malha(geo, MAT.olho, { sombra: false }), ponto);
      g.position.set(s * pos[0], pos[1], pos[2]);
      return g;
    });
  }

  function oculosRedondos(O, { x, y, z, raio }) {
    const { T, malha, grupo, GEO } = O;
    const g = grupo();
    [-1, 1].forEach((s) => {
      g.add(malha(new T.TorusGeometry(raio, 0.018, 10, 40), "preto", { pos: [s * x, y, z], giro: [0, s * 0.28, 0] }));
      g.add(malha(GEO.cano([[s * (x + raio * 0.95), y, z - 0.06], [s * (x + raio + 0.08), y + 0.02, z - 0.3], [s * (x + raio), y + 0.02, z - 0.55]], 0.013, 12, 6), "preto"));
    });
    g.add(malha(GEO.cano([[-(x - raio), y + 0.03, z + 0.03], [0, y + 0.07, z + 0.06], [x - raio, y + 0.03, z + 0.03]], 0.015, 12, 6), "preto"));
    return g;
  }

  function oculosQuadrados(O, { x, y, z }) {
    const { T, malha, grupo, GEO } = O;
    const contorno = (w, h, r) => {
      const s = new T.Shape();
      s.absarc(-w + r, -h + r, r, Math.PI, 1.5 * Math.PI);
      s.absarc(w - r, -h + r, r, 1.5 * Math.PI, 2 * Math.PI);
      s.absarc(w - r, h - r, r, 0, 0.5 * Math.PI);
      s.absarc(-w + r, h - r, r, 0.5 * Math.PI, Math.PI);
      return s;
    };
    const aro = contorno(0.235, 0.18, 0.085);
    aro.holes.push(contorno(0.178, 0.125, 0.06));
    const geo = new T.ExtrudeGeometry(aro, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 10 });
    const g = grupo();
    [-1, 1].forEach((s) => {
      g.add(malha(geo, "turquesa", { pos: [s * x, y, z], giro: [0, s * 0.3, 0] }));
      g.add(malha(GEO.bloco(0.03, 0.05, 0.46, 0.012, 1), "turquesa", { pos: [s * (x + 0.23), y + 0.05, z - 0.29], giro: [0, s * -0.12, 0] }));
    });
    g.add(malha(GEO.bloco(0.12, 0.045, 0.04, 0.015, 1), "turquesa", { pos: [0, y + 0.04, z + 0.045] }));
    return g;
  }

  function chapeuGaucho(O) {
    const { GEO, MAT, malha, grupo, T } = O;
    const couro = MAT.fosco(0x5b3822, { roughness: 0.58, side: T.DoubleSide });
    const aba = GEO.torno([[0.4, 0.03], [0.62, 0.0], [0.86, 0.02], [0.98, 0.075], [0.985, 0.095], [0.86, 0.045], [0.62, 0.028], [0.4, 0.06]], 64);
    const p = aba.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lado = Math.abs(p.getX(i)) / 0.98;
      p.setY(i, p.getY(i) + lado ** 3 * 0.17 - (Math.abs(p.getZ(i)) / 0.98) ** 3 * 0.1);
    }
    aba.computeVertexNormals();
    const copa = O.esculpida([
      tubo([0, 0.02, 0], [0, 0.34, 0], 0.46, 0x5b3822, { raio2: 0.39 }),
      cavar(bola([0, 0.86, 0.02], [0.11, 0.2, 0.42], 0x4a2c1a, { k: 0.12 })),
      cavar(caixa([0, -0.5, 0], [0.8, 0.53, 0.8], 0.01, 0x3a2214, { k: 0.01, nitidez: 0.01 })),
      par(cavar(bola([0.42, 0.72, 0.3], [0.13, 0.2, 0.2], 0x4a2c1a, { k: 0.12 }))),
    ], "liso", { h: 0.05, sombra: 0.2 });
    copa.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
    const fita = malha(GEO.torno([[0.468, 0.05], [0.482, 0.06], [0.47, 0.17], [0.455, 0.18]], 56), MAT.fosco(0x8c1d18, { roughness: 0.6 }));
    const contas = O.repetida(new T.OctahedronGeometry(0.03), "ouro", 22, false);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      O.colocar(contas, i, [Math.sin(a) * 0.483, 0.115, Math.cos(a) * 0.483], [1, 1, 0.4], [0, a, 0]);
    }
    return grupo(malha(aba, couro), copa, fita, contas);
  }

  /* Cachecol de tricô: cada ponto da malha é um par de gomos em V. */
  function cachecol(O) {
    const c = 0xcf1b25;
    const formas = [rosca([0, 1.62, 0], 0.4, 0.13, c)];
    const ponto = (x, y, z, a, escala = 1) => [-1, 1].forEach((s) => {
      formas.push(bola([x, y + s * 0.066 * escala, z], [0.066 * escala, 0.108 * escala, 0.075], c, { k: 0.018, giro: [0, a, s * 0.62] }));
    });
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      ponto(Math.sin(a) * 0.465, 1.62 - Math.cos(a) * 0.03, Math.cos(a) * 0.455, a);
    }
    [[0.17, 9, 0.5], [0.33, 7, 0.44]].forEach(([x, n, z]) => {
      formas.push(caixa([x, 1.55 - n * 0.045, z], [0.075, n * 0.046, 0.04], 0.03, c));
      for (let i = 0; i < n; i++) formas.push(...[-1, 1].map((s) => bola([x + s * 0.045, 1.5 - i * 0.092, z + 0.03], [0.05, 0.075, 0.045], c, { k: 0.015, giro: [0, 0, s * 0.6] })));
      [-0.05, 0, 0.05].forEach((d) => formas.push(tubo([x + d, 1.5 - n * 0.092, z + 0.01], [x + d * 1.3, 1.4 - n * 0.092, z + 0.02], 0.02, c, { k: 0.01 })));
    });
    return O.esculpida(formas, "tecido", { h: 0.034, sombra: 0.14 });
  }

  /* Carapaça com cintas, que o tatu leva nas costas por cima do moletom. */
  function carapaca(O) {
    return O.esculpida([
      bola([0, 1.1, -0.36], [0.6, 0.64, 0.36], 0x9c8f86),
      rosca([0, 1.1, -0.3], 0.58, 0.05, 0x857870, { k: 0.05, giro: [Math.PI / 2, 0, 0] }),
    ], "liso", { h: 0.036, sombra: 0.12, padrao: "carapaca" });
  }

  function lencoVermelho(O) {
    const c = 0xc9181f;
    return O.esculpida([
      rosca([0, 1.6, 0.0], 0.42, 0.1, c, { giro: [0.26, 0, 0] }),
      bola([0, 1.45, 0.43], [0.2, 0.13, 0.1], c, { k: 0.08 }),
      bola([0, 1.38, 0.54], [0.085, 0.08, 0.075], c, { k: 0.02 }),
      tubo([0.02, 1.36, 0.55], [0.17, 1.12, 0.6], 0.045, c, { raio2: 0.085, k: 0.03 }),
      tubo([-0.02, 1.36, 0.55], [-0.15, 1.08, 0.6], 0.045, c, { raio2: 0.085, k: 0.03 }),
    ], "tecido", { h: 0.04, sombra: 0.18 });
  }

  /* ================= cabeças ================= */

  /* Junta crânio e mandíbula; "abrir" gira a mandíbula em torno da articulação. */
  function montarCabeca(O, { cranio, queixo, eixo, abertura, olho }) {
    const g = O.grupo(cranio);
    const mandibula = O.grupo(queixo);
    mandibula.position.set(...eixo);
    g.add(mandibula);
    const pares = olhos(O, olho);
    g.add(...pares);
    return {
      grupo: g,
      abrir: (k) => {
        mandibula.rotation.x = 0.04 + k * abertura;
      },
      piscar: (k) => pares.forEach((p) => p.scale.set(1, Math.max(1 - k, 0.08), 1)),
    };
  }

  /* O focinho desce arredondado sobre a mandíbula, e a linha entre os dois é o
     sorriso. Sem dentes à mostra: aberta, a boca mostra só a língua. */
  function cabecaCapivara(O) {
    const [pelo, claro, escuro, nariz, boca] = [0xb98446, 0xcf9d5e, 0x8a5a2c, 0x6a5b63, 0x4e1016];
    const cranio = O.esculpida([
      bola([0, 0.55, -0.04], [0.54, 0.5, 0.56], pelo),
      caixa([0, 0.54, 0.52], [0.37, 0.27, 0.44], 0.24, pelo, { k: 0.3 }),
      par(bola([0.33, 0.37, 0.3], [0.24, 0.23, 0.32], claro, { k: 0.2, nitidez: 0.16 })),
      bola([0, 0.62, 0.87], [0.29, 0.23, 0.15], nariz, { k: 0.08, nitidez: 0.09 }),
      par(cavar(bola([0.12, 0.66, 1.03], [0.055, 0.035, 0.05], 0x1c1417, { k: 0.03, giro: [0, 0, 0.5] }))),
      cavar(tubo([0, 0.56, 1.06], [0, 0.35, 0.99], 0.012, 0x35282c, { k: 0.02, nitidez: 0.02 })),
      pintar(bola([0, 0.2, 0.44], [0.21, 0.12, 0.34], boca, { nitidez: 0.015 })),
      par(bola([0.47, 0.94, -0.2], [0.13, 0.17, 0.09], escuro, { giro: [0, 0.4, -0.35], k: 0.05, nitidez: 0.05 })),
    ], "pelo", { h: 0.042, sombra: 0.32 });
    const queixo = O.esculpida([
      bola([0, -0.05, 0.34], [0.31, 0.16, 0.44], claro),
      bola([0, -0.02, 0.62], [0.22, 0.11, 0.17], 0xb79a86, { k: 0.08, nitidez: 0.12 }),
      cavar(bola([0, 0.14, 0.42], [0.2, 0.15, 0.33], boca, { k: 0.03, nitidez: 0.015 })),
      bola([0, 0.0, 0.42], [0.14, 0.06, 0.27], 0xe8848c, { k: 0.02, nitidez: 0.02 }),
    ], "pelo", { h: 0.036, sombra: 0.12 });
    const c = montarCabeca(O, { cranio, queixo, eixo: [0, 0.255, 0.12], abertura: 0.38, olho: { pos: [0.37, 0.765, 0.45], raio: 0.112 } });
    const sorriso = [[0.31, 0.41, 0.843], [0.26, 0.362, 0.856], [0.19, 0.326, 0.861], [0.1, 0.305, 0.847]];
    const linha = O.GEO.cano([...sorriso.map(([x, y, z]) => [-x, y, z]), [0, 0.3, 0.838], ...sorriso.reverse()], 0.012, 48, 8);
    c.grupo.add(O.malha(linha, O.MAT.fosco(0x43201a), { sombra: false }));
    const chapeu = chapeuGaucho(O);
    chapeu.position.set(0, 0.96, -0.06);
    chapeu.rotation.x = -0.1;
    c.grupo.add(chapeu);
    return c;
  }

  function cabecaTatu(O) {
    const [pele, rosa, placa] = [0xa59c9a, 0xcf9c95, 0x7f7674];
    const cranio = O.esculpida([
      bola([0, 0.5, -0.02], [0.45, 0.43, 0.47], pele),
      tubo([0, 0.42, 0.28], [0, 0.31, 0.98], 0.27, pele, { raio2: 0.13, k: 0.2 }),
      bola([0, 0.73, 0.02], [0.39, 0.25, 0.48], placa, { k: 0.02, nitidez: 0.02 }),
      tubo([0, 0.68, 0.4], [0, 0.5, 0.72], 0.13, placa, { raio2: 0.06, k: 0.06, nitidez: 0.03 }),
      bola([0, 0.33, 1.08], [0.12, 0.1, 0.075], 0xc98b86, { k: 0.04, nitidez: 0.05 }),
      par(cavar(bola([0.05, 0.35, 1.15], [0.024, 0.02, 0.03], 0x3a2326, { k: 0.015 }))),
      cavar(tubo([0, 0.16, 0.36], [0, 0.17, 0.9], 0.11, 0x6a1b22, { raio2: 0.055, k: 0.03, nitidez: 0.02 })),
      par(bola([0.31, 1.03, -0.12], [0.19, 0.31, 0.08], pele, { giro: [-0.12, 0.35, -0.3], k: 0.06 })),
      par(cavar(bola([0.345, 1.05, -0.012], [0.13, 0.23, 0.065], rosa, { giro: [-0.12, 0.35, -0.3], k: 0.04, nitidez: 0.03 }))),
    ], "pelo", { h: 0.043, sombra: 0.28 });
    const queixo = O.esculpida([
      tubo([0, -0.02, 0.05], [0, -0.03, 0.72], 0.15, pele, { raio2: 0.075 }),
      pintar(caixa([0, 0.1, 0.42], [0.1, 0.09, 0.36], 0.05, 0x7a1a22, { nitidez: 0.02 })),
      bola([0, 0.055, 0.5], [0.065, 0.035, 0.24], 0xe07a7f, { k: 0.02, nitidez: 0.02 }),
    ], "pelo", { h: 0.038, sombra: 0.12 });
    const c = montarCabeca(O, { cranio, queixo, eixo: [0, 0.18, 0.18], abertura: 0.42, olho: { pos: [0.235, 0.58, 0.41], raio: 0.095 } });
    c.grupo.add(oculosRedondos(O, { x: 0.24, y: 0.585, z: 0.55, raio: 0.18 }));
    return c;
  }

  function penugem(formas, O) {
    const r = sorteio(5);
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2;
      const y = -0.1 + r() * 0.78;
      const raio = 0.235 - y * 0.06;
      formas.push(bola([Math.sin(a) * raio, y, Math.cos(a) * raio + y * 0.1], [0.055, 0.12, 0.04], r() < 0.5 ? 0xa79a8a : 0x877b6d, {
        k: 0.03, nitidez: 0.03, giro: [0.25 * Math.cos(a), a, 0],
      }));
    }
    return O.esculpida(formas, "pelo", { h: 0.043, sombra: 0.2 });
  }

  function gorroNoel(O) {
    const [verm, neve] = [0xc9181f, 0xfaf8f2];
    return O.grupo(
      O.esculpida([
        tubo([0, 0.02, 0], [-0.05, 0.36, -0.08], 0.33, verm, { raio2: 0.23 }),
        tubo([-0.05, 0.36, -0.08], [-0.26, 0.56, -0.12], 0.21, verm, { raio2: 0.13, k: 0.1 }),
        tubo([-0.26, 0.56, -0.12], [-0.5, 0.4, -0.1], 0.13, verm, { raio2: 0.07, k: 0.08 }),
      ], "tecido", { h: 0.05, sombra: 0.25 }),
      O.esculpida([rosca([0, 0, 0], 0.32, 0.105, neve), bola([-0.55, 0.28, -0.09], 0.13, neve, { k: 0.01 })], "pelo", { h: 0.05, sombra: 0.12 }),
    );
  }

  function cabecaEma(O) {
    const [pena, bico] = [0x978a7b, 0x6f6259];
    const cranio = penugem([
      tubo([0, -0.12, 0], [0, 0.72, 0.08], 0.25, pena, { raio2: 0.19 }),
      bola([0, 0.98, 0.1], [0.36, 0.33, 0.4], pena, { k: 0.18 }),
      bola([0, 0.96, 0.62], [0.215, 0.085, 0.4], bico, { k: 0.09, nitidez: 0.07 }),
      tubo([0, 1.05, 0.36], [0, 1.0, 0.92], 0.07, bico, { raio2: 0.045, k: 0.05, nitidez: 0.05 }),
      par(cavar(bola([0.075, 1.04, 0.72], [0.022, 0.03, 0.055], 0x2a211c, { k: 0.02 }))),
      cavar(caixa([0, 0.86, 0.56], [0.17, 0.05, 0.38], 0.04, 0x7a1a22, { k: 0.03, nitidez: 0.02 })),
    ], O);
    const queixo = O.esculpida([
      bola([0, -0.02, 0.34], [0.19, 0.06, 0.4], bico),
      pintar(caixa([0, 0.06, 0.34], [0.15, 0.06, 0.34], 0.05, 0x8d2028, { nitidez: 0.02 })),
      bola([0, 0.025, 0.36], [0.09, 0.03, 0.24], 0xe58a8c, { k: 0.01, nitidez: 0.015 }),
    ], "pelo", { h: 0.036, sombra: 0.1 });
    const c = montarCabeca(O, { cranio, queixo, eixo: [0, 0.86, 0.28], abertura: 0.5, olho: { pos: [0.225, 1.08, 0.4], raio: 0.105 } });
    c.grupo.add(oculosQuadrados(O, { x: 0.25, y: 1.09, z: 0.5 }));
    const gorro = gorroNoel(O);
    gorro.position.set(0, 1.24, 0.04);
    gorro.rotation.x = -0.16;
    c.grupo.add(gorro);
    c.topo = gorro;
    return c;
  }

  function galhada(O) {
    const osso = 0xd9b78a;
    const lados = par(tubo([0.15, 1.08, -0.06], [0.27, 1.42, -0.14], 0.06, osso, { raio2: 0.052 }))
      .concat(par(tubo([0.27, 1.42, -0.14], [0.5, 1.92, -0.04], 0.052, osso, { raio2: 0.03, k: 0.04 })))
      .concat(par(tubo([0.24, 1.34, -0.12], [0.3, 1.66, 0.2], 0.045, osso, { raio2: 0.024, k: 0.04 })))
      .concat(par(tubo([0.37, 1.64, -0.1], [0.62, 1.84, -0.34], 0.042, osso, { raio2: 0.022, k: 0.04 })));
    const g = O.grupo(O.esculpida(lados, "pelo", { h: 0.036, sombra: 0.1 }));
    const luzes = [];
    const lampada = new O.T.SphereGeometry(0.034, 12, 10);
    const bolinha = new O.T.SphereGeometry(0.055, 18, 14);
    [-1, 1].forEach((s) => {
      [[0.2, 1.2, -0.02], [0.27, 1.4, -0.07], [0.33, 1.56, -0.07], [0.42, 1.74, -0.03], [0.5, 1.95, 0.0], [0.28, 1.52, 0.08], [0.31, 1.7, 0.22], [0.5, 1.76, -0.2], [0.63, 1.88, -0.34]].forEach((p, i) => {
        const mat = new O.T.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb02e, emissiveIntensity: 1 });
        g.add(O.malha(lampada, mat, { pos: [s * p[0], p[1], p[2]], sombra: false }));
        const h = O.halo(0xffc24d, 0.3, 0.6);
        h.position.set(s * p[0], p[1], p[2]);
        g.add(h);
        luzes.push({ mat, halo: h.material, i });
      });
      [[0.31, 1.58, 0.21], [0.62, 1.74, -0.34], [0.5, 1.82, -0.03]].forEach((p) => g.add(O.malha(bolinha, "vermelho", { pos: [s * p[0], p[1] - 0.03, p[2]] })));
    });
    return { grupo: g, luzes };
  }

  function cabecaVeado(O) {
    const [pelo, claro] = [0xbd8248, 0xf3e6d0];
    const cranio = O.esculpida([
      tubo([0, -0.14, -0.02], [0, 0.55, 0.02], 0.28, pelo, { raio2: 0.25 }),
      bola([0, 0.78, 0.0], [0.41, 0.4, 0.44], pelo, { k: 0.15 }),
      tubo([0, 0.7, 0.26], [0, 0.57, 0.84], 0.25, pelo, { raio2: 0.17, k: 0.18 }),
      par(bola([0.64, 0.98, -0.12], [0.38, 0.17, 0.08], pelo, { giro: [0.1, -0.25, 0.38], k: 0.08 })),
      par(cavar(bola([0.68, 0.99, -0.02], [0.27, 0.1, 0.055], 0xf0cdb4, { giro: [0.1, -0.25, 0.38], k: 0.04, nitidez: 0.04 }))),
      pintar(bola([0, 0.12, 0.3], [0.17, 0.4, 0.2], claro, { nitidez: 0.12 })),
      par(pintar(bola([0.27, 0.8, 0.36], [0.17, 0.17, 0.16], claro, { nitidez: 0.09 }))),
      pintar(bola([0, 0.46, 0.84], [0.24, 0.17, 0.24], claro, { nitidez: 0.08 })),
      bola([0, 0.63, 0.99], [0.125, 0.09, 0.07], 0x17100e, { k: 0.03, nitidez: 0.03 }),
      cavar(tubo([0, 0.43, 0.42], [0, 0.44, 0.86], 0.1, 0x6a1b22, { raio2: 0.07, k: 0.03, nitidez: 0.02 })),
      bola([0, 1.17, 0.08], [0.13, 0.1, 0.14], 0x9a6334, { k: 0.08, nitidez: 0.08 }),
    ], "pelo", { h: 0.046, sombra: 0.28 });
    const queixo = O.esculpida([
      tubo([0, -0.02, 0.05], [0, -0.02, 0.6], 0.14, claro, { raio2: 0.095 }),
      pintar(caixa([0, 0.11, 0.38], [0.1, 0.09, 0.32], 0.05, 0x7a1a22, { nitidez: 0.02 })),
      bola([0, 0.07, 0.42], [0.07, 0.04, 0.22], 0xe07a7f, { k: 0.02, nitidez: 0.02 }),
    ], "pelo", { h: 0.038, sombra: 0.12 });
    const c = montarCabeca(O, { cranio, queixo, eixo: [0, 0.42, 0.22], abertura: 0.42, olho: { pos: [0.285, 0.84, 0.36], raio: 0.115 } });
    const chifres = galhada(O);
    c.grupo.add(chifres.grupo);
    c.luzes = chifres.luzes;
    return c;
  }

  function gorroDuende(O) {
    const v = 0x22a045;
    return O.esculpida([
      tubo([0, 0, 0], [0.02, 0.3, -0.02], 0.31, v, { raio2: 0.2 }),
      tubo([0.02, 0.3, -0.02], [0.05, 0.62, -0.05], 0.2, v, { raio2: 0.055, k: 0.08 }),
      rosca([0, -0.02, 0], 0.29, 0.07, 0x178038, { k: 0.02 }),
    ], "tecido", { h: 0.045, sombra: 0.16 });
  }

  function cabecaGamba(O) {
    const [branco, preto, rosa] = [0xf6f1ea, 0x2c2829, 0xe98f97];
    const cranio = O.esculpida([
      bola([0, 0.5, 0], [0.46, 0.42, 0.45], branco),
      par(bola([0.31, 0.34, 0.12], [0.25, 0.22, 0.25], branco, { k: 0.15 })),
      tubo([0, 0.43, 0.28], [0, 0.36, 0.84], 0.26, branco, { raio2: 0.125, k: 0.2 }),
      par(pintar(bola([0.235, 0.575, 0.4], [0.2, 0.165, 0.2], preto, { giro: [0, 0, 0.35], nitidez: 0.06 }))),
      pintar(bola([0, 0.9, 0.24], [0.1, 0.34, 0.4], preto, { nitidez: 0.06 })),
      pintar(bola([0, 0.62, -0.46], [0.5, 0.5, 0.36], 0x6b6463, { nitidez: 0.2 })),
      bola([0, 0.39, 0.95], [0.115, 0.095, 0.08], rosa, { k: 0.03, nitidez: 0.03 }),
      par(cavar(bola([0.045, 0.4, 1.02], [0.022, 0.02, 0.03], 0x7d3a42, { k: 0.015 }))),
      cavar(tubo([0, 0.19, 0.34], [0, 0.22, 0.8], 0.12, 0x6a1b22, { raio2: 0.06, k: 0.03, nitidez: 0.02 })),
      par(bola([0.52, 0.92, -0.1], [0.27, 0.33, 0.075], 0x3a3434, { giro: [0, 0.35, -0.5], k: 0.06, nitidez: 0.05 })),
      par(pintar(bola([0.62, 1.08, -0.08], [0.26, 0.24, 0.16], 0xf3c7c2, { nitidez: 0.1 }))),
      par(cavar(bola([0.55, 0.95, 0.0], [0.19, 0.24, 0.06], 0xf0a9a8, { giro: [0, 0.35, -0.5], k: 0.04, nitidez: 0.04 }))),
    ], "pelo", { h: 0.044, sombra: 0.28 });
    const queixo = O.esculpida([
      tubo([0, -0.02, 0.05], [0, -0.01, 0.58], 0.15, branco, { raio2: 0.07 }),
      pintar(caixa([0, 0.1, 0.36], [0.1, 0.09, 0.32], 0.05, 0x7a1a22, { nitidez: 0.02 })),
      bola([0, 0.055, 0.42], [0.07, 0.035, 0.22], 0xe57c85, { k: 0.02, nitidez: 0.02 }),
    ], "pelo", { h: 0.038, sombra: 0.12 });
    const c = montarCabeca(O, { cranio, queixo, eixo: [0, 0.2, 0.18], abertura: 0.46, olho: { pos: [0.225, 0.58, 0.46], raio: 0.1, brilho: 0.34 } });
    const gorro = gorroDuende(O);
    gorro.position.set(0, 0.9, -0.05);
    gorro.rotation.x = -0.12;
    c.grupo.add(gorro);
    return c;
  }

  /* ================= montagem de cada músico ================= */

  function boneco(O, { formas, cabeca, altura, manga, extras = [] }) {
    const g = O.grupo(O.esculpida(formas, "tecido", { h: 0.052, sombra: 0.3 }), ...extras);
    cabeca.grupo.position.set(0, altura, 0.02);
    g.add(cabeca.grupo);
    const direito = O.braco(manga, PATA);
    const esquerdo = O.braco(manga, PATA, true);
    g.add(direito.grupo, esquerdo.grupo);
    return { grupo: g, cabeca, direito, esquerdo };
  }

  function vetores(T) {
    const v = (x, y, z) => new T.Vector3(x, y, z);
    return { od: v(-0.5, 1.42, 0.02), oe: v(0.5, 1.42, 0.02), pd: v(-1, -0.7, -0.25), pe: v(1, -0.7, -0.25), a: v(0, 0, 0), b: v(0, 0, 0) };
  }

  function capivara(O) {
    const m = boneco(O, {
      formas: [moletom(0x23803f), pernasSentadas(JEANS, 0x4a2c1a)],
      cabeca: cabecaCapivara(O), altura: 1.62, manga: 0x23803f,
      extras: [lencoVermelho(O), banquinho(O), cordoes(O, 0xa9e8b8)],
    });
    const gaita = Natal.gaita(O);
    gaita.grupo.position.set(0.14, 0.97, 0.8);
    gaita.grupo.rotation.x = -0.12;
    m.grupo.add(gaita.grupo);
    const v = vetores(O.T);
    m.tocar = (som) => {
      const k = lerp(0.12, 1, 0.5 - 0.5 * Math.cos((som.compasso * Math.PI) / 2));
      const mao = gaita.abrir(k);
      gaita.grupo.rotation.z = (k - 0.5) * 0.08;
      m.direito.alcancar(v.od, v.a.set(-0.93 - k * 0.16, 1.01 + Math.sin(som.compasso * Math.PI * 2) * 0.09, 0.97), v.pd, 1.7);
      m.esquerdo.alcancar(v.oe, v.b.set(mao.x + 0.2, 0.99 + mao.y, 0.81), v.pe, -0.9);
    };
    m.gaita = gaita;
    return m;
  }

  function banquinho({ T, malha, grupo }) {
    const g = grupo(malha(new T.CylinderGeometry(0.46, 0.44, 0.12, 40), "vermelho", { pos: [0, 0.5, -0.02] }));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      g.add(malha(new T.CylinderGeometry(0.035, 0.03, 0.48, 10), "couro", { pos: [Math.sin(a) * 0.32, 0.23, Math.cos(a) * 0.32 - 0.02], giro: [Math.cos(a) * 0.14, 0, -Math.sin(a) * 0.14] }));
    }
    return g;
  }

  function tatu(O) {
    const m = boneco(O, {
      formas: [moletom(MOLETOM), pernasEmPe(JEANS, 0x5a3520)],
      cabeca: cabecaTatu(O), altura: 1.62, manga: MOLETOM, extras: [cachecol(O), carapaca(O), cordoes(O, NEON)],
    });
    const { T, MAT, malha } = O;
    const baqueta = new T.CylinderGeometry(0.018, 0.026, 0.78, 10);
    const ponta = new T.SphereGeometry(0.034, 12, 10);
    const madeira = MAT.fosco(0xe3b778, { roughness: 0.5 });
    [m.direito, m.esquerdo].forEach((b) => {
      const g = O.grupo(malha(baqueta, madeira, { pos: [0, 0.26, 0] }), malha(ponta, madeira, { pos: [0, 0.66, 0] }));
      g.position.set(0, 0.02, 0.05);
      g.rotation.x = 1.05;
      b.punho.add(g);
    });
    const v = vetores(T);
    const golpe = (fase) => Math.max(0, 1 - fase * 3) + Math.max(0, fase - 0.45) * 1.1;
    m.tocar = (som) => {
      const f1 = som.compasso % 1;
      const f2 = (som.compasso + 0.5) % 1;
      const h1 = 1 - golpe(f1);
      const h2 = 1 - golpe(f2);
      const lado = Math.floor(som.compasso) % 4 === 3 ? 1 : 0;
      m.direito.alcancar(v.od, v.a.set(-0.72 - lado * 0.12, 1.3 + lado * 0.36 + (1 - h1) * 0.42, 0.52), v.pd, 0);
      m.esquerdo.alcancar(v.oe, v.b.set(0.6, 1.34 + (1 - h2) * 0.4, 0.55), v.pe, 0);
    };
    return m;
  }

  function musicoDeCordas(O, m, opcoes) {
    const { baixo, pos, giro } = opcoes;
    const inst = Natal.guitarra(O, { baixo });
    inst.grupo.position.set(...pos);
    inst.grupo.rotation.set(...giro);
    m.grupo.add(inst.grupo);
    m.instrumento = inst;
    const v = vetores(O.T);
    m.tocar = (som) => {
      const batida = Math.sin(som.compasso * Math.PI * (baixo ? 2 : 4)) * (baixo ? 0.05 : 0.1);
      const casa = 0.62 + 0.24 * Math.sin(Math.floor(som.compasso / 2) * 2.4);
      v.a.set(-0.02, batida, 0.17).applyEuler(inst.grupo.rotation).add(inst.grupo.position);
      v.b.set(0.24 + inst.comprimento * casa, -0.03, 0.02).applyEuler(inst.grupo.rotation).add(inst.grupo.position);
      m.direito.alcancar(v.od, v.a, v.pd, 0.6);
      m.esquerdo.alcancar(v.oe, v.b, v.pe, -1.3);
      inst.grupo.position.y = pos[1] + som.pulso * 0.02;
    };
  }

  function ema(O) {
    const perna = 0x8d8378;
    const pernas = [
      par(tubo([0.2, 0.66, 0], [0.2, 0.22, -0.1], 0.14, 0x978a7b, { raio2: 0.065, k: 0.06 })),
      par(tubo([0.2, 0.22, -0.1], [0.21, -0.36, 0.02], 0.055, perna, { k: 0.02, nitidez: 0.02 })),
      [-0.45, 0, 0.45].map((a) => par(tubo([0.21, -0.37, 0.03], [0.21 + Math.sin(a) * 0.24, -0.375, 0.03 + Math.cos(a) * 0.28], 0.045, perna, { raio2: 0.035, k: 0.03 }))),
    ];
    const r = sorteio(9);
    const cauda = Array.from({ length: 26 }, () => {
      const a = (r() - 0.5) * 1.9;
      return bola([Math.sin(a) * 0.42, 0.62 + r() * 0.34, -0.42 - Math.cos(a) * 0.12], [0.09, 0.2, 0.06], r() < 0.5 ? 0xa79a8a : 0x857a6c, { k: 0.04, giro: [0.75 + r() * 0.3, a, 0] });
    });
    const m = boneco(O, { formas: [moletom(MOLETOM), pernas, cauda], cabeca: cabecaEma(O), altura: 1.66, manga: MOLETOM, extras: [cordoes(O, NEON)] });
    m.elevacao = 0.41;
    musicoDeCordas(O, m, { baixo: false, pos: [-0.16, 0.98, 0.64], giro: [-0.12, 0.12, 0.36] });
    return m;
  }

  function veado(O) {
    const rabo = bola([0, 0.72, -0.56], [0.09, 0.13, 0.09], 0xf3e6d0, { k: 0.04 });
    const m = boneco(O, { formas: [moletom(MOLETOM), pernasEmPe(JEANS, 0x5a3520), rabo], cabeca: cabecaVeado(O), altura: 1.64, manga: MOLETOM, extras: [cordoes(O, NEON)] });
    musicoDeCordas(O, m, { baixo: true, pos: [-0.2, 0.96, 0.64], giro: [-0.12, 0.12, 0.42] });
    return m;
  }

  function gamba(O) {
    const m = boneco(O, {
      formas: [moletom(MOLETOM), pernasEmPe(JEANS, 0x5a3520)],
      cabeca: cabecaGamba(O), altura: 1.6, manga: MOLETOM,
      extras: [cordoes(O, NEON), O.malha(O.GEO.cano([[0, 0.7, -0.45], [0.2, 0.42, -0.85], [0.66, 0.34, -0.95], [0.95, 0.66, -0.8], [0.86, 0.98, -0.62], [0.66, 0.9, -0.6]], 0.055, 50, 10), O.MAT.fosco(0xe6a6a2, { roughness: 0.7 }))],
    });
    const teclado = Natal.teclado(O);
    teclado.grupo.position.set(0, 1.0, 0.98);
    teclado.grupo.rotation.x = 0.1;
    m.grupo.add(teclado.grupo);
    m.teclado = teclado;
    const v = vetores(O.T);
    const passeio = (c, d) => Math.sin(Math.floor(c) * 1.7 + d) * 0.3;
    m.tocar = (som) => {
      const c = som.compasso * 2;
      const t1 = Math.abs(Math.sin(c * Math.PI));
      const t2 = Math.abs(Math.cos(c * Math.PI));
      const x1 = lerp(passeio(c - 1, 0), passeio(c, 0), Math.min((c % 1) * 3, 1)) - 0.45;
      const x2 = lerp(passeio(c - 1, 2), passeio(c, 2), Math.min((c % 1) * 3, 1)) + 0.45;
      m.direito.alcancar(v.od, v.a.set(x1, 1.17 + t1 * 0.08, 0.98), v.pd, 0.2);
      m.esquerdo.alcancar(v.oe, v.b.set(x2, 1.17 + t2 * 0.08, 0.98), v.pe, -0.2);
      teclado.tocar((i) => {
        const x = -1.07 + (i + 0.5) * 0.0823;
        const perto = Math.max(1 - Math.abs(x - x1) * 9, 0) * (1 - t1) + Math.max(1 - Math.abs(x - x2) * 9, 0) * (1 - t2);
        return Math.min(Math.max(perto, som.teclas ? som.teclas(i) : 0), 1);
      });
    };
    return m;
  }

  function suspensorios({ GEO, malha }) {
    const tira = [[0.24, 1.62, 0.157], [0.255, 1.48, 0.296], [0.255, 1.36, 0.358], [0.25, 1.22, 0.4], [0.24, 1.08, 0.443], [0.225, 0.9, 0.483]];
    return [-1, 1].map((s) => malha(GEO.cano(tira.map(([x, y, z]) => [s * x, y, z]), 0.034, 30, 8), "preto"));
  }

  /* Capivaras de boina e de coque, para a dança do vovô e da vovó. */
  function avo(O, ela) {
    const roupa = ela ? 0xf2e8d8 : 0xf7f5ef;
    const m = boneco(O, {
      formas: [
        bola([0, 1.12, 0], [0.56, 0.6, 0.45], roupa),
        bola([0, 0.86, 0.02], [0.6, 0.46, 0.5], ela ? 0xc4161c : 0x3a4250, { k: 0.12, nitidez: 0.03 }),
        ela ? tubo([0, 0.8, 0], [0, 0.26, 0], 0.5, 0xc4161c, { raio2: 0.6, k: 0.1 }) : [],
        ela ? pintar(rosca([0, 0.2, 0], 0.62, 0.09, 0xfbf4e2, { nitidez: 0.02 })) : [],
        pernasEmPe(ela ? 0xb98446 : 0x3a4250, 0x15100d),
      ],
      cabeca: cabecaCapivara(O), altura: 1.58, manga: roupa, extras: ela ? [] : suspensorios(O),
    });
    const c = m.cabeca.grupo;
    c.remove(c.children[c.children.length - 1]);
    if (ela) {
      c.add(O.esculpida([
        bola([0, 0.86, -0.12], [0.5, 0.24, 0.46], 0xd8d5d0),
        bola([0, 1.16, -0.22], [0.24, 0.2, 0.24], 0xe4e1dc, { k: 0.04 }),
      ], "pelo", { h: 0.05, sombra: 0.2 }), oculosRedondos(O, { x: 0.36, y: 0.7, z: 0.5, raio: 0.15 }));
    } else {
      c.add(O.esculpida([
        bola([0, 0.98, -0.06], [0.56, 0.16, 0.52], 0x2a3550),
        bola([0, 0.93, 0.36], [0.36, 0.05, 0.22], 0x2a3550, { k: 0.05 }),
        bola([0, 1.12, -0.06], 0.05, 0x2a3550, { k: 0.03 }),
      ], "tecido", { h: 0.045, sombra: 0.16 }), O.esculpida([par(tubo([0.03, 0.44, 1.02], [0.24, 0.36, 0.94], 0.06, 0xe9e6e0, { raio2: 0.025 }))], "pelo", { h: 0.035, sombra: 0 }));
    }
    const v = vetores(O.T);
    m.tocar = () => {
      m.direito.alcancar(v.od, v.a.set(-0.42, ela ? 1.5 : 1.18, 0.86), v.pd, 0);
      m.esquerdo.alcancar(v.oe, v.b.set(0.86, 1.46, 0.82), v.pe, 0);
    };
    return m;
  }

  Natal.musicos = { capivara, tatu, ema, veado, gamba, vovo: (O) => avo(O, false), vovoh: (O) => avo(O, true) };
})();
