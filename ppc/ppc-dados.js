/* =========================================================================
   BIA · PPC v1.6 em dados
   Fonte: Projeto Pedagógico do Curso, versão 2027, atualização 1.6
   (ppc/PDFs/ppc_bia_v16.pdf). Tabelas 2, 3, 4, 7 e 8, capítulos 1 a 4 e
   apêndices A a H. As páginas citadas são as do arquivo PDF (a numeração
   impressa no rodapé é uma unidade menor).
   ========================================================================= */
window.PPC = (function () {
  "use strict";

  const PDF = "PDFs/ppc_bia_v16.pdf";
  const VERSAO = "1.6";

  const EIXOS = {
    pi: { nome: "Projeto Integrador", cor: "var(--pi)", desc: "Resolução de Problemas: equipes, problemas reais e extensão." },
    fm: { nome: "Fundamentos da Matemática", cor: "var(--fm)", desc: "Base matemática, estatística e de dados para a IA." },
    ia: { nome: "Inteligência Artificial", cor: "var(--ia)", desc: "Núcleo de técnicas e métodos de IA." },
    fc: { nome: "Fundamentos da Computação", cor: "var(--fc)", desc: "Programação, projeto de sistemas e segurança." },
    cp: { nome: "Contexto Profissional", cor: "var(--cp)", desc: "Ética, direitos e Trabalho de Conclusão de Curso." },
    cg: { nome: "Complementares", cor: "var(--cg)", desc: "Eletivas (CCCGs) para aprofundar a formação." }
  };

  /* Eixos da SBC (Tabela 4) */
  const SBC = {
    1: "Fundamentos de matemática, estatística e ciência da computação",
    2: "Desenvolvimento e gestão de sistemas de IA",
    3: "Raciocínio e representação de conhecimento",
    4: "Ciência de Dados",
    5: "Aprendizado de Máquina",
    6: "Percepção e atuação: visão, linguagem natural e robótica",
    7: "Aperfeiçoamento pessoal e profissional"
  };

  /* CCOGs (Tabela 3). ch = [presencial teórica, presencial prática,
     EaD teórica, EaD prática, extensão]. Eixo conforme a Figura 2. */
  const CCOG = [
    { s: 1, n: "Matemática Básica para Inteligência Artificial", e: "fm", cr: 4, h: 60, ch: [45, 15, 0, 0, 0], sbc: 1 },
    { s: 1, n: "Engenharia de Dados I", e: "fm", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 4 },
    { s: 1, n: "Algoritmos e Programação para IA I", e: "fc", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 1 },
    { s: 1, n: "Introdução à Inteligência Artificial", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 5 },
    { s: 1, n: "Resolução de Problemas I", e: "pi", cr: 8, h: 120, ch: [30, 0, 0, 0, 90], sbc: 7 },
    { s: 2, n: "Cálculo para Inteligência Artificial I", e: "fm", cr: 4, h: 60, ch: [45, 15, 0, 0, 0], sbc: 1 },
    { s: 2, n: "Engenharia de Dados II", e: "fm", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 4 },
    { s: 2, n: "Algoritmos e Programação para IA II", e: "fc", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 1 },
    { s: 2, n: "Ciência de Dados", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 4 },
    { s: 2, n: "Resolução de Problemas II", e: "pi", cr: 8, h: 120, ch: [30, 30, 0, 0, 60], sbc: 7 },
    { s: 3, n: "Álgebra Linear e Geometria Analítica", e: "fm", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 1 },
    { s: 3, n: "Visualização de Dados", e: "fm", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 4 },
    { s: 3, n: "Cálculo para Inteligência Artificial II", e: "fm", cr: 4, h: 60, ch: [45, 15, 0, 0, 0], sbc: 1 },
    { s: 3, n: "Análise e Projeto de Sistemas Baseados em Inteligência Artificial", e: "fc", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 2 },
    { s: 3, n: "Aprendizado de Máquina I", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 7 },
    { s: 3, n: "Resolução de Problemas III", e: "pi", cr: 8, h: 120, ch: [30, 30, 0, 60, 0], sbc: 7 },
    { s: 4, n: "Análise de Algoritmos para Inteligência Artificial", e: "fm", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 1 },
    { s: 4, n: "Probabilidade e Estatística para Inteligência Artificial", e: "fm", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 1 },
    { s: 4, n: "Aprendizado de Máquina II", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 5 },
    { s: 4, n: "Processamento de Linguagem Natural", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 6 },
    { s: 4, n: "Sistemas Multiagentes", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 3 },
    { s: 4, n: "Resolução de Problemas IV", e: "pi", cr: 8, h: 120, ch: [30, 30, 0, 60, 0], sbc: 7 },
    { s: 5, n: "Visão Computacional", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 6 },
    { s: 5, n: "Aprendizado de Máquina III", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 5 },
    { s: 5, n: "Aprendizado Profundo", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 5 },
    { s: 5, n: "Inteligência Computacional Aplicada", e: "ia", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], sbc: 5 },
    { s: 5, n: "Resolução de Problemas V", e: "pi", cr: 8, h: 120, ch: [30, 0, 0, 0, 90], sbc: 7 },
    { s: 6, n: "Inteligência Artificial, Equidade e Direitos", e: "cp", cr: 4, h: 60, ch: [45, 15, 0, 0, 0], sbc: 7 },
    { s: 6, n: "Processamento de Grandes Volumes de Dados", e: "ia", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 4 },
    { s: 6, n: "Cibersegurança em Inteligência Artificial", e: "fc", cr: 4, h: 60, ch: [30, 30, 0, 0, 0], sbc: 2 },
    { s: 6, n: "Resolução de Problemas VI", e: "pi", cr: 8, h: 120, ch: [30, 30, 0, 30, 30], sbc: 7 },
    { s: 7, n: "Trabalho de Conclusão de Curso I", e: "cp", cr: 10, h: 150, ch: [0, 150, 0, 0, 0], sbc: 7 },
    { s: 8, n: "Trabalho de Conclusão de Curso II", e: "cp", cr: 12, h: 180, ch: [0, 180, 0, 0, 0], sbc: 7 }
  ];

  /* Vagas de CCCG sugeridas na Figura 2, por semestre */
  const VAGAS_CCCG = { 5: 1, 6: 2, 7: 3, 8: 2 };

  /* CCCGs (Tabela 7). de = primeiro semestre em que pode ser cursado.
     area agrupa as eletivas para o filtro. em = nome no ementário. */
  const CCCG = [
    { de: 1, n: "Pesquisa e Inovação", cr: 2, h: 30, ch: [0, 0, 15, 15, 0], area: "Formação acadêmica" },
    { de: 1, n: "Práticas de Leitura e Escrita em Inglês", cr: 4, h: 60, ch: [0, 0, 30, 30, 0], area: "Formação acadêmica" },
    { de: 1, n: "Laboratório de Análise Crítica, Escrita e Revisão de Artigos", cr: 4, h: 60, ch: [0, 0, 30, 30, 0], area: "Formação acadêmica" },
    { de: 2, n: "Linguagem de Programação para Ciência de Dados", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Engenharia de IA" },
    { de: 4, n: "MLOps (Machine Learning Operations)", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Engenharia de IA" },
    { de: 4, n: "Inteligência Artificial para Jogos Digitais", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Tecnologias" },
    { de: 4, n: "Inteligência Artificial em Computação Gráfica", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Tecnologias" },
    { de: 4, n: "Inteligência Artificial Aplicada à Cibersegurança", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Tecnologias" },
    { de: 4, n: "Computação Quântica Aplicada à Inteligência Artificial", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Tecnologias" },
    { de: 4, n: "Inteligência Artificial Aplicada à Robótica", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Tecnologias" },
    { de: 4, n: "Inteligência Artificial Aplicada à Saúde", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada às Engenharias", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada ao Agronegócio", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada à Educação", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada às Políticas Públicas", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada à Automação no Governo", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada à Matemática", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada à Automação nas Empresas", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Inteligência Artificial Aplicada ao Turismo", cr: 4, h: 60, ch: [15, 45, 0, 0, 0], area: "Setores" },
    { de: 4, n: "Ética e Dados", cr: 2, h: 30, ch: [30, 0, 0, 0, 0], area: "Sociedade" },
    { de: 4, n: "Libras", cr: 4, h: 60, ch: [60, 0, 0, 0, 0], area: "Sociedade" },
    { de: 4, n: "Relações Étnico-Raciais", em: "Relações Étnico-raciais", cr: 4, h: 30, ch: [30, 0, 0, 0, 0], area: "Sociedade" },
    { de: 4, n: "Segurança no Trabalho e Gestão Ambiental", cr: 4, h: 30, ch: [30, 0, 0, 0, 0], area: "Sociedade" },
    { de: 4, n: "Acessibilidade e Inclusão Digital", cr: 4, h: 60, ch: [60, 0, 0, 0, 0], area: "Sociedade" },
    { de: 4, n: "Tecnologia em Contexto Social", em: "Tecnologia em Contexto Social (AL2051)", cr: 4, h: 30, ch: [30, 0, 0, 0, 0], area: "Sociedade" }
  ];

  /* Tabela 2: plano de integralização */
  const HORAS = {
    total: 3210, ccg: 2790, ccog: 2550, tcc: 330, acev: 270, demais: 2220,
    cccg: 240, acee: 60, acg: 360, acgGrupo: 36, extensao: 330, tccMatricula: 1600
  };

  /* Mapa do documento: capítulos e seções com a página do PDF */
  const DOC = [
    { t: "Identificação e apresentação", p: 12, d: "Dados oficiais do curso e o que o PPC contém.", s: [
      ["Dados de identificação", 12], ["Apresentação", 15] ] },
    { t: "1 · Contextualização", p: 17, d: "Por que o curso existe, como funciona e como se entra.", s: [
      ["UNIPAMPA e inserção regional", 17], ["Concepção, justificativa e histórico", 18],
      ["Administração do campus", 19], ["Funcionamento: vagas, turno e duração", 21], ["Formas de ingresso", 22] ] },
    { t: "2 · Organização didático-pedagógica", p: 25, d: "O coração do PPC: objetivos, perfil, matriz e regras.", s: [
      ["Políticas de ensino, pesquisa e extensão", 25], ["Objetivos do curso", 34], ["Perfil do egresso", 34],
      ["Campo de atuação e competências", 36], ["Requisitos para integralização (Tabela 2)", 37],
      ["Matriz curricular (Figura 2)", 39], ["CCOGs (Tabela 3)", 42], ["Competências do egresso", 44],
      ["Temas transversais", 45], ["Flexibilização curricular", 46], ["CCCGs (Tabela 7) e ACGs (Tabela 8)", 47],
      ["Mobilidade e aproveitamento de estudos", 49], ["Carga horária a distância", 50],
      ["TCC e extensão no currículo", 53], ["Metodologia e práticas inovadoras", 54],
      ["Acessibilidade", 56], ["Avaliação da aprendizagem", 59], ["Apoio ao discente e acolhimento", 60],
      ["Avaliação interna e externa", 63], ["Acompanhamento de egressos", 64] ] },
    { t: "3 · Ementário", p: 66, d: "Ementa, objetivos e bibliografia de cada componente.", s: [
      ["1º semestre", 66], ["2º semestre", 78], ["3º semestre", 89], ["4º semestre", 101],
      ["5º semestre", 113], ["6º semestre", 123], ["7º semestre", 131], ["8º semestre", 133],
      ["Complementares (CCCGs)", 135] ] },
    { t: "4 · Gestão", p: 175, d: "Pessoas, colegiados e infraestrutura.", s: [
      ["Coordenação e coordenações complementares", 175], ["Núcleo Docente Estruturante", 175],
      ["Comissão de Curso", 176], ["Corpo docente", 176], ["Tutoria", 177], ["Infraestrutura", 178],
      ["Biblioteca", 180], ["Laboratórios", 181], ["Diferenciais estratégicos", 183] ] },
    { t: "Apêndices · normas", p: 210, d: "As regras do dia a dia, uma norma por apêndice.", s: [
      ["A · Atividades Complementares (ACG)", 210], ["Tabela de ACGs por grupo", 213],
      ["B · Láurea Acadêmica", 227], ["C · Trabalho de Conclusão de Curso", 229],
      ["D · Resolução de Problemas", 237], ["E · Dispensa por extraordinário saber", 241],
      ["F · Atividades de extensão", 246], ["G · Regimento do NDE", 254], ["H · Regimento da Comissão de Curso", 257] ] }
  ];

  /* Trilha do estudante, semestre a semestre */
  const TRILHA = [
    { s: 1, t: "Chegada", itens: [
      "Participe da acolhida da Coordenação e da Calourada: é lá que o PPC e as normas são apresentados.",
      "Para aprovar em qualquer componente: nota final mínima 6,0 e frequência mínima de 75%.",
      "Resolução de Problemas I tem 90 h de extensão: o problema vem de uma ação real com a comunidade.",
      "Comece a guardar comprovantes de tudo (cursos, eventos, monitorias): as ACGs são de sua responsabilidade.",
      "Procure a monitoria nas disciplinas iniciais logo que sentir dificuldade."
    ] },
    { s: 2, t: "Ritmo", itens: [
      "Resolução de Problemas II tem 60 h de extensão.",
      "Comece a somar ACGs nos três grupos exigidos: ensino, pesquisa e atividades culturais, sociais e de gestão.",
      "Curso de inglês vale em dobro como ACG (cada 1 h comprovada conta 2 h).",
      "Eletivas abertas desde já: Pesquisa e Inovação, Inglês e Laboratório de Escrita de Artigos (desde o 1º) e Linguagem de Programação para Ciência de Dados (desde o 2º).",
      "Planeje o Unipampa Cidadã (60 h de extensão específica, ACEE)."
    ] },
    { s: 3, t: "Base sólida", itens: [
      "Resolução de Problemas III tem 60 h práticas a distância.",
      "Boa hora para iniciação científica: rende ACG no grupo de pesquisa e aproxima você de um futuro orientador.",
      "Registre as ACGs na Secretaria Acadêmica no período do calendário acadêmico, todo semestre."
    ] },
    { s: 4, t: "Escolhas", itens: [
      "A maior parte das eletivas (CCCGs) abre a partir do 4º semestre: são 240 h no total.",
      "Monte sua trilha de eletivas: MLOps, robótica, saúde, agronegócio, jogos, computação quântica e outras.",
      "Representação estudantil em colegiados vale 20 h de ACG por semestre."
    ] },
    { s: 5, t: "Aprofundamento", itens: [
      "Primeira vaga de eletiva na matriz sugerida.",
      "Resolução de Problemas V tem 90 h de extensão.",
      "Comece a pensar no tema do TCC e converse com possíveis orientadores (docentes do curso)."
    ] },
    { s: 6, t: "Preparação do TCC", itens: [
      "Resolução de Problemas VI fecha o eixo: 30 h de extensão e 30 h a distância.",
      "Recomendação do PPC: concluir toda a extensão até o 6º semestre.",
      "Para entrar no TCC I: 1.600 h integralizadas e uma proposta simplificada com a anuência do orientador.",
      "Confira seu saldo no painel de integralização."
    ] },
    { s: 7, t: "TCC I", itens: [
      "TCC I (150 h): contexto, revisão de literatura, metodologia, resultados preliminares e cronograma do TCC II.",
      "Avaliação em Seminário de Andamento, público, com banca de no mínimo 3 avaliadores e até 30 min de apresentação.",
      "Três vagas de eletivas na matriz sugerida.",
      "Siga as datas do Calendário de TCC: entregas só com autorização do orientador."
    ] },
    { s: 8, t: "Formatura", itens: [
      "TCC II (180 h): Seminário Final e entrega da versão final em PDF com as correções da banca.",
      "Confira: 360 h de ACG (mínimo de 36 h em ensino, em pesquisa e em atividades culturais, sociais e de gestão), 60 h de ACEE e 240 h de eletivas.",
      "Enade: componente obrigatório quando o curso for avaliado; sua situação precisa estar regular.",
      "Láurea Acadêmica: média ≥ 8,5, TCC II ≥ 9,0, nenhuma reprovação e pelo menos 500 h de ACG."
    ] }
  ];

  const REGRAS_ALUNO = [
    ["3.210 h", "é a carga horária total, em 8 semestres. O prazo máximo é de 16 semestres.", 21],
    ["6,0 e 75%", "nota mínima e frequência mínima para aprovar em um componente.", 59],
    ["360 h de ACG", "com pelo menos 36 h (10%) em ensino, em pesquisa e em atividades culturais, sociais e de gestão.", 210],
    ["60 h de ACEE", "pelo programa Unipampa Cidadã. Essas horas não contam também como ACG.", 246],
    ["240 h de eletivas", "os CCCGs. Disciplinas de outros cursos podem ser aproveitadas, com aprovação da Comissão.", 47],
    ["330 h de TCC", "TCC I (150 h) e TCC II (180 h). Pode ser monografia ou artigo, inclusive em inglês.", 229],
    ["Até 30% a distância", "parte da carga de alguns componentes é EaD, com tutoria dos próprios docentes.", 21],
    ["Aproveitamento", "exige equivalência de 75% da carga horária e 75% do conteúdo.", 49],
    ["Extraordinário saber", "permite dispensar um componente por avaliação, exceto TCC, eletivas e as Resoluções de Problemas.", 241],
    ["ACG não dispensa disciplina", "as atividades complementares nunca substituem componentes curriculares.", 210]
  ];

  /* Guia por papel: o essencial do PPC para cada pessoa ou colegiado */
  const PAPEIS = [
    { id: "docente", nome: "Docente", ico: "🧑‍🏫", resumo: "O que muda na sua sala de aula.", blocos: [
      { t: "Plano de ensino", p: 59, itens: [
        "Explicite critérios e instrumentos de avaliação, formas de recuperação e de reavaliação.",
        "Os planos são revisados todo semestre, nos prazos da PROGRAD, e avaliados pela Comissão de Curso.",
        "Se o componente tem extensão, informe a carga horária de extensão e as ações vinculadas."
      ] },
      { t: "Avaliação", p: 59, itens: [
        "Aprovação: nota final ≥ 6,0 e frequência ≥ 75%.",
        "Use múltiplos instrumentos: provas, projetos, textos, seminários, artefatos.",
        "Ofereça recuperação paralela, fora da carga horária regular, e reavalie depois dela."
      ] },
      { t: "Resolução de Problemas (Apêndice D)", p: 237, itens: [
        "Planeje pelo menos 2 marcos no semestre; cada nota parcial combina avaliação individual e do grupo.",
        "Em RP I, V e VI o problema deve vir de ações, projetos ou programas de extensão da UNIPAMPA.",
        "O problema deve cobrir a ementa e os objetivos da RP; de preferência, usar IA já aprendida."
      ] },
      { t: "Extensão e EaD", p: 246, itens: [
        "Registre carga horária, datas, frequência e resultado das atividades de extensão do seu componente.",
        "Na carga a distância, você é o docente-tutor: mediação, materiais e acompanhamento contínuo.",
        "Nos três primeiros semestres, use exemplos reais e contextualizados de IA."
      ] }
    ], agenda: [
      ["inicio", "Publicar o plano de ensino", "Critérios, instrumentos, recuperação e, se houver, carga e ações de extensão."],
      ["meio", "Marco intermediário e recuperação paralela", "RP: marco com avaliação individual e de grupo. Demais: ofereça recuperação."],
      ["fim", "Fechar notas, frequência e extensão", "Registre notas, frequência e horas de extensão no sistema acadêmico."]
    ] },
    { id: "coordenacao", nome: "Coordenação de Curso", ico: "🧭", resumo: "Quem executa, acolhe e decide em primeira instância.", blocos: [
      { t: "Atribuições", p: 175, itens: [
        "Titular e substituto eleitos pela comunidade do curso, com mandato de 2 anos.",
        "Preside a Comissão de Curso e integra o NDE.",
        "Primeira instância de apoio aos docentes e de casos omissos (ACG, extraordinário saber)."
      ] },
      { t: "Acolhida", p: 62, itens: [
        "Todo semestre: acolhida dos ingressantes com apresentação do PPC, do perfil do egresso e das normas."
      ] },
      { t: "Extraordinário saber (Apêndice E)", p: 241, itens: [
        "Divulgar a data-limite de pedidos com pelo menos 30 dias corridos de antecedência.",
        "Emitir parecer em até 5 dias úteis e compor banca de 3 docentes da Comissão em até 5 dias úteis.",
        "Notificar o resultado final ao estudante e encaminhar à Secretaria Acadêmica."
      ] }
    ], agenda: [
      ["inicio", "Acolhida dos ingressantes", "Apresentar o PPC, perfil do egresso e normas acadêmicas."],
      ["inicio", "Divulgar prazo de extraordinário saber", "Pelo menos 30 dias corridos antes da data-limite."],
      ["fim", "Encargos docentes do próximo semestre", "Levar a distribuição para apreciação da Comissão de Curso."]
    ] },
    { id: "nde", nome: "NDE", ico: "🧩", resumo: "Quem cuida do PPC vivo.", blocos: [
      { t: "Composição (Apêndice G)", p: 254, itens: [
        "No mínimo 5 docentes do curso (hoje, 6), escolhidos pela Comissão a cada 3 anos, com renovação parcial.",
        "Pelo menos 60% com pós-graduação stricto sensu e 20% em tempo integral; coordenador e substituto são membros.",
        "Presidente e secretário eleitos entre os pares; agenda de reuniões definida a cada semestre, quórum de 3."
      ] },
      { t: "Atribuições", p: 254, itens: [
        "Conceber, consolidar e atualizar o PPC, submetendo as propostas à Comissão de Curso.",
        "Zelar pelas diretrizes do CNE, do MEC e da SBC e pela integração interdisciplinar do currículo.",
        "Organizar e acompanhar a avaliação do curso e das disciplinas, junto com a CPA."
      ] },
      { t: "Láurea Acadêmica, fase 1 (Apêndice B)", p: 227, itens: [
        "Selecionar candidatos: média ≥ 8,5, TCC II ≥ 9,0, nenhuma reprovação e pelo menos 500 h de ACG."
      ] }
    ], agenda: [
      ["inicio", "Definir a agenda de reuniões do NDE", "Quórum mínimo de 3 membros."],
      ["fim", "Avaliação do curso e das disciplinas", "Analisar resultados com a CPA e propor ajustes ao PPC."]
    ] },
    { id: "comissao", nome: "Comissão de Curso", ico: "🏛️", resumo: "O colegiado máximo do curso.", blocos: [
      { t: "Funcionamento (Apêndice H)", p: 257, itens: [
        "Coordenador, docentes do curso e representantes discentes e técnicos.",
        "Reuniões ordinárias mensais, quórum de 50% dos membros, convocação com 48 h de antecedência.",
        "Decisões por 50% + 1 dos votos válidos dos presentes; reuniões abertas à comunidade."
      ] },
      { t: "Decide sobre", p: 257, itens: [
        "Propostas do NDE: atualização do PPC, autoavaliação, reestruturação e normas internas.",
        "Planos de ensino (todo semestre), encargos docentes e subcomissões (ACG, extensão).",
        "Criar, alterar ou excluir CCCGs sem reforma curricular; aproveitar componentes externos como CCCG.",
        "Láurea Acadêmica (fase 2), ACGs não previstas na tabela e recursos de extraordinário saber."
      ] }
    ], agenda: [
      ["mensal", "Reunião ordinária da Comissão de Curso", "Convocação com 48 h de antecedência; quórum de 50%."],
      ["inicio", "Avaliar os planos de ensino", "Avaliação semestral dos planos de todos os componentes."]
    ] },
    { id: "tcc", nome: "Coordenação de TCC", ico: "🎓", resumo: "Do pedido de matrícula à biblioteca.", blocos: [
      { t: "Atribuições (Apêndice C, Art. 5º)", p: 229, itens: [
        "Planejar o Calendário de TCC e registrar as etapas.",
        "Instruir os matriculados, a cada início de semestre, sobre normas e requisitos.",
        "Acompanhar bancas e avaliações; substituir orientador em impedimento definitivo.",
        "Receber as versões finais e encaminhá-las à Biblioteca; divulgar autores e orientadores ao fim do semestre."
      ] },
      { t: "Regras que mais aparecem", p: 229, itens: [
        "TCC I: 1.600 h integralizadas e proposta simplificada com anuência de um orientador do curso.",
        "TCC II: aprovação no TCC I.",
        "Banca: no mínimo 3 avaliadores, com o orientador e pelo menos um membro da Comissão.",
        "Apresentação de até 30 min; aprovado com média ≥ 6,0, salvo se 2 ou mais avaliadores reprovarem.",
        "Artigo publicado pode ser aproveitado se o estudante for o primeiro autor; inglês é permitido."
      ] }
    ], agenda: [
      ["inicio", "Publicar o Calendário de TCC e instruir os matriculados", "Normas, formatos (monografia ou artigo) e prazos."],
      ["fim", "Seminários de Andamento (TCC I) e Final (TCC II)", "Bancas com no mínimo 3 avaliadores."],
      ["fim", "Versões finais para a Biblioteca", "Receber os PDFs corrigidos e o parecer final do orientador."]
    ] },
    { id: "acg", nome: "Coordenação de ACG", ico: "🗂️", resumo: "Validação das atividades complementares.", blocos: [
      { t: "Atribuições (Apêndice A)", p: 210, itens: [
        "Receber, analisar e validar os pedidos (Formulário de Solicitação de ACG) com os comprovantes.",
        "Informar à Secretaria nome, matrícula, grupo e horas de cada atividade; frações são arredondadas.",
        "Até 2 h semanais de encargo; aproveitamento de ACGs de outros cursos mediante pedido."
      ] },
      { t: "Regras de cômputo", p: 213, itens: [
        "Total de 360 h, com mínimo de 10% nos grupos I (ensino), II (pesquisa) e IV (cultura, sociedade e gestão).",
        "Horas de extensão já usadas na ACEE não contam no grupo III.",
        "Atividades fora da tabela vão para a Comissão de Curso."
      ] }
    ], agenda: [
      ["meio", "Período de registro de ACGs", "Receber e analisar os formulários no prazo do calendário acadêmico."]
    ] },
    { id: "extensao", nome: "Coordenação de Extensão", ico: "🤝", resumo: "Os 10,28% de extensão no currículo.", blocos: [
      { t: "Como a extensão se distribui", p: 53, itens: [
        "330 h no total: 270 h vinculadas (ACEV) em RP I, II, V e VI e 60 h específicas (ACEE).",
        "Pelo menos 80% em projetos e programas; recomenda-se concluir até o 6º semestre.",
        "As ações precisam estar registradas na Pró-Reitoria de Extensão e Cultura."
      ] },
      { t: "Atribuições (Apêndice F)", p: 246, itens: [
        "Apresentar a oferta aos estudantes e avaliar o caráter formativo das ações.",
        "Unipampa Cidadã: definir instituições parceiras e receber certificado e relatório.",
        "Validar extensão feita em outras instituições; de 2 a 8 h semanais de encargo."
      ] }
    ], agenda: [
      ["inicio", "Apresentar a oferta de extensão", "Unipampa Cidadã e ações vinculadas às RPs."],
      ["fim", "Validar horas de extensão", "Certificados e relatórios do Unipampa Cidadã e aproveitamentos."]
    ] },
    { id: "estagios", nome: "Estágios", ico: "💼", resumo: "Estágio não obrigatório, que vira ACG.", blocos: [
      { t: "O que o PPC prevê", p: 213, itens: [
        "Não há estágio obrigatório na matriz do BIA.",
        "Estágio não obrigatório conta como ACG: 1 h para cada hora comprovada, em ensino, pesquisa, extensão, cultura ou iniciação ao trabalho.",
        "Comprovação: termo de compromisso e termo de realização de estágio.",
        "A Comissão de Curso pode indicar uma Coordenação de Estágio (coordenações complementares)."
      ] }
    ], agenda: [] }
  ];

  return { PDF, VERSAO, EIXOS, SBC, CCOG, CCCG, VAGAS_CCCG, HORAS, DOC, TRILHA, REGRAS_ALUNO, PAPEIS };
})();
