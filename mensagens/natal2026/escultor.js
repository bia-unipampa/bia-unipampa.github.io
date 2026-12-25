/* Escultor: transforma uma lista de formas simples em uma malha lisa.

   Cada forma (elipsoide, cápsula, caixa, toro) é um campo de distância. A união
   suave funde as formas vizinhas como massa de modelar, e a superfície é extraída
   por "surface nets". Cada vértice já sai com normal, cor e sombra de contato,
   o que dá aos bichos a aparência de brinquedo sem precisar de arquivo 3D.

   Este arquivo também roda como Web Worker (veja o final): assim a escultura
   acontece em paralelo e a página não trava enquanto a banda se arruma. */
(() => {
  "use strict";

  const Natal = (globalThis.Natal = globalThis.Natal || {});

  const ELIPSOIDE = 0;
  const CAPSULA = 1;
  const CAIXA = 2;
  const TORO = 3;
  const SOMA = 0;
  const CAVA = 1;
  const PINTA = 2;
  const BLOCO = 4;

  const limitar = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

  function corLinear(hex) {
    return [linear(((hex >> 16) & 255) / 255), linear(((hex >> 8) & 255) / 255), linear((hex & 255) / 255)];
  }

  /* Inversa da rotação XYZ (a transposta), para levar o ponto ao sistema da forma. */
  function rotacaoInversa([x, y, z]) {
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    return [
      cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz,
      -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz,
      sy, -sx * cy, cx * cy,
    ];
  }

  /* ================= descrição das formas ================= */

  const PADRAO = { giro: null, k: 0.08, cor: 0xffffff, nitidez: 0.03, op: SOMA, raio: 0, ate: null };

  function forma(tipo, centro, medidas, extra) {
    const { giro, k, cor, nitidez, op, raio, ate, raio2 = raio } = { ...PADRAO, ...extra };
    const [r, g, b] = corLinear(cor);
    const f = {
      tipo, op, k, nitidez, r, g, b, raio, raio2,
      x: centro[0], y: centro[1], z: centro[2],
      a: medidas[0], c: medidas[1], e: medidas[2],
      vx: 0, vy: 0, vz: 0, vv: 1,
      gira: Boolean(giro), m: rotacaoInversa(giro || [0, 0, 0]),
      alcance: 0,
    };
    if (ate) {
      f.vx = ate[0] - centro[0];
      f.vy = ate[1] - centro[1];
      f.vz = ate[2] - centro[2];
      f.vv = f.vx * f.vx + f.vy * f.vy + f.vz * f.vz || 1e-6;
    }
    f.alcance = Math.max(...medidas.map(Math.abs)) * (tipo === CAIXA ? 1.75 : 1) + raio;
    return f;
  }

  const bola = (centro, raios, cor, extra) =>
    forma(ELIPSOIDE, centro, typeof raios === "number" ? [raios, raios, raios] : raios, { cor, ...extra });
  const tubo = (de, ate, raio, cor, extra) =>
    forma(CAPSULA, de, [0, 0, 0], { ate, raio, raio2: raio, cor, ...extra });
  const caixa = (centro, meios, raio, cor, extra) =>
    forma(CAIXA, centro, meios.map((m) => Math.max(m - raio, 0.001)), { raio, cor, ...extra });
  const rosca = (centro, maior, raio, cor, extra) =>
    forma(TORO, centro, [maior, maior, raio], { raio, cor, ...extra });
  const cavar = (f) => ({ ...f, op: CAVA });
  const pintar = (f) => ({ ...f, op: PINTA });

  /* Repete a forma do lado esquerdo, espelhada no eixo x. */
  function par(f) {
    const m = f.m.slice();
    [m[1], m[2], m[3], m[6]] = [-m[1], -m[2], -m[3], -m[6]];
    return [f, { ...f, x: -f.x, vx: -f.vx, m }];
  }

  /* ================= campo de distância ================= */

  function distElipsoide(f, x, y, z) {
    const ax = x / f.a;
    const ay = y / f.c;
    const az = z / f.e;
    const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
    const bx = ax / f.a;
    const by = ay / f.c;
    const bz = az / f.e;
    const k1 = Math.sqrt(bx * bx + by * by + bz * bz);
    return k1 < 1e-6 ? -Math.min(f.a, f.c, f.e) : (k0 * (k0 - 1)) / k1;
  }

  function distCapsula(f, x, y, z) {
    const t = limitar((x * f.vx + y * f.vy + z * f.vz) / f.vv);
    const dx = x - f.vx * t;
    const dy = y - f.vy * t;
    const dz = z - f.vz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (f.raio + (f.raio2 - f.raio) * t);
  }

  function distCaixa(f, x, y, z) {
    const qx = Math.abs(x) - f.a;
    const qy = Math.abs(y) - f.c;
    const qz = Math.abs(z) - f.e;
    const fx = Math.max(qx, 0);
    const fy = Math.max(qy, 0);
    const fz = Math.max(qz, 0);
    return Math.sqrt(fx * fx + fy * fy + fz * fz) + Math.min(Math.max(qx, qy, qz), 0) - f.raio;
  }

  function distToro(f, x, y, z) {
    const q = Math.sqrt(x * x + z * z) - f.a;
    return Math.sqrt(q * q + y * y) - f.raio;
  }

  const DISTANCIA = [distElipsoide, distCapsula, distCaixa, distToro];

  function distancia(f, px, py, pz) {
    const x = px - f.x;
    const y = py - f.y;
    const z = pz - f.z;
    if (!f.gira) return DISTANCIA[f.tipo](f, x, y, z);
    const m = f.m;
    return DISTANCIA[f.tipo](
      f,
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z,
    );
  }

  function misturar(cor, f, peso) {
    cor[0] += (f.r - cor[0]) * peso;
    cor[1] += (f.g - cor[1]) * peso;
    cor[2] += (f.b - cor[2]) * peso;
  }

  /* Distância até o corpo esculpido. Com "cor", também calcula a cor no ponto. */
  function campo(formas, x, y, z, cor = null) {
    let d = 1e3;
    for (let i = 0; i < formas.length; i++) {
      const f = formas[i];
      if (f.op === PINTA) {
        if (cor) misturar(cor, f, limitar(0.5 - (0.5 * distancia(f, x, y, z)) / f.nitidez));
        continue;
      }
      const di = f.op === CAVA ? -distancia(f, x, y, z) : distancia(f, x, y, z);
      const dif = f.op === CAVA ? di - d : d - di;
      if (cor) misturar(cor, f, d > 900 ? 1 : limitar(0.5 + (0.5 * dif) / f.nitidez));
      const h = Math.max(f.k - Math.abs(d - di), 0);
      const ajuste = (h * h) / (4 * f.k);
      d = f.op === CAVA ? Math.max(d, di) + ajuste : Math.min(d, di) - ajuste;
    }
    return d;
  }

  /* ================= grade ================= */

  function limites(formas, h) {
    const min = [1e9, 1e9, 1e9];
    const max = [-1e9, -1e9, -1e9];
    formas.filter((f) => f.op === SOMA).forEach((f) => {
      const p = [f.x, f.y, f.z];
      const v = [f.vx, f.vy, f.vz];
      for (let i = 0; i < 3; i++) {
        const r = f.tipo === CAPSULA ? Math.max(f.raio, f.raio2) : f.alcance;
        min[i] = Math.min(min[i], p[i] - r, p[i] + v[i] - r);
        max[i] = Math.max(max[i], p[i] + r, p[i] + v[i] + r);
      }
    });
    const n = max.map((m, i) => Math.ceil((m - min[i] + 4 * h) / h / BLOCO) * BLOCO + 1);
    return { origem: min.map((m) => m - 2 * h), n, h };
  }

  /* Avalia só os blocos por onde a superfície pode passar. */
  function preencher(formas, g) {
    const [nx, ny, nz] = g.n;
    const val = new Float32Array(nx * ny * nz).fill(NaN);
    const blocos = [];
    const meio = (BLOCO * g.h) / 2;
    const folga = meio * Math.sqrt(3) * 1.9;
    for (let k = 0; k < nz - 1; k += BLOCO) {
      for (let j = 0; j < ny - 1; j += BLOCO) {
        for (let i = 0; i < nx - 1; i += BLOCO) {
          const [x, y, z] = [g.origem[0] + i * g.h + meio, g.origem[1] + j * g.h + meio, g.origem[2] + k * g.h + meio];
          if (Math.abs(campo(formas, x, y, z)) > folga) continue;
          blocos.push([i, j, k]);
          amostrar(formas, g, val, [i, j, k]);
        }
      }
    }
    return { val, blocos };
  }

  function amostrar(formas, g, val, [i0, j0, k0]) {
    const [nx, ny] = g.n;
    const [ox, oy, oz] = g.origem;
    for (let k = k0; k <= k0 + BLOCO; k++) {
      for (let j = j0; j <= j0 + BLOCO; j++) {
        const linha = nx * (j + ny * k);
        for (let i = i0; i <= i0 + BLOCO; i++) {
          if (val[linha + i] !== val[linha + i]) {
            val[linha + i] = campo(formas, ox + i * g.h, oy + j * g.h, oz + k * g.h);
          }
        }
      }
    }
  }

  /* ================= extração da superfície ================= */

  const ARESTAS = [
    [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  /* Vértice da célula: média dos pontos em que as arestas cruzam a superfície. */
  function verticeDaCelula(cantos) {
    let n = 0;
    let x = 0;
    let y = 0;
    let z = 0;
    for (let a = 0; a < 12; a++) {
      const [p, q] = ARESTAS[a];
      if (cantos[p] < 0 === cantos[q] < 0) continue;
      const t = cantos[p] / (cantos[p] - cantos[q]);
      x += (p & 1) + ((q & 1) - (p & 1)) * t;
      y += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t;
      z += (p >> 2) + ((q >> 2) - (p >> 2)) * t;
      n++;
    }
    return n ? [x / n, y / n, z / n] : null;
  }

  function extrair(g, { val, blocos }) {
    const [nx, ny] = g.n;
    const passo = [1, nx, nx * ny];
    const mapa = new Int32Array(val.length).fill(-1);
    const pontos = [];
    const celulas = [];
    const cantos = new Float32Array(8);
    const visitar = (i, j, k) => {
      const c = i + passo[1] * j + passo[2] * k;
      for (let v = 0; v < 8; v++) cantos[v] = val[c + (v & 1) + ((v >> 1) & 1) * passo[1] + (v >> 2) * passo[2]];
      const p = verticeDaCelula(cantos);
      if (!p) return;
      mapa[c] = pontos.length / 3;
      pontos.push(g.origem[0] + (i + p[0]) * g.h, g.origem[1] + (j + p[1]) * g.h, g.origem[2] + (k + p[2]) * g.h);
      celulas.push(c);
    };
    blocos.forEach(([i0, j0, k0]) => {
      for (let n = 0; n < BLOCO ** 3; n++) {
        visitar(i0 + (n % BLOCO), j0 + (Math.floor(n / BLOCO) % BLOCO), k0 + Math.floor(n / BLOCO ** 2));
      }
    });
    return { pontos, indices: costurar(val, mapa, celulas, passo) };
  }

  /* Liga os vértices de quatro células vizinhas sempre que a aresta comum cruza a superfície. */
  function costurar(val, mapa, celulas, passo) {
    const indices = [];
    celulas.forEach((c) => {
      const dentro = val[c] < 0;
      for (let e = 0; e < 3; e++) {
        if (dentro === val[c + passo[e]] < 0) continue;
        const u = passo[(e + 1) % 3];
        const v = passo[(e + 2) % 3];
        const [p, q, r, s] = [mapa[c], mapa[c - u], mapa[c - u - v], mapa[c - v]];
        if (q < 0 || r < 0 || s < 0) continue;
        if (dentro) indices.push(p, q, r, p, r, s);
        else indices.push(p, r, q, p, s, r);
      }
    });
    return indices;
  }

  /* ================= acabamento por vértice ================= */

  /* Padrões que clareiam ou escurecem a cor conforme a posição. */
  const PADROES = {
    /* Cintas e escamas da carapaça do tatu. */
    carapaca: (x, y) => {
      const naFaixa = y > 0.84 && y < 1.38;
      const v = naFaixa ? Math.abs(Math.sin((y - 0.84) * 23.3)) : Math.abs(Math.sin(x * 17) * Math.sin(y * 17));
      return 0.5 + 0.62 * Math.min(v * 1.9, 1);
    },
  };

  const TETRA = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]];

  function normal(formas, x, y, z, saida) {
    const e = 0.004;
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let i = 0; i < 4; i++) {
      const [a, b, c] = TETRA[i];
      const d = campo(formas, x + a * e, y + b * e, z + c * e);
      nx += a * d;
      ny += b * d;
      nz += c * d;
    }
    const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    saida[0] = nx / m;
    saida[1] = ny / m;
    saida[2] = nz / m;
  }

  /* Escurece dobras e encontros: quanto mais perto de outra parte, menos luz chega. */
  function sombraDeContato(formas, p, n, alcance) {
    let falta = 0;
    let peso = 1;
    for (let i = 1; i <= 4; i++) {
      const s = (alcance * i) / 4;
      falta += Math.max(s - campo(formas, p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s), 0) * peso;
      peso *= 0.62;
    }
    return 1 - 0.62 * limitar((falta * 1.35) / alcance);
  }

  function acabar(formas, pontos, h, { sombra, padrao }) {
    const tom = PADROES[padrao] || (() => 1);
    const total = pontos.length;
    const pos = new Float32Array(total);
    const nor = new Float32Array(total);
    const cores = new Float32Array(total);
    const n = [0, 0, 0];
    const cor = [1, 1, 1];
    for (let i = 0; i < total; i += 3) {
      const p = [pontos[i], pontos[i + 1], pontos[i + 2]];
      for (let v = 0; v < 2; v++) {
        normal(formas, ...p, n);
        const d = Math.max(-h, Math.min(h, campo(formas, ...p)));
        for (let e = 0; e < 3; e++) p[e] -= n[e] * d;
      }
      normal(formas, ...p, n);
      campo(formas, ...p, cor);
      const luz = (sombra ? sombraDeContato(formas, p, n, sombra) : 1) * tom(...p);
      for (let e = 0; e < 3; e++) {
        pos[i + e] = p[e];
        nor[i + e] = n[e];
        cores[i + e] = cor[e] * luz;
      }
    }
    return { pos, nor, cores };
  }

  /* Esculpe as formas e devolve vetores prontos para uma BufferGeometry.
     h: tamanho da célula; sombra: alcance da sombra de contato;
     padrao: nome de um dos PADROES. */
  function esculpir(formas, { h = 0.05, sombra = 0.3, padrao = null } = {}) {
    const lista = formas.flat(3);
    const g = limites(lista, h);
    const { pontos, indices } = extrair(g, preencher(lista, g));
    return { ...acabar(lista, pontos, h, { sombra, padrao }), indices: new Uint32Array(indices) };
  }

  Natal.escultor = { esculpir, bola, tubo, caixa, rosca, cavar, pintar, par };

  /* ================= na página ou como ajudante ================= */

  if (typeof document !== "undefined") {
    Natal.escultor.endereco = document.currentScript.src;
  } else {
    globalThis.onmessage = ({ data }) => {
      const peca = esculpir(data.formas, data.opcoes);
      globalThis.postMessage({ id: data.id, peca }, [peca.pos.buffer, peca.nor.buffer, peca.cores.buffer, peca.indices.buffer]);
    };
  }
})();
