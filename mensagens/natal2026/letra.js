/* A letra do clipe, com o instante (em segundos) em que cada palavra entra. */
(() => {
  "use strict";

  const Natal = (window.Natal = window.Natal || {});

  const BATIDA = 60 / 140;
  const DURACAO = 79.81;

  const CREDITO = {
    capivara: "CapivAI, na gaita",
    tatu: "Tatu, no bumbo",
    ema: "Ema, na guitarra",
    veado: "Veado-campeiro, no baixo",
    gamba: "Gambá, no teclado",
    todos: "Toda a banda",
  };

  /* [quem canta, fim do verso, texto, entrada de cada palavra] */
  const LETRA = [
    ["capivara", 8.25, "Eu abro a gaita no meio do galpão,", [4.96, 5.21, 5.46, 5.54, 6.21, 6.42, 6.88, 7.04]],
    ["capivara", 11.75, "Natal no Pampa é calor no coração!", [8.38, 8.79, 9.0, 9.5, 9.62, 10.08, 10.25]],
    ["tatu", 15.17, "Eu bato o bumbo, o galpão fica de pé,", [11.88, 12.0, 12.38, 12.42, 13.0, 13.04, 13.5, 13.92, 14.12]],
    ["tatu", 18.54, "Tem cuca de uva na mesa e tem café!", [15.29, 15.42, 15.83, 16.04, 16.5, 16.71, 17.04, 17.12, 17.33]],
    ["todos", 22.0, "Feliz Natal, meu Pampa, vem cantar!", [18.67, 19.04, 19.71, 20.12, 20.54, 20.75]],
    ["todos", 25.42, "A gaita chama o povo pra dançar!", [22.08, 22.25, 22.67, 23.42, 23.54, 24.0, 24.21]],
    ["todos", 28.83, "No céu do campo, a estrela vai brilhar!", [25.5, 25.67, 25.96, 26.12, 26.62, 26.83, 27.42, 27.62]],
    ["todos", 32.25, "Feliz Natal, meu Pampa, vem cantar!", [28.96, 29.38, 30.0, 30.42, 30.83, 31.04]],
    ["ema", 35.38, "Minha guitarra faz festa até no céu,", [32.38, 32.79, 33.58, 33.88, 34.21, 34.5, 34.71]],
    ["ema", 39.0, "A estrela desce e me pousa no chapéu!", [35.46, 35.88, 36.46, 37.0, 37.04, 37.29, 37.71, 37.88]],
    ["veado", 42.5, "Eu toco o baixo e a alegria vem atrás,", [39.12, 39.42, 39.75, 39.83, 40.25, 40.33, 40.42, 41.12, 41.42]],
    ["veado", 45.79, "Natal é mesa com gente, amor e paz!", [42.67, 43.12, 43.25, 43.92, 44.08, 44.46, 44.83, 45.0]],
    ["gamba", 49.12, "No meu teclado eu não deixo ninguém só,", [45.88, 46.25, 46.5, 47.21, 47.38, 47.58, 48.0, 48.42]],
    ["gamba", 52.83, "Vovô dançando nos braços da vovó!", [49.25, 49.92, 50.79, 51.0, 51.46, 51.67]],
    ["todos", 56.29, "Feliz Natal, meu Pampa, vem cantar!", [52.96, 53.38, 54.0, 54.42, 54.83, 55.04]],
    ["todos", 59.71, "A gaita chama o povo pra dançar!", [56.42, 56.54, 56.96, 57.67, 57.83, 58.25, 58.5]],
    ["todos", 63.08, "No céu do campo, a estrela vai brilhar!", [59.83, 59.96, 60.21, 60.42, 60.96, 61.08, 61.71, 61.92]],
    ["todos", 67.67, "Feliz Natal, meu Pampa, vem cantar!", [63.21, 63.62, 64.29, 64.67, 65.12, 65.33]],
    ["todos", 74.08, "Um Feliz Natal inesquecível da turma do Pampa!", [67.79, 68.0, 68.46, 69.08, 71.33, 71.62, 72.17, 72.46]],
  ];

  const CAPITULOS = [
    { t: 0, nome: "O presente" },
    { t: 4.6, nome: "CapivAI" },
    { t: 11.7, nome: "Tatu" },
    { t: 18.5, nome: "Primeiro refrão" },
    { t: 32.2, nome: "Ema" },
    { t: 38.95, nome: "Veado-campeiro" },
    { t: 45.75, nome: "Gambá" },
    { t: 52.85, nome: "Segundo refrão" },
    { t: 67.65, nome: "A turma do Pampa" },
    { t: 74.1, nome: "Mensagem de 2027" },
  ];

  /* ================= canto ================= */

  const ABERTURA = { a: 1, á: 1, ã: 0.95, â: 0.9, à: 1, e: 0.72, é: 0.85, ê: 0.7, o: 0.8, ó: 0.9, ô: 0.8, õ: 0.8, i: 0.5, í: 0.5, u: 0.45, ú: 0.45 };

  /* Reparte o tempo da palavra entre as sílabas e estima quanto a boca abre em cada uma. */
  function silabas({ texto, inicio, fim }) {
    const vogais = texto.toLowerCase().match(/[aáãâàeéêoóôõiíuú]+/g) || ["e"];
    const passo = Math.min((fim - inicio) / vogais.length, 0.42);
    return vogais.map((v, i) => ({
      inicio: inicio + passo * i,
      fim: i === vogais.length - 1 ? fim : inicio + passo * (i + 1),
      abre: Math.max(...[...v].map((c) => ABERTURA[c])),
    }));
  }

  const versos = LETRA.map(([quem, fim, texto, tempos]) => {
    const palavras = texto.split(" ").map((p, i) => ({ texto: p, inicio: tempos[i], fim: tempos[i + 1] ?? fim }));
    return { quem, credito: CREDITO[quem], texto, inicio: tempos[0], fim, palavras, silabas: palavras.flatMap(silabas) };
  });

  /* O verso aparece um pouco antes de ser cantado. */
  const ADIANTO = 0.14;
  function versoEm(t) {
    return versos.findLast((v) => t >= v.inicio - ADIANTO && t < v.fim + 0.6) || null;
  }

  /* Abertura da boca, de 0 a 1. */
  function boca(t) {
    const v = versoEm(t);
    const s = v && v.silabas.find((x) => t >= x.inicio && t < x.fim);
    if (!s) return 0;
    const u = (t - s.inicio) / (s.fim - s.inicio);
    const nota = Math.min(u * 4, 1, (1 - u) * 3.2);
    const vibrato = s.fim - s.inicio > 0.7 ? 1 - 0.14 * Math.sin(t * 34) ** 2 : 1;
    return s.abre * Math.sqrt(Math.max(nota, 0)) * vibrato;
  }

  Natal.letra = { BATIDA, DURACAO, CAPITULOS, versos, versoEm, boca };
})();
