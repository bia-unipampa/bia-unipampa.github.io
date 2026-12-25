/* Oficina: materiais, luz de estúdio e peças básicas usadas por todas as cenas. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});

  const COR = {
    vermelho: 0xc4161c,
    vermelhoEscuro: 0x7f0d12,
    verde: 0x1f7a3d,
    verdeEscuro: 0x0f4a26,
    neon: 0x35cf5b,
    ouro: 0xf2bd3a,
    creme: 0xfbf4e2,
    carvao: 0x20282a,
    jeans: 0x263a5e,
    couro: 0x5a3520,
    madeira: 0x9a5b30,
    madeiraClara: 0xd9a066,
    noite: 0x0f2350,
    pata: 0x3b2a22,
    tinta: 0x0b0808,
  };

  /* ================= curvas de tempo ================= */

  const limitar = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
  const fase = (t, inicio, dur) => limitar((t - inicio) / dur);
  const saida = (k) => 1 - (1 - k) ** 3;
  const suave = (k) => k * k * (3 - 2 * k);
  const lerp = (a, b, k) => a + (b - a) * k;

  function elastico(k) {
    if (k <= 0 || k >= 1) return limitar(k);
    return 2 ** (-9 * k) * Math.sin(((k * 9 - 0.75) * 2 * Math.PI) / 3.4) + 1;
  }

  function quique(k) {
    const n = 7.5625;
    const d = 2.75;
    if (k < 1 / d) return n * k * k;
    if (k < 2 / d) return n * (k - 1.5 / d) ** 2 + 0.75;
    if (k < 2.5 / d) return n * (k - 2.25 / d) ** 2 + 0.9375;
    return n * (k - 2.625 / d) ** 2 + 0.984375;
  }

  /* Sorteio com semente: a cena sai igual em toda visita. */
  function sorteio(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ================= materiais ================= */

  /* Acabamento flocado: um grão fino na normal, como o veludo dos bichos de brinquedo. */
  function flocar(material, forca, escala) {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
          varying vec3 vLocal;
          float grao(vec3 p) {
            p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }
          float felpa(vec3 p) {
            vec3 i = floor(p);
            vec3 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(grao(i), grao(i + vec3(1, 0, 0)), f.x), mix(grao(i + vec3(0, 1, 0)), grao(i + vec3(1, 1, 0)), f.x), f.y),
              mix(mix(grao(i + vec3(0, 0, 1)), grao(i + vec3(1, 0, 1)), f.x), mix(grao(i + vec3(0, 1, 1)), grao(i + vec3(1, 1, 1)), f.x), f.y),
              f.z);
          }`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          vec3 pf = vLocal * ${escala.toFixed(1)};
          float f0 = felpa(pf);
          vec3 df = vec3(felpa(pf + vec3(0.7, 0, 0)) - f0, felpa(pf + vec3(0, 0.7, 0)) - f0, felpa(pf + vec3(0, 0, 0.7)) - f0);
          normal = normalize(normal + ${forca.toFixed(2)} * (normalMatrix * df));
          diffuseColor.rgb *= 0.9 + 0.2 * f0;`)
        .replace("varying vec3 vLocal;", "varying vec3 vLocal;\nuniform mat3 normalMatrix;");
    };
    return material;
  }

  function criarMateriais(T) {
    const laca = (color, extra) => new T.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.1, ...extra });
    const fosco = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
    return {
      pelo: flocar(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, sheen: 0.45, sheenRoughness: 0.55, sheenColor: new T.Color(0xfff3e0) }), 0.55, 46),
      tecido: flocar(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), 0.35, 70),
      liso: new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
      olho: new T.MeshPhysicalMaterial({ color: COR.tinta, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 }),
      vermelho: laca(0xb20d14),
      verde: laca(COR.verde),
      creme: laca(COR.creme),
      preto: laca(0x15171a),
      turquesa: laca(0x2bbfae, { roughness: 0.22 }),
      branco: fosco(0xf7f5ef, { roughness: 0.6 }),
      couro: fosco(COR.couro, { roughness: 0.62 }),
      metal: new T.MeshStandardMaterial({ color: 0xd5dae1, roughness: 0.2, metalness: 0.95 }),
      ouro: new T.MeshPhysicalMaterial({ color: COR.ouro, roughness: 0.24, metalness: 0.85, clearcoat: 0.5 }),
      prato: new T.MeshStandardMaterial({ color: 0xf3c04c, roughness: 0.24, metalness: 0.85, side: T.DoubleSide }),
      laca,
      fosco,
    };
  }

  /* ================= geometrias ================= */

  function criarGeometrias(T) {
    /* Bloco de cantos arredondados, centrado na origem. */
    function bloco(w, h, d, r = 0.06, n = 2) {
      const seg = n * 2 + 1;
      const geo = new T.BoxGeometry(1, 1, 1, seg, seg, seg).toNonIndexed();
      const raio = Math.min(r, w / 2, h / 2, d / 2);
      const meio = [w / 2 - raio, h / 2 - raio, d / 2 - raio];
      const pos = geo.attributes.position;
      const nor = geo.attributes.normal;
      const v = new T.Vector3();
      const passo = 0.5 / seg;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)];
        v.set(v.x - s[0] * passo, v.y - s[1] * passo, v.z - s[2] * passo).normalize();
        nor.setXYZ(i, v.x, v.y, v.z);
        pos.setXYZ(i, meio[0] * s[0] + v.x * raio, meio[1] * s[1] + v.y * raio, meio[2] * s[2] + v.z * raio);
      }
      return geo;
    }

    /* Peça de torno a partir de pares [raio, altura]. */
    const torno = (perfil, seg = 48) => new T.LatheGeometry(perfil.map(([x, y]) => new T.Vector2(x, y)), seg);

    /* Mangueira que passa pelos pontos dados. */
    function cano(pontos, raio, seg = 40, lados = 8) {
      const curva = new T.CatmullRomCurve3(pontos.map((p) => new T.Vector3(...p)));
      return new T.TubeGeometry(curva, seg, raio, lados, false);
    }

    /* Preenche a geometria com os vetores que saem do escultor. */
    function preencher(geo, { pos, nor, cores, indices }) {
      geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      geo.setAttribute("normal", new T.BufferAttribute(nor, 3));
      geo.setAttribute("color", new T.BufferAttribute(cores, 3));
      geo.setIndex(new T.BufferAttribute(indices, 1));
      geo.computeBoundingSphere();
    }

    return { bloco, torno, cano, preencher };
  }

  /* ================= texturas desenhadas ================= */

  function criarTexturas(T) {
    function tela(w, h, desenhar) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      desenhar(c.getContext("2d"), w, h);
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }

    const brilho = tela(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.18, "rgba(255,255,255,0.72)");
      g.addColorStop(0.5, "rgba(255,255,255,0.18)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    });

    /* Veios de madeira em tons de cinza, para colorir pelo material. */
    function veios(semente, linhas = 90) {
      const r = sorteio(semente);
      const tex = tela(256, 512, (x, w, h) => {
        x.fillStyle = "#d8d8d8";
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < linhas; i++) {
          const y0 = r() * w;
          x.strokeStyle = `rgba(${r() < 0.5 ? "60,60,60" : "255,255,255"},${0.05 + r() * 0.16})`;
          x.lineWidth = 0.6 + r() * 2.6;
          x.beginPath();
          x.moveTo(y0, 0);
          x.bezierCurveTo(y0 + (r() - 0.5) * 26, h * 0.3, y0 + (r() - 0.5) * 26, h * 0.7, y0 + (r() - 0.5) * 12, h);
          x.stroke();
        }
      });
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.RepeatWrapping;
      return tex;
    }

    return { tela, brilho, veios };
  }

  /* ================= ateliê ================= */

  function contratar() {
    try {
      const n = Math.max(1, Math.min((navigator.hardwareConcurrency || 2) - 1, 4));
      return Array.from({ length: n }, () => new Worker(Natal.escultor.endereco));
    } catch {
      return [];
    }
  }

  /* Fila de esculturas feitas em paralelo por Web Workers. Se eles não estiverem
     disponíveis (página aberta direto do disco), a própria página esculpe, uma
     peça por vez. */
  function criarAtelie() {
    let equipe = null;
    let livres = [];
    const fila = [];
    const fazendo = new Map();
    const encomendas = [];

    const naPagina = (pedido) => setTimeout(() => pedido.entregar(Natal.escultor.esculpir(pedido.formas, pedido.opcoes)));

    function distribuir() {
      while (fila.length && livres.length) {
        const pedido = fila.shift();
        const ajudante = livres.pop();
        fazendo.set(pedido.id, { pedido, ajudante });
        ajudante.postMessage({ id: pedido.id, formas: pedido.formas, opcoes: pedido.opcoes });
      }
    }

    function desistir() {
      equipe.forEach((w) => w.terminate());
      equipe = [];
      livres = [];
      [...fazendo.values()].map((f) => f.pedido).concat(fila.splice(0)).forEach(naPagina);
      fazendo.clear();
    }

    function abrir() {
      equipe = contratar();
      livres = equipe.slice();
      equipe.forEach((w) => {
        w.onerror = desistir;
        w.onmessage = ({ data }) => {
          const { pedido, ajudante } = fazendo.get(data.id);
          fazendo.delete(data.id);
          livres.push(ajudante);
          pedido.entregar(data.peca);
          distribuir();
        };
      });
    }

    function pedir(formas, opcoes, receber) {
      if (!equipe) abrir();
      encomendas.push(new Promise((ok) => {
        const pedido = {
          id: encomendas.length, formas: formas.flat(3), opcoes,
          entregar: (peca) => {
            receber(peca);
            ok();
          },
        };
        if (!equipe.length) naPagina(pedido);
        else fila.push(pedido);
      }));
      distribuir();
    }

    async function concluir() {
      await Promise.all(encomendas);
      (equipe || []).forEach((w) => w.terminate());
      equipe = null;
    }

    return { pedir, concluir };
  }

  /* ================= braços articulados ================= */

  const BRACO = 0.56;
  const ANTEBRACO = 0.66;

  /* Braço de duas partes. "alcancar" leva a mão até o alvo e dobra o cotovelo
     para o lado do polo (cinemática inversa de dois ossos). */
  function criarBracos(T, malhaEsculpida) {
    const { bola, tubo } = Natal.escultor;
    const Y = new T.Vector3(0, 1, 0);
    const [dir, dobra, cotovelo, eixo] = [0, 1, 2, 3].map(() => new T.Vector3());

    function partes(manga, mao, espelho) {
      const cima = malhaEsculpida([tubo([0, 0, 0], [0, BRACO, 0], 0.2, manga, { raio2: 0.175 })], "tecido", { h: 0.05, sombra: 0 });
      const s = espelho ? -1 : 1;
      const dedos = [-1, 0, 1].map((i) =>
        tubo([i * 0.055, ANTEBRACO - 0.02, 0.02], [i * 0.075, ANTEBRACO + 0.15, 0.09], 0.036, mao, { k: 0.03 }));
      const baixo = malhaEsculpida([
        tubo([0, 0, 0], [0, ANTEBRACO - 0.2, 0], 0.175, manga, { raio2: 0.15 }),
        bola([0, ANTEBRACO - 0.17, 0], [0.165, 0.07, 0.165], manga, { k: 0.03 }),
        bola([0, ANTEBRACO - 0.01, 0.01], [0.115, 0.13, 0.085], mao, { k: 0.03, nitidez: 0.01 }),
        tubo([s * 0.07, ANTEBRACO - 0.03, 0.02], [s * 0.15, ANTEBRACO + 0.05, 0.08], 0.036, mao, { k: 0.03 }),
        dedos,
      ], "tecido", { h: 0.032, sombra: 0.12 });
      return { cima, baixo };
    }

    return function braco(manga, mao, espelho = false) {
      const { cima, baixo } = partes(manga, mao, espelho);
      const grupo = new T.Group();
      const punho = new T.Group();
      punho.position.y = ANTEBRACO;
      baixo.add(punho);
      grupo.add(cima, baixo);
      const giro = new T.Quaternion();

      function alcancar(ombro, alvo, polo, torcao = 0) {
        dir.subVectors(alvo, ombro);
        const dist = Math.min(dir.length(), BRACO + ANTEBRACO - 0.01);
        dir.normalize();
        const a = (BRACO ** 2 - ANTEBRACO ** 2 + dist ** 2) / (2 * dist);
        const altura = Math.sqrt(Math.max(BRACO ** 2 - a * a, 0));
        dobra.copy(polo).addScaledVector(dir, -polo.dot(dir)).normalize();
        cotovelo.copy(ombro).addScaledVector(dir, a).addScaledVector(dobra, altura);
        cima.position.copy(ombro);
        cima.quaternion.setFromUnitVectors(Y, eixo.subVectors(cotovelo, ombro).normalize());
        baixo.position.copy(cotovelo);
        baixo.quaternion.setFromUnitVectors(Y, eixo.subVectors(alvo, cotovelo).normalize());
        baixo.quaternion.multiply(giro.setFromAxisAngle(Y, torcao));
      }

      return { grupo, punho, alcancar };
    };
  }

  /* ================= estúdio de luz ================= */

  async function estudio(T, renderer) {
    const sala = new T.Scene();
    sala.add(new T.Mesh(new T.BoxGeometry(40, 20, 40), new T.MeshBasicMaterial({ color: 0xc9c6c0, side: T.BackSide })));
    const painel = (w, h, pos, forca) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...forca) }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      sala.add(m);
    };
    painel(18, 7, [0, 9.8, 2], [3.6, 3.5, 3.3]);
    painel(5, 12, [-19.8, 4, 4], [2.6, 2.5, 2.3]);
    painel(5, 12, [19.8, 3, 6], [1.3, 1.35, 1.5]);
    painel(8, 5, [0, 5, 19.5], [1.5, 1.45, 1.4]);
    /* Compila a sala antes, com um alvo de imagem ligado, para o gerador abaixo já
       encontrar os programas prontos em vez de segurar a página à espera deles. */
    const alvo = new T.WebGLRenderTarget(1, 1);
    renderer.setRenderTarget(alvo);
    const pronta = renderer.compileAsync(sala, new T.PerspectiveCamera());
    renderer.setRenderTarget(null);
    await pronta;
    alvo.dispose();
    const pm = new T.PMREMGenerator(renderer);
    const tex = pm.fromScene(sala, 0.04).texture;
    pm.dispose();
    return tex;
  }

  /* ================= montagem ================= */

  /* Devolve a vez ao navegador, para a página responder a toques durante a montagem. */
  const respiro = () => new Promise((ok) => setTimeout(ok));

  /* detalhe: 1 é o acabamento completo; valores maiores deixam a malha mais leve. */
  Natal.criarOficina = (T, { detalhe = 1 } = {}) => {
    const MAT = criarMateriais(T);
    const GEO = criarGeometrias(T);
    const TEX = criarTexturas(T);
    const atelie = criarAtelie();

    const material = (mat) => (typeof mat === "string" ? MAT[mat] : mat);

    function malha(geo, mat, { sombra = true, pos = [0, 0, 0], giro = [0, 0, 0], escala = [1, 1, 1] } = {}) {
      const m = new T.Mesh(geo, material(mat));
      m.castShadow = sombra;
      m.receiveShadow = true;
      m.position.set(...pos);
      m.rotation.set(...giro);
      m.scale.set(...escala);
      return m;
    }

    /* Devolve a malha na hora; a forma chega quando o ateliê termina. */
    function esculpida(formas, mat = "pelo", { h = 0.05, sombra = 0.3, padrao = null } = {}) {
      const m = malha(new T.BufferGeometry(), mat);
      m.visible = false;
      atelie.pedir(formas, { h: h * detalhe, sombra, padrao }, (peca) => {
        GEO.preencher(m.geometry, peca);
        m.visible = true;
      });
      return m;
    }

    function halo(cor, tamanho, opacidade = 0.6) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: TEX.brilho, color: cor, transparent: true, opacity: opacidade, depthWrite: false }));
      s.scale.setScalar(tamanho);
      return s;
    }

    const grupo = (...filhos) => {
      const g = new T.Group();
      if (filhos.length) g.add(...filhos);
      return g;
    };

    const matriz = new T.Object3D();
    /* Posiciona a cópia i de uma malha repetida. */
    function colocar(inst, i, pos, escala = 1, giro = null) {
      matriz.position.set(...pos);
      matriz.rotation.set(...(giro || [0, 0, 0]));
      if (typeof escala === "number") matriz.scale.setScalar(Math.max(escala, 1e-4));
      else matriz.scale.set(...escala);
      matriz.updateMatrix();
      inst.setMatrixAt(i, matriz.matrix);
    }

    function repetida(geo, mat, n, sombra = true) {
      const inst = new T.InstancedMesh(geo, material(mat), n);
      inst.castShadow = sombra;
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      return inst;
    }

    return {
      T, COR, MAT, GEO, TEX, malha, esculpida, halo, grupo, colocar, repetida, respiro,
      braco: criarBracos(T, esculpida),
      concluir: atelie.concluir,
      estudio: (renderer) => estudio(T, renderer),
    };
  };

  Natal.tempo = { limitar, fase, saida, suave, lerp, elastico, quique, sorteio };
})();
