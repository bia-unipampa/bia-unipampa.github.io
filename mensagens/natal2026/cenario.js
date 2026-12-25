/* Cenário: o campo, o galpão, o letreiro, a árvore em forma de rede neural,
   a mesa posta, o povo de madeira, o presente e o globo que guarda tudo.
   Cada peça devolve um grupo e, quando se mexe, uma função que calcula o
   próprio estado a partir do instante da música. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});
  const { limitar, fase, saida, suave, lerp, elastico, quique, sorteio } = Natal.tempo;
  const RAIO = 9.6;

  /* ================= campo ================= */

  function campo(O) {
    const { T, GEO, MAT, malha, grupo, repetida, colocar } = O;
    const verde = MAT.fosco(0x5f9f3c, { roughness: 0.95 });
    const disco = malha(GEO.torno([[0, -0.5], [RAIO - 0.1, -0.5], [RAIO, -0.4], [RAIO, -0.16], [RAIO - 0.12, -0.05], [RAIO - 0.6, 0], [0, 0]], 120), verde);
    const terreiro = malha(new T.CircleGeometry(2.7, 64), MAT.fosco(0xdcb886, { roughness: 1 }), { pos: [-2.1, 0.008, 4.7], giro: [-Math.PI / 2, 0, 0] });
    const g = grupo(disco, terreiro);
    const r = sorteio(21);

    const tufos = repetida(new T.ConeGeometry(0.04, 0.17, 4).translate(0, 0.08, 0), MAT.fosco(0xffffff, { roughness: 1 }), 1100);
    const cor = new T.Color();
    let n = 0;
    for (let i = 0; i < 6000 && n < 1100; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * (RAIO - 0.5);
      const [x, z] = [Math.sin(a) * d, Math.cos(a) * d];
      const noGalpao = Math.abs(x) < 6.5 && z > -5 && z < 1.7;
      const noTerreiro = Math.hypot(x + 2.1, z - 4.7) < 2.75;
      if (noGalpao || noTerreiro) continue;
      colocar(tufos, n, [x, -0.01, z], 0.5 + r() * 0.8, [(r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7]);
      tufos.setColorAt(n++, cor.setHSL(0.26 + r() * 0.06, 0.45 + r() * 0.2, 0.28 + r() * 0.16));
    }
    tufos.count = n;
    g.add(tufos);

    [[-6.2, -5.6, 2.6, 1.15], [-2.4, -7.5, 3.0, 1.5], [2.6, -7.6, 2.7, 1.2], [6.4, -5.7, 2.4, 1.4]].forEach(([x, z, w, h], i) => {
      const morro = malha(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), MAT.fosco([0x6dab45, 0x548f36, 0x64a340, 0x5a9839][i], { roughness: 0.95 }), { pos: [x, -0.05, z], escala: [w, h, w * 0.62] });
      morro.rotation.y = Math.atan2(x, z);
      g.add(morro);
    });
    g.add(cerca(O));
    return { grupo: g };
  }

  function cerca(O) {
    const { GEO, repetida, colocar, grupo } = O;
    const postes = repetida(GEO.bloco(0.13, 0.95, 0.13, 0.03, 1), "couro", 26);
    const varas = repetida(GEO.bloco(1.04, 0.09, 0.05, 0.02, 1), "couro", 52);
    let v = 0;
    let p = 0;
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 9; i++) {
        const a = s * (1.02 + i * 0.112);
        const [x, z] = [Math.sin(a) * (RAIO - 0.45), Math.cos(a) * (RAIO - 0.45)];
        colocar(postes, p++, [x, 0.42, z], 1, [0, a, 0]);
        if (i === 8) continue;
        const b = a + s * 0.056;
        [0.35, 0.68].forEach((y) => colocar(varas, v++, [Math.sin(b) * (RAIO - 0.45), y, Math.cos(b) * (RAIO - 0.45)], 1, [0, b, 0]));
      }
    });
    postes.count = p;
    varas.count = v;
    return grupo(postes, varas);
  }

  /* ================= galpão ================= */

  const PERFIL = [[5.9, 0], [5.9, 3.5], [4.0, 5.55], [0, 6.95]];
  const TESOURAS = [-4.45, -2.55, -0.65, 1.25];

  const alturaDoPerfil = (x) => {
    const a = Math.abs(x);
    for (let i = 1; i < PERFIL.length - 1; i++) {
      const [x0, y0] = PERFIL[i];
      const [x1, y1] = PERFIL[i + 1];
      if (a <= x0 && a >= x1) return lerp(y0, y1, (x0 - a) / (x0 - x1));
    }
    return PERFIL[1][1];
  };

  function viga(O, mat, [x0, y0], [x1, y1], largura = 0.2) {
    const c = Math.hypot(x1 - x0, y1 - y0);
    return O.malha(O.GEO.bloco(largura, c + largura * 0.6, largura, 0.035, 1), mat, {
      pos: [(x0 + x1) / 2, (y0 + y1) / 2, 0], giro: [0, 0, Math.atan2(x0 - x1, y1 - y0)],
    });
  }

  function tesoura(O, mat) {
    const g = O.grupo();
    [-1, 1].forEach((s) => {
      for (let i = 0; i < PERFIL.length - 1; i++) {
        g.add(viga(O, mat, [s * PERFIL[i][0], PERFIL[i][1]], [s * PERFIL[i + 1][0], PERFIL[i + 1][1]]));
      }
    });
    g.add(viga(O, mat, [-4.05, 5.5], [4.05, 5.5], 0.16));
    return g;
  }

  /* Pontos igualmente espaçados ao longo do contorno do telhado. */
  function contornoDoTelhado(passo) {
    const lado = [];
    for (let i = 1; i < PERFIL.length - 1; i++) {
      const [x0, y0] = PERFIL[i];
      const [x1, y1] = PERFIL[i + 1];
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / passo);
      for (let k = 0; k < n; k++) lado.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]);
    }
    return [...lado, PERFIL[3], ...lado.slice().reverse().map(([x, y]) => [-x, y])];
  }

  /* Cordão de luzes com barriga entre os pontos de apoio. */
  function pontosDoCordao(apoios, barriga, porVao) {
    const pts = [];
    for (let i = 0; i < apoios.length - 1; i++) {
      for (let k = 0; k < porVao; k++) {
        const u = k / porVao;
        const [a, b] = [apoios[i], apoios[i + 1]];
        pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * barriga, lerp(a[2], b[2], u)]);
      }
    }
    pts.push(apoios[apoios.length - 1]);
    return pts;
  }

  function festao(O, pontos) {
    const { T, MAT, repetida, colocar, grupo } = O;
    const r = sorteio(33);
    const folhas = repetida(new T.ConeGeometry(0.05, 0.3, 5).translate(0, 0.13, 0), MAT.fosco(0xffffff, { roughness: 0.8 }), pontos.length * 9);
    const bolas = repetida(new T.SphereGeometry(0.095, 18, 14), "vermelho", Math.ceil(pontos.length / 4));
    const cor = new T.Color();
    let n = 0;
    pontos.forEach(([x, y, z], i) => {
      for (let k = 0; k < 9; k++) {
        colocar(folhas, n, [x, y, z], 0.8 + r() * 0.5, [r() * 6.28, r() * 6.28, r() * 6.28]);
        folhas.setColorAt(n++, cor.setHSL(0.36 + r() * 0.04, 0.55, 0.16 + r() * 0.13));
      }
      if (i % 4 === 0) colocar(bolas, i / 4, [x, y - 0.12, z + 0.1]);
    });
    return grupo(folhas, bolas);
  }

  function luzinhas(O, pontos) {
    const { T, repetida, colocar, TEX, grupo } = O;
    const mat = new T.MeshStandardMaterial({ color: 0xffdf9a, emissive: 0xffb43a, emissiveIntensity: 1, roughness: 0.4 });
    const inst = repetida(new T.SphereGeometry(0.062, 12, 10), mat, pontos.length, false);
    pontos.forEach((p, i) => colocar(inst, i, p));
    const geo = new T.BufferGeometry().setFromPoints(pontos.map((p) => new T.Vector3(...p)));
    const halos = new T.Points(geo, new T.PointsMaterial({ map: TEX.brilho, color: 0xffb84a, size: 0.62, transparent: true, opacity: 0.55, depthWrite: false }));
    return { grupo: grupo(inst, halos), mat, halos: halos.material };
  }

  function paredeDoFundo(O) {
    const { T, GEO, MAT, TEX, repetida, colocar } = O;
    const n = 30;
    const largura = (PERFIL[0][0] * 2 - 0.1) / n;
    const mat = MAT.fosco(0xffffff, { roughness: 0.8, map: TEX.veios(3) });
    const tabuas = repetida(GEO.bloco(largura * 0.998, 1, 0.09, 0.02, 1).translate(0, 0.5, 0), mat, n);
    const r = sorteio(8);
    const cor = new T.Color();
    for (let i = 0; i < n; i++) tabuas.setColorAt(i, cor.setHSL(0.055 + r() * 0.015, 0.52 + r() * 0.1, 0.27 + r() * 0.09));
    const x = (i) => -PERFIL[0][0] + 0.05 + largura * (i + 0.5);
    return {
      malha: tabuas,
      erguer: (t, t0) => {
        for (let i = 0; i < n; i++) {
          const k = saida(fase(t, t0 + Math.abs(i - n / 2) * 0.035, 0.7));
          colocar(tabuas, i, [x(i), 0, -4.5], [1, Math.max(k * (alturaDoPerfil(x(i)) - 0.08), 0.001), 1]);
        }
        tabuas.instanceMatrix.needsUpdate = true;
      },
    };
  }

  function assoalho(O) {
    const { T, GEO, MAT, TEX, repetida, colocar } = O;
    const n = 22;
    const mat = MAT.fosco(0xffffff, { roughness: 0.7, map: TEX.veios(12) });
    const w = 11.9 / n;
    const inst = repetida(GEO.bloco(w * 0.97, 0.14, 6.1, 0.025, 1), mat, n);
    const r = sorteio(4);
    const cor = new T.Color();
    for (let i = 0; i < n; i++) {
      colocar(inst, i, [-5.95 + w * (i + 0.5), 0.07, -1.6]);
      inst.setColorAt(i, cor.setHSL(0.075 + r() * 0.015, 0.42, 0.5 + r() * 0.1));
    }
    return inst;
  }

  function janela(O) {
    const { T, GEO, TEX, malha, grupo } = O;
    const noite = TEX.tela(256, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0b1c46");
      g.addColorStop(1, "#2f5fa8");
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      const r = sorteio(2);
      for (let i = 0; i < 60; i++) {
        x.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`;
        x.beginPath();
        x.arc(r() * w, r() * h * 0.85, 0.8 + r() * 1.8, 0, 7);
        x.fill();
      }
      x.fillStyle = "#17341c";
      x.beginPath();
      x.ellipse(w * 0.3, h * 1.08, w * 0.6, h * 0.28, 0, 0, 7);
      x.ellipse(w * 0.9, h * 1.1, w * 0.5, h * 0.24, 0, 0, 7);
      x.fill();
    });
    const g = grupo(malha(new T.PlaneGeometry(1.7, 1.5), new T.MeshBasicMaterial({ map: noite }), { sombra: false }));
    [[0, 0.8, 2.0, 0.14], [0, -0.8, 2.0, 0.14], [0, 0, 1.7, 0.07]].forEach(([x, y, w, h]) => g.add(malha(GEO.bloco(w, h, 0.12, 0.03, 1), "couro", { pos: [x, y, 0.03] })));
    [[-0.92, 0, 0.14], [0.92, 0, 0.14], [0, 0, 0.07]].forEach(([x, y, w]) => g.add(malha(GEO.bloco(w, 1.6, 0.12, 0.03, 1), "couro", { pos: [x, y, 0.03] })));
    return g;
  }

  function galpao(O) {
    const { MAT, TEX, grupo, GEO, malha } = O;
    const madeira = MAT.fosco(0x8a5128, { roughness: 0.75, map: TEX.veios(17) });
    const tesouras = TESOURAS.map((z) => {
      const g = tesoura(O, madeira);
      g.position.z = z;
      return g;
    });
    const parede = paredeDoFundo(O);
    const piso = assoalho(O);
    const tercas = grupo();
    [[-5.9, 3.5], [-4, 5.55], [0, 6.95], [4, 5.55], [5.9, 3.5]].forEach(([x, y]) => {
      tercas.add(malha(GEO.bloco(0.17, 0.17, 6.1, 0.03, 1), madeira, { pos: [x, y, -1.6] }));
    });
    const frente = 1.42;
    const apoios = [[-5.9, 3.5, frente], [-4, 5.55, frente], [0, 6.95, frente], [4, 5.55, frente], [5.9, 3.5, frente]];
    const enfeite = festao(O, contornoDoTelhado(0.16).map(([x, y]) => [x, y, frente - 0.03]));
    const cordoes = [
      luzinhas(O, pontosDoCordao(apoios, 0.42, 9).map(([x, y, z]) => [x, y - 0.14, z + 0.08])),
      luzinhas(O, pontosDoCordao([[-5.7, 3.3, -4.3], [-2.9, 3.75, -4.3], [0, 3.3, -4.3], [2.9, 3.75, -4.3], [5.7, 3.3, -4.3]], 0.34, 10)),
      luzinhas(O, pontosDoCordao([[-5.8, 3.5, 1.2], [0, 5.3, -1.4], [5.8, 3.5, 1.2]], 0.7, 14)),
    ];
    const vidros = [-3.4, 3.4].map((x) => {
      const j = janela(O);
      j.position.set(x, 2.35, -4.41);
      return j;
    });
    const g = grupo(piso, parede.malha, ...tesouras, tercas, enfeite, ...cordoes.map((c) => c.grupo), ...vidros);

    /* O galpão fica de pé: parede, tesouras e terças sobem no compasso do bumbo. */
    function erguer(t, t0) {
      const pisoK = saida(fase(t, t0 - 1.3, 0.8));
      piso.visible = pisoK > 0;
      piso.scale.set(1, 1, Math.max(pisoK, 0.001));
      parede.erguer(t, t0);
      parede.malha.visible = t > t0;
      tesouras.forEach((x, i) => {
        const k = fase(t, t0 + 0.42 + i * 0.4286, 0.75);
        x.visible = k > 0;
        x.rotation.x = -(1 - quique(k)) * 1.52;
      });
      const kt = fase(t, t0 + 2.15, 0.6);
      tercas.visible = kt > 0;
      tercas.position.y = (1 - quique(kt)) * 5;
      const ke = fase(t, t0 + 2.5, 0.7);
      [enfeite, ...cordoes.map((c) => c.grupo)].forEach((x) => {
        x.visible = ke > 0.02;
        x.scale.setScalar(lerp(0.9, 1, elastico(ke)));
      });
      vidros.forEach((x, i) => {
        const k = elastico(fase(t, t0 + 1.0 + i * 0.2, 0.7));
        x.visible = k > 0;
        x.scale.setScalar(Math.max(k, 0.001));
      });
    }

    return { grupo: g, erguer, cordoes };
  }

  /* ================= letreiro ================= */

  /* Contornos de "Feliz Natal" na fonte Lobster (SIL Open Font License 1.1). */
  const LETRAS = [
    "M23.2 66.8Q16.9 66.6 13.6 62Q10.2 57.4 10.2 46.1Q10.2 42.4 10.9 41Q11.6 39.5 11.6 39.3Q6.2 39.3 3.6 41.6Q0.9 43.8 0.9 49Q0.9 56.1 4.4 62Q7.9 67.8 15.6 71.4Q23.2 75 35 75Q37.4 75 41.4 74.5Q48.6 73.8 51.6 73.8Q56.9 73.8 60.6 75Q60.3 74.1 59.5 71.1Q58.7 68 56.7 65.8Q54.6 63.7 51.1 63Q45.2 63 37.1 64.9L32.9 45H47.5L45.9 37.6H31.3L23.2 0H8.8Z",
    "M44.6 15.3Q44.6 22.2 47.3 30.5Q50 38.8 56.1 44.9Q62.2 50.9 71.6 50.9Q82.6 50.9 82.6 41.3Q82.6 35.7 79.4 31Q76.2 26.3 70.9 23.5Q65.6 20.6 59.6 20.2Q59.4 17.2 59.4 16.2Q59.4 11.3 61.1 9.6Q62.8 7.8 66.6 7.8Q72 7.8 75.9 10.3Q79.7 12.8 84.3 17.9H87.7Q76.6 -0.6 60.2 -0.6Q52.8 -0.6 48.7 3.2Q44.6 7.1 44.6 15.3ZM74.9 41.5Q74.9 45.6 72.4 45.6Q68.8 45.6 65.4 39.3Q61.9 33 60.4 25Q64.1 25.2 67.5 27.6Q70.8 30 72.9 33.7Q74.9 37.4 74.9 41.5Z",
    "M83.5 11.4Q83.5 13.9 84.3 17.9L95 68L109.8 70L98.3 16Q97.9 14.5 97.9 12.8Q97.9 10.8 98.9 9.9Q99.8 9.1 102 9.1Q104.9 9.1 107.4 11.6Q109.9 14 111 17.9H115.2Q111.5 7.1 105.7 3.2Q99.9 -0.6 94.2 -0.6Q89.4 -0.6 86.5 2.4Q83.5 5.4 83.5 11.4Z",
    "M119.8 63.3Q119.8 66.6 122.1 69Q124.4 71.3 127.7 71.3Q131 71.3 133.3 69Q135.7 66.6 135.7 63.3Q135.7 60 133.3 57.7Q131 55.4 127.7 55.4Q124.4 55.4 122.1 57.7Q119.8 60 119.8 63.3ZM110.2 11.4Q110.2 13.9 111 17.9L117.8 50H132.2L125 16Q124.6 14.5 124.6 12.8Q124.6 10.8 125.5 9.9Q126.5 9.1 128.7 9.1Q130.5 9.1 131.9 9.7Q131.5 4.7 128.3 2Q125.2 -0.6 120.9 -0.6Q116.1 -0.6 113.2 2.4Q110.2 5.4 110.2 11.4ZM157.4 44.6H151.8Q149 44.6 147.7 44.3Q146.3 44 146.3 43Q146.3 42.8 146.9 42.6Q147.4 42.3 147.4 40.8Q147.4 38.2 145.8 36.9Q144.2 35.5 142 35.5Q140.1 35.5 138.8 36.7Q137.4 37.8 137.4 39.9Q137.4 42 138.9 44.4Q140.3 46.8 142.9 48.4Q145.6 50 149 50H174.7L150.2 7.7Q150.8 7.7 152.4 7.5Q155.8 7.1 157.8 7.1Q162.1 7.1 162.5 9.1Q161.6 9.2 161.1 9.8Q160.6 10.3 160.6 11.2Q160.6 12.8 162.1 14.2Q163.6 15.5 166.2 15.5Q168.4 15.5 169.5 14.2Q170.6 12.9 170.6 10.7Q170.6 8.3 169.1 5.8Q167.6 3.3 164.8 1.7Q162 0 158.4 0H131.9Z",
    "M220.7 68.5Q213.9 66.1 210.4 61Q206.8 55.8 206.8 48.5Q206.8 45.3 207.5 42.7Q208.2 40 209.5 38.3Q203.1 38.3 200.1 41Q197 43.6 197 49.1Q197 56.1 201.1 62.2Q205.2 68.2 212.2 71.8Q219.2 75.4 227.4 75.4Q229.7 75.4 231.4 75.1Q233.1 74.8 235.3 74L247.3 20.5L258.5 74.8H268.2L251.9 0H238.1L226.5 49.6L215.1 0H205.6Z",
    "M261.9 15.5Q261.9 22.9 264.9 31.1Q267.8 39.2 273.6 44.9Q279.5 50.5 287.6 50.5Q291.7 50.5 293.7 49.1Q295.7 47.7 295.7 45.4V44.7L296.8 50H311.2L304 16Q303.6 14.5 303.6 12.8Q303.6 8.5 307.7 8.5Q310.5 8.5 312.6 11.1Q314.6 13.7 315.8 17.9H320Q316.3 7.1 310.9 3.2Q305.4 -0.6 299.9 -0.6Q295.7 -0.6 293.1 1.8Q290.6 4.1 290.1 8.6Q287.2 4.5 283.6 1.9Q280.1 -0.6 275.2 -0.6Q269.5 -0.6 265.7 3.3Q261.9 7.2 261.9 15.5ZM290 17.9 294.8 40.5Q294.8 41.8 293.8 43.1Q292.8 44.3 290.7 44.3Q286.7 44.3 283.5 39.7Q280.3 35 278.5 28.5Q276.7 21.9 276.7 16.9Q276.7 11.9 278.1 10.5Q279.6 9.1 281.7 9.1Q284.2 9.1 286.6 11.4Q289.1 13.8 290 17.9Z",
    "M315 11.4Q315 13.9 315.8 17.9L321.8 46H318.5L319.3 50H322.6L325.6 63.8L340.4 65.8L337 50H343L342.2 46H336.2L329.8 16Q329.4 14.5 329.4 12.8Q329.4 10.8 330.4 9.9Q331.3 9.1 333.5 9.1Q336.4 9.1 338.9 11.6Q341.4 14 342.5 17.9H346.7Q343 7.1 337.2 3.2Q331.4 -0.6 325.7 -0.6Q320.9 -0.6 318 2.4Q315 5.4 315 11.4Z",
    "M341.2 15.5Q341.2 22.9 344.1 31.1Q347.1 39.2 353 44.9Q358.8 50.5 366.9 50.5Q371 50.5 373 49.1Q375 47.7 375 45.4V44.7L376.1 50H390.5L383.3 16Q382.9 14.5 382.9 12.8Q382.9 8.5 387 8.5Q389.8 8.5 391.9 11.1Q393.9 13.7 395.1 17.9H399.3Q395.6 7.1 390.1 3.2Q384.7 -0.6 379.2 -0.6Q375 -0.6 372.4 1.8Q369.9 4.1 369.4 8.6Q366.5 4.5 362.9 1.9Q359.4 -0.6 354.5 -0.6Q348.8 -0.6 345 3.3Q341.2 7.2 341.2 15.5ZM369.3 17.9 374.1 40.5Q374.1 41.8 373.1 43.1Q372.1 44.3 370 44.3Q366 44.3 362.8 39.7Q359.6 35 357.8 28.5Q356 21.9 356 16.9Q356 11.9 357.4 10.5Q358.9 9.1 361 9.1Q363.5 9.1 365.9 11.4Q368.4 13.8 369.3 17.9Z",
    "M394.1 11.6Q394.1 14.1 394.9 18.1L405.6 68.2L420.4 70.2L408.9 16.2Q408.5 14.7 408.5 13.3Q408.5 9.3 412.6 9.3Q414.4 9.3 415.8 9.9Q415.4 4.9 412.2 2.2Q409.1 -0.6 404.8 -0.6Q400 -0.6 397.1 2.5Q394.1 5.5 394.1 11.6Z",
  ];

  function lerCaminho(T, d) {
    const forma = new T.ShapePath();
    const numeros = (s) => (s.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    let [x, y] = [0, 0];
    (d.match(/[MLHVQZ][^MLHVQZ]*/g) || []).forEach((cmd) => {
      const n = numeros(cmd);
      const passos = {
        M: () => forma.moveTo((x = n[0]), (y = n[1])),
        L: () => forma.lineTo((x = n[0]), (y = n[1])),
        H: () => forma.lineTo((x = n[0]), y),
        V: () => forma.lineTo(x, (y = n[0])),
        Q: () => {
          for (let i = 0; i < n.length; i += 4) forma.quadraticCurveTo(n[i], n[i + 1], (x = n[i + 2]), (y = n[i + 3]));
        },
        Z: () => {},
      };
      passos[cmd[0]]();
    });
    return forma.toShapes(false);
  }

  async function letreiro(O) {
    const { T, MAT, malha, grupo, halo } = O;
    const frente = MAT.laca(0xc4161c, { emissive: 0xff2a1a, emissiveIntensity: 0 });
    const lado = MAT.laca(0xf0b52f, { metalness: 0.5 });
    const clarao = halo(0xff8a3a, 1, 0);
    clarao.scale.set(12, 4.6, 1);
    clarao.position.set(0, 0.5, -0.4);
    const g = grupo(clarao);
    const escala = 0.0145;
    const letras = [];
    for (const d of LETRAS) {
      await O.respiro();
      const geo = new T.ExtrudeGeometry(lerCaminho(T, d), { depth: 11, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.1, bevelSegments: 3, curveSegments: 8 });
      geo.computeBoundingBox();
      const cx = (geo.boundingBox.min.x + geo.boundingBox.max.x) / 2;
      geo.translate(-cx, 0, 0).scale(escala, escala, escala);
      const m = malha(geo, [frente, lado]);
      m.userData.x = cx * escala;
      g.add(m);
      letras.push(m);
    }
    const largura = letras[letras.length - 1].userData.x + letras[0].userData.x;
    letras.forEach((m) => {
      m.position.x = m.userData.x - largura / 2;
    });

    function atualizar(t, t0, som) {
      letras.forEach((m, i) => {
        const k = fase(t, t0 + i * 0.07, 0.7);
        m.visible = k > 0;
        m.position.y = (1 - quique(k)) * 5 + Math.abs(Math.sin(som.compasso * Math.PI)) * 0.05 * (i % 2 ? 1 : 0.3) * som.festa;
        m.rotation.z = Math.sin(som.compasso * Math.PI + i) * 0.03 * som.festa;
      });
      frente.emissiveIntensity = som.noite * 1.5;
      clarao.material.opacity = som.noite * (0.5 + som.pulso * 0.12);
    }

    return { grupo: g, atualizar };
  }

  /* ================= árvore em rede neural ================= */

  const CAMADAS = [15, 13, 11, 9, 7, 5, 3];

  function montarRede() {
    const r = sorteio(14);
    const nos = [];
    const camadas = CAMADAS.map((n, c) => {
      const y = 1.0 + c * 0.62;
      const raio = lerp(2.05, 0.3, c / (CAMADAS.length - 1));
      return Array.from({ length: n }, (_, i) => {
        const a = ((i + (c % 2) * 0.5) / n) * Math.PI * 2;
        nos.push({ p: [Math.sin(a) * raio, y + (r() - 0.5) * 0.1, Math.cos(a) * raio], c, a, enfeite: r() });
        return nos.length - 1;
      });
    });
    const arestas = [];
    const distA = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    camadas.forEach((camada, c) => {
      camada.forEach((i, k) => {
        arestas.push([i, camada[(k + 1) % camada.length]]);
        if (c + 1 >= camadas.length) return;
        camadas[c + 1].slice().sort((p, q) => distA(nos[p].a, nos[i].a) - distA(nos[q].a, nos[i].a)).slice(0, 2).forEach((j) => arestas.push([i, j]));
      });
    });
    return { nos, camadas, arestas };
  }

  /* Caminhos que um sinal percorre da base até a estrela. */
  function caminhosDoSinal({ nos, camadas, arestas }, n) {
    const r = sorteio(77);
    return Array.from({ length: n }, () => {
      let i = camadas[0][Math.floor(r() * camadas[0].length)];
      const trilha = [nos[i].p];
      for (let c = 0; c < camadas.length - 1; c++) {
        const sobe = arestas.filter(([a, b]) => a === i && nos[b].c === c + 1);
        i = sobe[Math.floor(r() * sobe.length)][1];
        trilha.push(nos[i].p);
      }
      trilha.push([0, 5.35, 0]);
      return { trilha, atraso: r() };
    });
  }

  const vasoComTronco = ({ T, GEO, malha, grupo }) => grupo(
    malha(GEO.torno([[0, 0], [0.5, 0], [0.62, 0.62], [0.68, 0.64], [0.68, 0.74], [0.56, 0.74], [0, 0.7]], 40), "vermelho"),
    malha(GEO.torno([[0.575, 0.3], [0.595, 0.3], [0.605, 0.42], [0.585, 0.42]], 40), "ouro"),
    malha(new T.CylinderGeometry(0.05, 0.15, 4.3, 12), "couro", { pos: [0, 2.75, 0] }),
  );

  function arvore(O) {
    const { T, MAT, TEX, grupo, repetida, colocar } = O;
    const rede = montarRede();
    const { nos, arestas } = rede;
    const esferas = repetida(new T.SphereGeometry(1, 22, 16), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, clearcoat: 0.8 }), nos.length);
    const fios = repetida(new T.CylinderGeometry(0.026, 0.026, 1, 7).translate(0, 0.5, 0), MAT.fosco(0x2c7a3c, { roughness: 0.6 }), arestas.length);
    const cor = new T.Color();
    const paleta = (e) => (e < 0.16 ? 0xc4161c : e < 0.3 ? 0xf0b93a : e < 0.55 ? 0x1f7a3d : e < 0.8 ? 0x2f9a50 : 0x14602f);
    nos.forEach((n, i) => esferas.setColorAt(i, cor.setHex(paleta(n.enfeite))));

    const vaso = vasoComTronco(O);
    const sinais = caminhosDoSinal(rede, 34);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(new Float32Array(sinais.length * 3), 3));
    const pulsos = new T.Points(geo, new T.PointsMaterial({ map: TEX.brilho, color: 0xffb21c, size: 0.6, transparent: true, depthWrite: false }));
    pulsos.frustumCulled = false;
    const g = grupo(vaso, esferas, fios, pulsos);

    const de = new T.Vector3();
    const ate = new T.Vector3();
    const Y = new T.Vector3(0, 1, 0);
    const peca = new T.Object3D();

    function crescer(t, t0) {
      const nascer = (c) => fase(t, t0 + 0.3 + c * 0.24, 0.7);
      vaso.scale.setScalar(Math.max(elastico(fase(t, t0, 0.6)), 0.001));
      nos.forEach((n, i) => {
        const tam = (n.enfeite < 0.3 ? 0.21 : 0.165) * (1 - n.c * 0.035);
        colocar(esferas, i, n.p, tam * elastico(nascer(n.c)));
      });
      arestas.forEach(([a, b], i) => {
        const k = saida(limitar(nascer(nos[b].c) * 1.6));
        de.set(...nos[a].p);
        ate.set(...nos[b].p);
        peca.position.copy(de);
        peca.quaternion.setFromUnitVectors(Y, ate.sub(de).normalize());
        peca.scale.set(k > 0 ? 1 : 0.001, Math.max(de.distanceTo(peca.position.clone().set(...nos[b].p)) * k, 0.001), k > 0 ? 1 : 0.001);
        peca.updateMatrix();
        fios.setMatrixAt(i, peca.matrix);
      });
      esferas.instanceMatrix.needsUpdate = true;
      fios.instanceMatrix.needsUpdate = true;
    }

    let pronta = false;
    function atualizar(t, t0, som) {
      const crescida = t > t0 + 3;
      if (!crescida || !pronta) crescer(t, t0);
      pronta = crescida;
      g.visible = t > t0;
      pulsos.visible = t > t0 + 2;
      const p = geo.attributes.position;
      sinais.forEach((s, i) => {
        const u = ((som.compasso / 4 + s.atraso * 8) % 1) * (s.trilha.length - 1);
        const k = Math.min(Math.floor(u), s.trilha.length - 2);
        const [a, b] = [s.trilha[k], s.trilha[k + 1]];
        p.setXYZ(i, lerp(a[0], b[0], u - k), lerp(a[1], b[1], u - k), lerp(a[2], b[2], u - k));
      });
      p.needsUpdate = true;
      pulsos.material.size = 0.5 + som.pulso * 0.25 + som.noite * 0.25;
    }

    return { grupo: g, atualizar, topo: [0, 5.45, 0] };
  }

  /* ================= estrela ================= */

  function estrela(O) {
    const { T, malha, grupo, halo, TEX } = O;
    const forma = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 ? 0.2 : 0.46;
      forma[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
    }
    const geo = new T.ExtrudeGeometry(forma, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.1, bevelOffset: -0.1, bevelSegments: 1 });
    geo.translate(0, 0, -0.01);
    const mat = new T.MeshPhysicalMaterial({ color: 0xffc935, metalness: 0.55, roughness: 0.22, clearcoat: 0.8, emissive: 0xffa617, emissiveIntensity: 0.35, flatShading: true });
    const corpo = malha(geo, mat);
    const raios = new T.Sprite(new T.SpriteMaterial({
      map: TEX.tela(256, 256, (x) => {
        x.translate(128, 128);
        for (let i = 0; i < 8; i++) {
          const longo = i % 2 === 0;
          const g = x.createLinearGradient(0, 0, 0, longo ? 126 : 74);
          g.addColorStop(0, "rgba(255,246,214,0.95)");
          g.addColorStop(1, "rgba(255,214,110,0)");
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(-5, 0);
          x.lineTo(0, longo ? 126 : 74);
          x.lineTo(5, 0);
          x.fill();
          x.rotate(Math.PI / 4);
        }
      }),
      transparent: true, depthWrite: false, opacity: 0,
    }));
    const aura = halo(0xffc23a, 2.4, 0.5);
    const g = grupo(aura, raios, corpo);
    return {
      grupo: g,
      brilhar: (forca, giro) => {
        mat.emissiveIntensity = 0.3 + forca * 0.9;
        aura.material.opacity = 0.35 + forca * 0.5;
        aura.scale.setScalar(1.8 + forca * 3.4);
        raios.material.opacity = forca;
        raios.scale.setScalar(2.4 + forca * 5.5);
        raios.material.rotation = giro * 0.12;
        corpo.rotation.y = giro;
      },
    };
  }

  /* ================= mesa posta ================= */

  function cuca(O) {
    const { T, GEO, MAT, malha, grupo, repetida, colocar } = O;
    const r = sorteio(61);
    const g = grupo(
      malha(GEO.bloco(1.42, 0.05, 0.86, 0.02), "couro", { pos: [0, 0.025, 0] }),
      malha(GEO.bloco(1.24, 0.24, 0.7, 0.08, 3), MAT.fosco(0xd08a3a, { roughness: 0.6 }), { pos: [0, 0.17, 0] }),
      malha(GEO.bloco(1.17, 0.08, 0.63, 0.04, 2), MAT.fosco(0x6b2748, { roughness: 0.4 }), { pos: [0, 0.28, 0] }),
    );
    const farofa = repetida(new T.IcosahedronGeometry(0.04, 0), MAT.fosco(0xf3d59a, { roughness: 0.9, flatShading: true }), 170);
    for (let i = 0; i < 170; i++) colocar(farofa, i, [(r() - 0.5) * 1.12, 0.325 + r() * 0.03, (r() - 0.5) * 0.58], 0.6 + r() * 0.8, [r() * 6, r() * 6, 0]);
    const uvas = repetida(new T.SphereGeometry(0.058, 16, 12), MAT.laca(0x3d1550, { roughness: 0.2 }), 34);
    for (let i = 0; i < 34; i++) colocar(uvas, i, [-0.5 + (i % 9) * 0.125 + (r() - 0.5) * 0.05, 0.345, -0.24 + Math.floor(i / 9) * 0.16 + (r() - 0.5) * 0.05]);
    g.add(farofa, uvas);
    return g;
  }

  function bule(O) {
    const { T, GEO, malha, grupo } = O;
    const g = grupo(
      malha(GEO.torno([[0, 0], [0.33, 0], [0.36, 0.06], [0.33, 0.3], [0.24, 0.62], [0.21, 0.7], [0.23, 0.73], [0.2, 0.76], [0, 0.76]], 48), "metal"),
      malha(GEO.torno([[0.21, 0.755], [0.17, 0.82], [0.05, 0.87], [0, 0.88]], 40), "metal"),
      malha(new T.SphereGeometry(0.045, 16, 12), "preto", { pos: [0, 0.92, 0] }),
      malha(GEO.cano([[0.28, 0.28, 0], [0.46, 0.36, 0], [0.54, 0.58, 0], [0.64, 0.7, 0]], 0.05, 24, 12), "metal"),
      malha(GEO.cano([[-0.22, 0.66, 0], [-0.45, 0.68, 0], [-0.5, 0.42, 0], [-0.33, 0.2, 0]], 0.035, 28, 10), "preto"),
    );
    return g;
  }

  function xicara(O) {
    const { T, GEO, MAT, malha, grupo } = O;
    return grupo(
      malha(GEO.torno([[0, 0.01], [0.17, 0.01], [0.2, 0.03]], 32), "creme"),
      malha(GEO.torno([[0, 0.03], [0.08, 0.03], [0.115, 0.09], [0.125, 0.2], [0.115, 0.2], [0.1, 0.09]], 32), "creme"),
      malha(new T.CircleGeometry(0.112, 24), MAT.fosco(0x3a1d0e, { roughness: 0.25 }), { pos: [0, 0.17, 0], giro: [-Math.PI / 2, 0, 0], sombra: false }),
      malha(new T.TorusGeometry(0.05, 0.014, 8, 20), "creme", { pos: [0.15, 0.12, 0] }),
    );
  }

  function cuia(O) {
    const { GEO, MAT, malha, grupo } = O;
    return grupo(
      malha(GEO.torno([[0, 0], [0.09, 0.01], [0.17, 0.12], [0.165, 0.24], [0.13, 0.33], [0.15, 0.37], [0.13, 0.37], [0, 0.35]], 36), MAT.laca(0x8a4a1e, { roughness: 0.35 })),
      malha(GEO.torno([[0, 0.4], [0.1, 0.375], [0.135, 0.355]], 28), MAT.fosco(0x6a8f35, { roughness: 1 })),
      malha(GEO.cano([[0.02, 0.2, 0], [0.09, 0.5, 0.02], [0.16, 0.66, 0.03], [0.24, 0.72, 0.04]], 0.014, 20, 8), "metal"),
    );
  }

  function mesa(O) {
    const { GEO, MAT, TEX, malha, grupo, halo } = O;
    const madeira = MAT.fosco(0x9a6233, { roughness: 0.6, map: TEX.veios(5) });
    const movel = grupo(malha(GEO.bloco(3.1, 0.14, 1.5, 0.05), madeira, { pos: [0, 0.98, 0] }));
    [-1.3, 1.3].forEach((x) => [-0.55, 0.55].forEach((z) => movel.add(malha(GEO.bloco(0.17, 0.92, 0.17, 0.03), madeira, { pos: [x, 0.46, z] }))));
    movel.add(
      malha(GEO.bloco(1.9, 0.02, 1.56, 0.01, 1), "branco", { pos: [0, 1.06, 0] }),
      malha(GEO.bloco(1.9, 0.34, 0.02, 0.01, 1), "branco", { pos: [0, 0.9, 0.775] }),
      malha(GEO.bloco(1.9, 0.045, 0.024, 0.01, 1), "vermelho", { pos: [0, 0.79, 0.777] }),
      malha(GEO.bloco(1.9, 0.02, 0.024, 0.008, 1), "verde", { pos: [0, 0.85, 0.777] }),
    );
    const itens = [
      [cuca(O), [-0.22, 1.07, 0.12], 0],
      [bule(O), [0.98, 1.07, -0.1], 1.6],
      [xicara(O), [0.62, 1.07, 0.42], 2.2],
      [xicara(O), [-1.1, 1.07, 0.44], 2.35],
      [xicara(O), [-1.12, 1.07, -0.28], 2.5],
      [cuia(O), [1.32, 1.05, 0.42], 2.0],
    ].map(([peca, pos, atraso]) => {
      peca.position.set(...pos);
      movel.add(peca);
      return { peca, y: pos[1], atraso };
    });
    itens[1].peca.rotation.y = Math.PI * 0.9;
    const vapor = Array.from({ length: 9 }, () => {
      const s = halo(0xffffff, 0.3, 0);
      movel.add(s);
      return s;
    });

    /* A mesa chega, a cuca pousa e o café fica pronto, na ordem do verso. */
    function atualizar(t, t0) {
      const k = elastico(fase(t, t0 - 0.35, 0.8));
      if (k <= 0) {
        movel.visible = false;
        return;
      }
      movel.visible = k > 0;
      movel.scale.setScalar(Math.max(k, 0.001));
      itens.forEach(({ peca, y, atraso }) => {
        const q = fase(t, t0 + 0.12 + atraso * 0.86, 0.62);
        peca.visible = q > 0;
        peca.position.y = y + (1 - quique(q)) * 3.2;
      });
      vapor.forEach((s, i) => {
        const u = (t * 0.45 + i / 9) % 1;
        const [x, z] = i % 3 === 0 ? [0.62, 0.42] : i % 3 === 1 ? [0.36, -0.1] : [-1.1, 0.44];
        s.position.set(x + Math.sin(t * 1.3 + i * 2) * 0.05, 1.3 + u * 0.75 + (i % 3 === 1 ? 0.45 : 0), z);
        s.scale.setScalar(0.16 + u * 0.4);
        s.material.opacity = t > t0 + 2.2 ? Math.sin(u * Math.PI) * 0.5 : 0;
        s.material.color.setHex(0xdedad4);
      });
    }

    return { grupo: movel, atualizar };
  }

  /* ================= povo de madeira ================= */

  const POVO = 18;

  function povo(O) {
    const { T, GEO, MAT, repetida, grupo } = O;
    const branco = (rug) => MAT.laca(0xffffff, { roughness: rug, clearcoat: 0.35 });
    const corpo = repetida(GEO.torno([[0, 0], [0.24, 0], [0.27, 0.05], [0.25, 0.32], [0.17, 0.62], [0.12, 0.72], [0, 0.74]], 28), branco(0.45), POVO);
    const cabeca = repetida(new T.SphereGeometry(0.2, 24, 18).translate(0, 0.9, 0), branco(0.5), POVO);
    const olhosGeo = new T.SphereGeometry(0.026, 10, 8);
    const olho = [-1, 1].map((s) => repetida(olhosGeo.clone().translate(s * 0.07, 0.92, 0.185), "preto", POVO, false));
    const lenco = repetida(new T.TorusGeometry(0.145, 0.045, 10, 28).rotateX(Math.PI / 2).translate(0, 0.73, 0), branco(0.8), POVO);
    const chapeu = repetida(GEO.torno([[0.36, 1.03], [0.37, 1.05], [0.19, 1.05], [0.175, 1.24], [0.12, 1.28], [0, 1.27]], 28), branco(0.7), POVO);
    const cabelo = repetida(new T.SphereGeometry(0.212, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.35).translate(0, 0.91, -0.012), branco(0.8), POVO);
    const pecas = [corpo, cabeca, ...olho, lenco, chapeu, cabelo];
    const r = sorteio(40);
    const pele = [0xf3cfae, 0xe0ac7f, 0xb97a4e, 0x8a5433, 0x5e3a25];
    const roupa = [0xc4161c, 0x1f7a3d, 0xf0b93a, 0x2d5a9e, 0xf5efe0, 0x8e2f6b, 0xe06a2c, 0x2a9d8f];
    const cor = new T.Color();
    const base = [];
    for (let i = 0; i < POVO; i++) {
      base.push(new T.Color(roupa[i % roupa.length]));
      corpo.setColorAt(i, base[i]);
      cabeca.setColorAt(i, cor.setHex(pele[Math.floor(r() * pele.length)]));
      lenco.setColorAt(i, cor.setHex(roupa[(i * 3 + 1) % roupa.length]));
      chapeu.setColorAt(i, cor.setHex([0x5b3822, 0x2b2320, 0x7a5232][i % 3]));
      cabelo.setColorAt(i, cor.setHex([0x2a1b14, 0x5a3520, 0xb8b4ae, 0x8a5a2c][i % 4]));
    }
    const peca = new T.Object3D();
    const nada = new T.Matrix4().makeScale(0.0001, 0.0001, 0.0001);

    /* p: { x, y, z, giro, escala, inclina } */
    function por(i, p) {
      peca.position.set(p.x, p.y, p.z);
      peca.rotation.set(0, p.giro, p.inclina || 0, "YXZ");
      peca.scale.setScalar(Math.max(p.escala, 0.0001));
      peca.updateMatrix();
      const comChapeu = i % 2 === 0;
      pecas.forEach((m) => m.setMatrixAt(i, (m === chapeu && !comChapeu) || (m === cabelo && comChapeu) ? nada : peca.matrix));
    }

    const cinza = new T.Color(0x9aa3ad);
    return {
      grupo: grupo(...pecas),
      total: POVO,
      por,
      tingir: (i, k) => corpo.setColorAt(i, cor.lerpColors(cinza, base[i], k)),
      fim: () => pecas.forEach((m) => {
        m.instanceMatrix.needsUpdate = true;
        if (m === corpo) m.instanceColor.needsUpdate = true;
      }),
    };
  }

  /* ================= presente ================= */

  const LADO = 3.0;
  const VERMELHO_PAPEL = 0xb70f17;

  /* Papel de presente com a guarda pampa, o losango em degraus das faixas gaúchas. */
  function papelDePresente({ T, MAT, TEX }) {
    const mapa = TEX.tela(512, 512, (x, w) => {
      x.fillStyle = "#b70f17";
      x.fillRect(0, 0, w, w);
      const c = w / 34;
      const losango = (cx, cy, n, cor) => {
        x.fillStyle = cor;
        for (let i = -n; i <= n; i++) {
          const meio = n - Math.abs(i) + 0.5;
          x.fillRect(cx - meio * c, cy + (i - 0.5) * c, meio * 2 * c, c + 0.5);
        }
      };
      [[0, 0], [w, 0], [0, w], [w, w], [w / 2, w / 2]].forEach(([cx, cy]) => {
        [[6, "#f7e8c6"], [4, "#b70f17"], [2, "#f0b52f"], [0, "#b70f17"]].forEach(([n, cor]) => losango(cx, cy, n, cor));
      });
      [[w / 2, 0], [w / 2, w], [0, w / 2], [w, w / 2]].forEach(([cx, cy]) => losango(cx, cy, 1, "#f7e8c6"));
    });
    mapa.wrapS = T.RepeatWrapping;
    mapa.wrapT = T.RepeatWrapping;
    return MAT.fosco(0xffffff, { map: mapa, roughness: 0.55 });
  }

  /* Estende o desenho do papel sobre a peça em tamanho real, sem esticar nos cantos. */
  function forrar(geo, passo) {
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / passo + 0.5, position.getY(i) / passo + 0.5);
    return geo;
  }

  function presente(O) {
    const { T, GEO, MAT, TEX, malha, grupo } = O;
    const papel = papelDePresente(O);
    const liso = MAT.fosco(VERMELHO_PAPEL, { roughness: 0.5 });
    const fita = MAT.laca(0xefb02a, { roughness: 0.36, metalness: 0.3, clearcoat: 0.25, side: T.DoubleSide });
    const abas = [0, 1, 2, 3].map((i) => {
      const aba = grupo(
        malha(forrar(GEO.bloco(LADO, LADO * 0.86, 0.06, 0.025, 1), LADO * 0.43), papel, { pos: [0, LADO * 0.43, 0] }),
        malha(GEO.bloco(0.46, LADO * 0.865, 0.08, 0.02, 1), fita, { pos: [0, LADO * 0.43, 0] }),
      );
      const g = grupo(aba);
      aba.position.z = LADO / 2;
      g.rotation.y = (i * Math.PI) / 2;
      return { g, aba };
    });
    const etiqueta = TEX.tela(512, 300, (x, w, h) => {
      x.fillStyle = "#fffdf6";
      x.fillRect(0, 0, w, h);
      x.strokeStyle = "#0f4a26";
      x.lineWidth = 8;
      x.strokeRect(14, 14, w - 28, h - 28);
      x.fillStyle = "#0f4a26";
      x.textAlign = "center";
      x.font = '78px "Lobster", cursive';
      x.fillText("Para você", w / 2, 128);
      x.fillStyle = "#b20d14";
      x.font = '54px "Lobster", cursive';
      x.fillText("da turma do BIA", w / 2, 220);
    });
    const cartao = malha(GEO.bloco(1.04, 0.62, 0.02, 0.01, 1), MAT.fosco(0xfffdf6), {});
    const face = malha(new T.PlaneGeometry(1.0, 0.586), new T.MeshStandardMaterial({ map: etiqueta, roughness: 0.7 }), { pos: [0, 0, 0.0125], sombra: false });
    const tag = grupo(cartao, face);
    tag.position.set(0.72, 1.62, LADO / 2 + 0.09);
    tag.rotation.z = -0.1;

    const tampa = grupo(
      malha(GEO.bloco(LADO + 0.24, 0.44, LADO + 0.24, 0.05), liso, { pos: [0, 0.22, 0] }),
      malha(GEO.bloco(0.48, 0.46, LADO + 0.27, 0.03, 1), fita, { pos: [0, 0.225, 0] }),
      malha(GEO.bloco(LADO + 0.27, 0.46, 0.48, 0.03, 1), fita, { pos: [0, 0.225, 0] }),
      laco(O, fita),
    );
    tampa.position.y = LADO * 0.86 - 0.24;
    const fundo = malha(forrar(GEO.bloco(LADO, LADO, 0.04, 0.02, 1), LADO * 0.43), papel, { pos: [0, 0.02, 0], giro: [-Math.PI / 2, 0, 0] });
    const g = grupo(...abas.map((a) => a.g), fundo, tampa, tag);

    /* aberto: 0 fechado, 1 com as abas no chão; salto: altura da tampa. */
    function mexer({ aberto, voo, fresta, balanco }) {
      abas.forEach(({ aba }) => {
        aba.rotation.x = aberto * (Math.PI / 2 - 0.02);
      });
      tampa.position.y = LADO * 0.86 - 0.24 + fresta + voo * 8.5;
      tampa.position.x = voo * 5;
      tampa.position.z = -voo * 4;
      tampa.rotation.set(-voo * 5 - fresta * 0.28, voo * 2, -voo * 3);
      tampa.visible = voo < 0.98;
      tag.visible = aberto < 0.05;
      g.rotation.z = balanco * 0.035;
      g.rotation.x = balanco * 0.012;
    }

    return { grupo: g, mexer };
  }

  /* Tira de cetim que segue "caminho(u)" no plano xy, com a largura ao longo de z.
     Cada ponto traz [x, y, largura, dobra]; "corte" abre o bico na ponta. */
  function tiraDeCetim(T, caminho, { passos = 44, corte = 0 } = {}) {
    const COLUNAS = 6;
    const pos = [];
    const indices = [];
    for (let i = 0; i <= passos; i++) {
      const [x, y, largura, dobra] = caminho(i / passos);
      const [xa, ya] = caminho(Math.max((i - 0.5) / passos, 0));
      const [xb, yb] = caminho(Math.min((i + 0.5) / passos, 1));
      const n = Math.hypot(xb - xa, yb - ya) || 1;
      const [tx, ty] = [(xb - xa) / n, (yb - ya) / n];
      for (let j = 0; j <= COLUNAS; j++) {
        const v = (j / COLUNAS) * 2 - 1;
        const vinco = Math.cos(v * Math.PI * 1.5) * dobra;
        const recuo = i === passos ? corte * (1 - Math.abs(v)) : 0;
        pos.push(x - ty * vinco - tx * recuo, y + tx * vinco - ty * recuo, (v * largura) / 2);
        if (i < passos && j < COLUNAS) {
          const a = i * (COLUNAS + 1) + j;
          const b = a + COLUNAS + 1;
          indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /* Laço de cetim: duas camadas de alças em volta do nó e duas pontas sobre a tampa. */
  function laco(O, fita) {
    const { T, malha, grupo } = O;
    const alca = (tamanho) => (u) => {
      const s = Math.sin(Math.PI * u);
      return [tamanho * s * s, tamanho * 0.42 * Math.sin(2 * Math.PI * u) * s ** 0.7, 0.2 + 0.32 * s ** 0.6, 0.035 * (1 - s) + 0.012];
    };
    const ponta = (u) => [0.1 + 1.6 * u, 0.06 + 0.2 * Math.abs(Math.sin(Math.PI * u * 1.6)), 0.24 + 0.22 * Math.min(u * 4, 1), 0.03 * (1 - u)];
    const g = grupo();
    const prender = (geo, giro, altura, inclina) => {
      const m = malha(geo, fita, { pos: [0, altura, 0] });
      m.rotation.set(0, giro, inclina);
      g.add(m);
    };
    const [grande, media, geoPonta] = [tiraDeCetim(T, alca(1.32)), tiraDeCetim(T, alca(1.02)), tiraDeCetim(T, ponta, { corte: 0.2 })];
    for (let i = 0; i < 6; i++) prender(grande, (i * Math.PI) / 3 + 0.12, 0.08, 0.42);
    for (let i = 0; i < 5; i++) prender(media, (i * Math.PI * 2) / 5 + 0.5, 0.14, 0.95);
    [-0.95, -2.3].forEach((giro) => prender(geoPonta, giro, 0, 0));
    const no = tiraDeCetim(T, (u) => [0.21 * Math.sin(2 * Math.PI * u), 0.3 - 0.24 * Math.cos(2 * Math.PI * u), 0.4, 0.02]);
    prender(no, 0.3, 0.16, 0);
    g.position.y = 0.45;
    return g;
  }

  /* ================= globo do Pampa ================= */

  const GLOBO = { raio: 10.6, y: 4.3 };
  /* Cruzeiro do Sul, a constelação que aparece no céu do campo. */
  const CRUZEIRO = [[0, 1.05], [0.06, -1.15], [-0.62, 0.02], [0.66, 0.22], [0.36, -0.32]];

  /* Céu do campo, do azul da noite ao clarão do horizonte. */
  function esferaDaNoite({ T }) {
    const material = new T.ShaderMaterial({
      side: T.BackSide, transparent: true, depthWrite: false,
      uniforms: { forca: { value: 0 }, corte: { value: -2 } },
      vertexShader: "varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec3 vP; uniform float forca; uniform float corte;
        void main() {
          float h = vP.y;
          if (h < corte) discard;
          vec3 c = mix(vec3(0.24, 0.36, 0.62), vec3(0.045, 0.11, 0.31), smoothstep(-0.35, 0.25, h));
          c = mix(c, vec3(0.012, 0.03, 0.12), smoothstep(0.2, 0.9, h));
          c = mix(c, vec3(0.03, 0.07, 0.2), smoothstep(-0.38, -0.95, h));
          c += vec3(0.42, 0.22, 0.1) * exp(-pow((h + 0.34) * 7.0, 2.0)) * 0.55;
          gl_FragColor = vec4(c, forca);
          #include <colorspace_fragment>
        }`,
    });
    const esfera = new T.Mesh(new T.SphereGeometry(GLOBO.raio, 64, 48), material);
    esfera.renderOrder = -2;
    return { esfera, material };
  }

  function estrelasDoCeu({ T, TEX }) {
    const r = sorteio(90);
    const pos = [];
    const tam = [];
    for (let i = 0; i < 900; i++) {
      const a = r() * Math.PI * 2;
      const y = -0.25 + r() * 1.25;
      const c = Math.sqrt(Math.max(1 - y * y, 0));
      pos.push(Math.sin(a) * c * GLOBO.raio * 0.985, y * GLOBO.raio * 0.985, Math.cos(a) * c * GLOBO.raio * 0.985);
      tam.push(0.5 + r() ** 5 * 2.6, r() * 6.28);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("dados", new T.Float32BufferAttribute(tam, 2));
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { forca: { value: 0 }, tempo: { value: 0 }, escala: { value: 400 }, mapa: { value: TEX.brilho } },
      vertexShader: `attribute vec2 dados; varying float vB; uniform float tempo; uniform float escala;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 fora = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
          vB = step(0.0, dot(fora, normalize(mv.xyz))) * (0.62 + 0.38 * sin(tempo * 2.0 + dados.y));
          gl_PointSize = dados.x * 0.17 * escala / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `varying float vB; uniform float forca; uniform sampler2D mapa;
        void main() { float a = texture2D(mapa, gl_PointCoord).a * vB * forca; if (a < 0.01) discard; gl_FragColor = vec4(1.0, 0.96, 0.86, a); }`,
    });
    const estrelas = new T.Points(geo, material);
    estrelas.renderOrder = -1;
    return { estrelas, material };
  }

  function vidroDoGlobo({ T }) {
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { forca: { value: 0 }, corte: { value: -2 } },
      vertexShader: "varying vec3 vN; varying vec3 vV; varying float vH; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vH = normal.y; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: `varying vec3 vN; varying vec3 vV; varying float vH; uniform float forca; uniform float corte;
        float faixa(float v, float a, float b, float c, float d) { return smoothstep(a, b, v) * (1.0 - smoothstep(c, d, v)); }
        void main() {
          if (vH < corte) discard;
          float beira = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0);
          vec2 lado = normalize(vN.xy);
          float curva = faixa(beira, 0.30, 0.36, 0.50, 0.58) * smoothstep(0.80, 0.97, dot(lado, normalize(vec2(-0.80, 0.60))));
          float rebate = faixa(beira, 0.44, 0.50, 0.55, 0.62) * smoothstep(0.90, 0.99, dot(lado, normalize(vec2(0.86, -0.20))));
          float a = clamp(pow(beira, 3.4) * 0.75 + curva * 0.5 + rebate * 0.28, 0.0, 0.92) * forca;
          gl_FragColor = vec4(vec3(0.95, 0.98, 1.0), a);
        }`,
    });
    const vidro = new T.Mesh(new T.SphereGeometry(GLOBO.raio * 1.005, 64, 48), material);
    vidro.renderOrder = 9;
    vidro.position.y = GLOBO.y;
    return { vidro, material };
  }

  function ceu(O) {
    const { esfera, material: noturno } = esferaDaNoite(O);
    const { estrelas, material: pontos } = estrelasDoCeu(O);
    const { vidro, material: cristal } = vidroDoGlobo(O);
    const cruz = cruzeiro(O);
    const g = O.grupo(esfera, estrelas, cruz.grupo);
    g.position.y = GLOBO.y;
    const base = baseDoGlobo(O);

    function atualizar(t, noite, globo) {
      const forca = Math.max(noite, globo);
      noturno.uniforms.forca.value = forca;
      pontos.uniforms.forca.value = forca;
      pontos.uniforms.tempo.value = t;
      cruz.acender(forca);
      esfera.visible = estrelas.visible = forca > 0.002;
      /* A base de madeira esconde o fundo da esfera à medida que sobe. */
      const corte = lerp(-1.05, -0.434, limitar(globo * 1.6));
      noturno.uniforms.corte.value = corte;
      cristal.uniforms.corte.value = corte;
      cristal.uniforms.forca.value = globo;
      vidro.visible = globo > 0.004;
      base.subir(globo);
    }

    return { grupo: O.grupo(g, vidro, base.grupo), atualizar, pontos };
  }

  /* As cinco estrelas ligadas por traços finos, como os nós de uma rede. */
  function cruzeiro({ T, halo, grupo }) {
    const g = grupo();
    const pts = CRUZEIRO.map(([x, y]) => new T.Vector3(x * 1.15, y * 1.15, 0));
    const luzes = pts.map((p, i) => {
      const s = halo(0xfff3d0, i === 4 ? 0.42 : 0.72, 0);
      s.position.copy(p);
      g.add(s);
      return s.material;
    });
    const linha = new T.LineSegments(
      new T.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[3]]),
      new T.LineBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0 }),
    );
    g.add(linha);
    g.position.set(-4.6, 6.0, -6.1);
    g.lookAt(0, 0, 14);
    g.rotation.z += 0.35;
    return {
      grupo: g,
      acender: (k) => {
        luzes.forEach((m) => {
          m.opacity = k;
        });
        linha.material.opacity = k * 0.4;
        g.visible = k > 0.01;
      },
    };
  }

  function baseDoGlobo({ T, TEX, GEO, MAT, malha, grupo }) {
    const madeira = MAT.laca(0x5a2f17, { roughness: 0.4, clearcoat: 0.7 });
    const placa = TEX.tela(1024, 216, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#f7d579");
      g.addColorStop(0.5, "#e2ab39");
      g.addColorStop(1, "#f5cf6c");
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = "#7a4b12";
      x.lineWidth = 7;
      x.strokeRect(14, 14, w - 28, h - 28);
      x.textAlign = "center";
      x.fillStyle = "#4a2408";
      x.font = '112px "Lobster", cursive';
      x.fillText("Natal 2026", w / 2, 118);
      x.font = '800 42px "Manrope", sans-serif';
      x.fillText("BIA, UNIPAMPA", w / 2, 178);
    });
    const corpo = malha(GEO.torno([[0, -3.1], [10.75, -3.1], [10.9, -2.95], [10.8, -2.66], [10.2, -2.5], [10.05, -2.4], [10.05, -0.86], [10.25, -0.74], [10.32, -0.42], [10.0, -0.28], [0, -0.28]], 128), madeira);
    const friso = malha(new T.TorusGeometry(10.05, 0.09, 12, 140), "ouro", { pos: [0, -0.3, 0], giro: [Math.PI / 2, 0, 0] });
    const largura = 0.66;
    const chapa = new T.Mesh(new T.CylinderGeometry(10.1, 10.1, 1.4, 40, 1, true, -largura / 2 + 0.1, largura), new T.MeshPhysicalMaterial({ map: placa, metalness: 0.35, roughness: 0.32, clearcoat: 0.6 }));
    chapa.position.y = -1.63;
    const g = grupo(corpo, friso, chapa);
    return {
      grupo: g,
      subir: (k) => {
        g.visible = k > 0.004;
        g.scale.set(0.93 + 0.07 * suave(k), Math.max(k, 0.01), 0.93 + 0.07 * suave(k));
      },
    };
  }

  Natal.cenario = { campo, galpao, letreiro, arvore, estrela, mesa, povo, presente, ceu, RAIO, GLOBO };
})();
