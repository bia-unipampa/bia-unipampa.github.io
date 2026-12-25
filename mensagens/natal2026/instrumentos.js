/* Instrumentos da banda: gaita, bateria, guitarra, baixo e teclado. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});
  const { lerp } = Natal.tempo;

  /* ================= gaita ================= */

  const DOBRAS = 16;

  function ladoDoTeclado({ GEO, malha, repetida, colocar, grupo }) {
    const g = grupo(
      malha(GEO.bloco(0.34, 1.02, 0.52, 0.09, 3), "vermelho"),
      malha(GEO.bloco(0.19, 0.84, 0.04, 0.02), "ouro", { pos: [0.03, 0, 0.25] }),
      malha(GEO.bloco(0.27, 1.0, 0.16, 0.05), "preto", { pos: [-0.27, 0, 0.14] }),
    );
    const fendas = repetida(GEO.bloco(0.13, 0.018, 0.02, 0.008, 1), "preto", 9, false);
    for (let i = 0; i < 9; i++) colocar(fendas, i, [0.03, -0.32 + i * 0.08, 0.268]);
    const brancas = repetida(GEO.bloco(0.25, 0.06, 0.08, 0.016, 1), "creme", 14);
    for (let i = 0; i < 14; i++) colocar(brancas, i, [-0.285, -0.429 + i * 0.066, 0.235]);
    const pretas = repetida(GEO.bloco(0.15, 0.034, 0.08, 0.012, 1), "preto", 10);
    let n = 0;
    for (let i = 0; i < 13; i++) {
      if (i % 7 !== 2 && i % 7 !== 6) colocar(pretas, n++, [-0.235, -0.396 + i * 0.066, 0.262]);
    }
    pretas.count = n;
    g.add(fendas, brancas, pretas);
    return g;
  }

  function ladoDosBaixos({ T, GEO, malha, repetida, colocar, grupo }) {
    const g = grupo(
      malha(GEO.bloco(0.3, 0.98, 0.5, 0.09, 3), "vermelho"),
      malha(GEO.bloco(0.2, 0.72, 0.03, 0.014), "creme", { pos: [0.01, 0.02, 0.247] }),
    );
    const botoes = repetida(new T.SphereGeometry(0.017, 10, 8), "preto", 36, false);
    for (let i = 0; i < 36; i++) colocar(botoes, i, [-0.05 + (i % 4) * 0.04, -0.28 + Math.floor(i / 4) * 0.075, 0.264]);
    g.add(botoes);
    return g;
  }

  Natal.gaita = (O) => {
    const { GEO, MAT, repetida, colocar, grupo } = O;
    const g = grupo();
    const teclas = ladoDoTeclado(O);
    const baixos = ladoDosBaixos(O);
    const fole = repetida(GEO.bloco(0.045, 0.94, 0.46, 0.02, 1), MAT.fosco(0x1b1618, { roughness: 0.55 }), DOBRAS);
    const frisos = repetida(GEO.bloco(0.02, 0.975, 0.49, 0.009, 1), "vermelho", DOBRAS);
    g.add(teclas, baixos, fole, frisos);

    /* k de 0 (fechada) a 1 (aberta em leque). Devolve onde fica a mão dos baixos. */
    function abrir(k) {
      const largura = lerp(0.42, 1.25, k);
      const curva = lerp(-0.03, -0.62, k);
      const passo = largura / DOBRAS;
      let x = -0.42 - largura * 0.22;
      let y = largura * 0.06;
      teclas.position.set(x - 0.16, y, 0);
      teclas.rotation.z = -curva * 0.16;
      for (let i = 0; i < DOBRAS; i++) {
        const giro = curva * ((i + 0.5) / DOBRAS - 0.16);
        colocar(fole, i, [x + passo * 0.25, y, 0], 1, [0, 0, giro]);
        colocar(frisos, i, [x + passo * 0.75, y, 0], 1, [0, 0, giro]);
        x += Math.cos(giro) * passo;
        y += Math.sin(giro) * passo;
      }
      fole.instanceMatrix.needsUpdate = true;
      frisos.instanceMatrix.needsUpdate = true;
      const fim = curva * 0.84;
      baixos.position.set(x + 0.14 * Math.cos(fim), y + 0.14 * Math.sin(fim), 0);
      baixos.rotation.z = fim;
      return { x: x + 0.3 * Math.cos(fim), y: y + 0.3 * Math.sin(fim), giro: fim };
    }

    abrir(0.4);
    return { grupo: g, abrir };
  };

  /* ================= bateria ================= */

  function tambor(O, raio, altura) {
    const { T, GEO, malha, grupo, repetida, colocar } = O;
    const g = grupo(malha(new T.CylinderGeometry(raio, raio, altura, 48, 1, true), "vermelho"));
    [-1, 1].forEach((s) => {
      g.add(malha(new T.TorusGeometry(raio + 0.008, 0.022, 10, 56), "metal", { pos: [0, (s * altura) / 2, 0], giro: [Math.PI / 2, 0, 0] }));
      g.add(malha(new T.CircleGeometry(raio, 48), "creme", { pos: [0, s * (altura / 2 - 0.004), 0], giro: [(-s * Math.PI) / 2, 0, 0] }));
    });
    const garras = repetida(GEO.bloco(0.04, altura * 0.62, 0.04, 0.015, 1), "metal", 8, false);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      colocar(garras, i, [Math.sin(a) * (raio + 0.018), 0, Math.cos(a) * (raio + 0.018)], 1, [0, a, 0]);
    }
    g.add(garras);
    return g;
  }

  function prato(O, raio, altura, giro) {
    const { T, GEO, malha, grupo } = O;
    const perfil = [[0, 0.05], [raio * 0.16, 0.045], [raio * 0.22, 0.012], [raio * 0.6, -0.005], [raio, -0.03]];
    const disco = malha(GEO.torno(perfil, 56), "prato");
    const pivo = grupo(disco, malha(new T.SphereGeometry(0.03, 12, 8), "metal", { pos: [0, 0.07, 0] }));
    pivo.position.y = altura;
    pivo.rotation.set(...giro);
    const g = grupo(pivo, malha(new T.CylinderGeometry(0.018, 0.022, altura, 10), "metal", { pos: [0, altura / 2, 0] }));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      g.add(malha(new T.CylinderGeometry(0.014, 0.014, 0.5, 8), "metal", {
        pos: [Math.sin(a) * 0.17, 0.16, Math.cos(a) * 0.17], giro: [Math.cos(a) * -0.85, 0, Math.sin(a) * 0.85],
      }));
    }
    return { grupo: g, disco: pivo, base: giro };
  }

  /* Pele do bumbo com o nome do curso. */
  function peleDoBumbo({ TEX }) {
    return TEX.tela(512, 512, (x, w, h) => {
      x.fillStyle = "#fbf4e2";
      x.fillRect(0, 0, w, h);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = "#c4161c";
      x.font = '210px "Lobster", cursive';
      x.fillText("BIA", w / 2, h / 2 - 14);
      x.fillStyle = "#0f4a26";
      x.font = '700 42px "Manrope", sans-serif';
      x.fillText("UNIPAMPA", w / 2, h / 2 + 122);
    });
  }

  Natal.bateria = (O) => {
    const { T, MAT, malha, grupo } = O;
    const bumbo = tambor(O, 0.66, 0.56);
    bumbo.rotation.x = Math.PI / 2;
    bumbo.position.set(0, 0.68, 0);
    const pele = malha(new T.CircleGeometry(0.645, 56), new T.MeshPhysicalMaterial({ map: peleDoBumbo(O), roughness: 0.45, clearcoat: 0.4 }), { pos: [0, 0.68, 0.286], sombra: false });
    const aro = malha(new T.TorusGeometry(0.67, 0.035, 12, 64), "vermelho", { pos: [0, 0.68, 0.29] });
    const tons = [-0.36, 0.36].map((x) => {
      const t = tambor(O, 0.29, 0.32);
      t.position.set(x, 1.53, -0.02);
      t.rotation.set(-0.32, 0, -x * 0.35);
      return t;
    });
    const caixaClara = tambor(O, 0.33, 0.2);
    caixaClara.position.set(-0.98, 0.98, -0.22);
    caixaClara.rotation.x = -0.12;
    const surdo = tambor(O, 0.38, 0.56);
    surdo.position.set(1.06, 0.62, -0.12);
    const pes = [-0.98, 1.06].flatMap((x) => [0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      const r = x < 0 ? 0.2 : 0.4;
      return malha(new T.CylinderGeometry(0.014, 0.014, 0.9, 8), "metal", { pos: [x + Math.sin(a) * r, 0.45, (x < 0 ? -0.22 : -0.12) + Math.cos(a) * r] });
    }));
    const pratos = [prato(O, 0.52, 2.02, [0.22, 0, 0.2]), prato(O, 0.56, 1.92, [0.24, 0, -0.22]), prato(O, 0.34, 1.32, [0, 0, 0])];
    pratos[0].grupo.position.set(-1.12, 0, 0.12);
    pratos[1].grupo.position.set(1.2, 0, 0.1);
    pratos[2].grupo.position.set(-1.58, 0, -0.26);
    const sela = malha(new T.CylinderGeometry(0.02, 0.02, 0.5, 8), MAT.metal, { pos: [0, 1.42, -0.02] });
    const g = grupo(bumbo, pele, aro, ...tons, caixaClara, surdo, ...pes, ...pratos.map((p) => p.grupo), sela);
    return { grupo: g, bumbo, pele, pratos };
  };

  /* ================= guitarra e baixo ================= */

  const CORPO = [
    [0.27, 0.06], [0.31, 0.16], [0.46, 0.29], [0.41, 0.36], [0.24, 0.31], [0.05, 0.24], [-0.13, 0.29], [-0.34, 0.37],
    [-0.51, 0.22], [-0.55, 0], [-0.51, -0.21], [-0.35, -0.35], [-0.13, -0.3], [0.04, -0.23], [0.2, -0.28], [0.35, -0.31],
    [0.4, -0.24], [0.31, -0.13], [0.27, -0.06],
  ];
  const ESCUDO = [
    [0.27, 0.07], [0.3, 0.17], [0.37, 0.27], [0.24, 0.25], [0.05, 0.17], [-0.12, 0.12], [-0.26, 0.05], [-0.24, -0.06],
    [-0.33, -0.2], [-0.2, -0.26], [0.02, -0.18], [0.2, -0.22], [0.33, -0.25], [0.28, -0.13], [0.27, -0.06],
  ];
  const MAO = [[0, 0.05], [0.1, 0.09], [0.24, 0.11], [0.34, 0.15], [0.38, 0.09], [0.33, 0.02], [0.2, -0.02], [0.06, -0.06], [0, -0.05]];

  function recorte(T, pontos, prof, chanfro, escala = 1) {
    const curva = new T.CatmullRomCurve3(pontos.map(([x, y]) => new T.Vector3(x * escala, y * escala, 0)), true, "catmullrom", 0.5);
    const forma = new T.Shape(curva.getPoints(90).slice(0, -1).map((p) => new T.Vector2(p.x, p.y)));
    return new T.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: chanfro > 0, bevelThickness: chanfro, bevelSize: chanfro * 0.8, bevelSegments: 4 });
  }

  function criarBraco(O, comprimento, cordas) {
    const { T, GEO, MAT, malha, grupo, repetida, colocar } = O;
    const claro = MAT.fosco(0xe0b070, { roughness: 0.5 });
    const g = grupo(
      malha(GEO.bloco(comprimento, 0.1, 0.06, 0.025), claro, { pos: [comprimento / 2, 0, 0] }),
      malha(GEO.bloco(comprimento, 0.092, 0.02, 0.008, 1), MAT.fosco(0x3a2418, { roughness: 0.5 }), { pos: [comprimento / 2, 0, 0.034] }),
    );
    const mao = malha(recorte(T, MAO, 0.035, 0.008), claro, { pos: [comprimento - 0.02, 0, -0.03] });
    const trastes = repetida(GEO.bloco(0.008, 0.09, 0.012, 0.003, 1), "metal", 13, false);
    for (let i = 0; i < 13; i++) colocar(trastes, i, [comprimento * (1 - 0.94 ** i) * 1.45 + 0.02, 0, 0.044]);
    const tarraxas = repetida(new T.CylinderGeometry(0.018, 0.018, 0.05, 10), "metal", cordas, false);
    for (let i = 0; i < cordas; i++) colocar(tarraxas, i, [comprimento + 0.04 + (i * 0.26) / cordas, 0.075 + (i * 0.05) / cordas, 0.03], 1, [Math.PI / 2, 0, 0]);
    g.add(mao, trastes, tarraxas);
    return g;
  }

  Natal.guitarra = (O, { baixo = false } = {}) => {
    const { T, GEO, MAT, malha, grupo, repetida, colocar } = O;
    const escala = baixo ? 1.12 : 1;
    const comprimento = baixo ? 1.32 : 1.02;
    const cordas = baixo ? 4 : 6;
    const corpo = malha(recorte(T, CORPO, 0.08, 0.035, escala), "vermelho", { pos: [0, 0, -0.04] });
    const escudo = malha(recorte(T, ESCUDO, 0.012, 0.004, escala), baixo ? "preto" : "branco", { pos: [0, 0, 0.076] });
    const braco = criarBraco(O, comprimento, cordas);
    braco.position.set(0.24 * escala, 0, 0.075);
    const g = grupo(corpo, escudo, braco);
    const captadores = baixo ? [0.02] : [0.14, 0, -0.14];
    captadores.forEach((x) => g.add(malha(GEO.bloco(0.05, 0.17, 0.03, 0.012), "creme", { pos: [x, 0, 0.1], sombra: false })));
    g.add(malha(GEO.bloco(0.08, 0.2, 0.035, 0.012), "metal", { pos: [-0.27 * escala, 0, 0.098] }));
    [[-0.24, -0.16], [-0.13, -0.2]].forEach(([x, y]) => {
      g.add(malha(new T.CylinderGeometry(0.03, 0.034, 0.035, 18), baixo ? "metal" : "branco", { pos: [x, y, 0.11], giro: [Math.PI / 2, 0, 0], sombra: false }));
    });
    const total = 0.27 * escala + 0.24 * escala + comprimento;
    const fios = repetida(new T.BoxGeometry(total, baixo ? 0.008 : 0.005, 0.004), MAT.metal, cordas, false);
    for (let i = 0; i < cordas; i++) colocar(fios, i, [-0.27 * escala + total / 2, (i - (cordas - 1) / 2) * (0.072 / (cordas - 1)), 0.128]);
    g.add(fios);
    return { grupo: g, comprimento, escala };
  };

  /* ================= teclado ================= */

  const TECLAS = 26;

  Natal.teclado = (O) => {
    const { T, COR, GEO, MAT, malha, grupo, repetida, colocar } = O;
    const largura = 2.3;
    const passo = (largura - 0.16) / TECLAS;
    const g = grupo(
      malha(GEO.bloco(largura, 0.17, 0.66, 0.06, 3), "vermelho"),
      malha(GEO.bloco(largura - 0.14, 0.03, 0.22, 0.012), "preto", { pos: [0, 0.085, -0.17] }),
    );
    const matTecla = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 0.7 });
    const brancas = repetida(GEO.bloco(passo * 0.92, 0.06, 0.36, 0.012, 1), matTecla, TECLAS);
    const pretas = repetida(GEO.bloco(passo * 0.52, 0.06, 0.2, 0.012, 1), "preto", TECLAS, false);
    const botoes = repetida(new T.CylinderGeometry(0.026, 0.03, 0.04, 14), "metal", 9, false);
    for (let i = 0; i < 9; i++) colocar(botoes, i, [-0.9 + i * 0.225, 0.115, -0.17]);
    g.add(brancas, pretas, botoes);
    const pes = grupo();
    [-0.72, 0.72].forEach((x) => [-1, 1].forEach((s) => {
      pes.add(malha(new T.CylinderGeometry(0.03, 0.03, 1.22, 12), MAT.metal, { pos: [x, -0.56, 0], giro: [s * 0.42, 0, 0] }));
    }));
    g.add(pes);

    const acesa = new T.Color(COR.ouro);
    const apagada = new T.Color(0xfbf8f0);
    const cor = new T.Color();
    /* forca(i) devolve de 0 a 1 quanto a tecla i está pressionada. */
    function tocar(forca) {
      let n = 0;
      for (let i = 0; i < TECLAS; i++) {
        const k = forca(i);
        const x = -largura / 2 + 0.08 + passo * (i + 0.5);
        colocar(brancas, i, [x, 0.085 - k * 0.022, 0.13]);
        brancas.setColorAt(i, cor.lerpColors(apagada, acesa, k));
        if (i % 7 !== 2 && i % 7 !== 6 && i < TECLAS - 1) colocar(pretas, n++, [x + passo / 2, 0.115, 0.055]);
      }
      pretas.count = n;
      brancas.instanceMatrix.needsUpdate = true;
      brancas.instanceColor.needsUpdate = true;
    }

    tocar(() => 0);
    return { grupo: g, tocar, teclas: TECLAS, largura };
  };
})();
