import type { Opening } from '../types/chess';

export const WHITE_OPENINGS: Opening[] = [
  {
    id: 'italiana',
    eco: 'C50',
    name: 'Abertura Italiana',
    side: 'w',
    summary: 'Controle central clássico e pressão rápida em f7.',
    middlegamePly: 8,
    transpositionFens: [
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b',
      'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b',
    ],
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: {
          d2d4: 'Esse lance abre jogos de Peão da Dama (como o Gambito da Dama). Agora estamos treinando a Abertura Italiana — comece com o peão do rei.',
          c2c4: 'Essa é a Abertura Inglesa, não a Italiana. Comece avançando o peão do rei.',
          g1f3: 'Essa é a Abertura Réti. Para a Italiana, abrimos primeiro com o peão do rei.',
        },
        fallbackWrong: 'Esse lance foge da Abertura Italiana. Comece ocupando o centro com o peão do rei.',
      },
      {
        ply: 2,
        expected: ['g1f3'],
        wrongMap: {
          f1c4: 'Essa é a Abertura do Bispo. Na Italiana desenvolvemos o cavalo primeiro para já pressionar e5.',
          b1c3: 'Essa é a Abertura de Viena. Na Italiana atacamos o peão central com o cavalo.',
          f2f4: 'Esse é o Gambito do Rei — ótimo, mas agora estamos focando na Italiana.',
          d2d4: 'Esse é o Gambito do Centro. Na Italiana desenvolvemos o cavalo do rei primeiro.',
        },
        fallbackWrong: 'Esse lance sai da Italiana. Desenvolva o cavalo atacando o peão de e5.',
      },
      {
        ply: 4,
        expected: ['f1c4'],
        wrongMap: {
          f1b5: 'Essa é a Ruy Lopez (Espanhola) — excelente abertura, mas não é a Italiana que estamos aprendendo agora.',
          d2d4: 'Essa é a Abertura Escocesa. Na Italiana o bispo vai agora para a diagonal mirando f7.',
          b1c3: 'Essa leva aos Quatro Cavalos. Para a Italiana, desenvolva o bispo mirando f7.',
        },
        fallbackWrong: 'Quase lá — falta colocar o bispo na diagonal clássica da Italiana mirando f7.',
      },
    ],
    lines: [
      {
        id: 'italiana_giuoco_piano',
        label: 'Giuoco Piano (3...Bc5)',
        frequencyWeight: 50,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'f8c5', 7: 'g8f6' },
        validContinuations: {
          c2c3: 'Boa! Você entrou no Giuoco Piano preparando d4 para dominar o centro. Agora o jogo segue livre.',
          d2d3: 'Sólido! Você caiu naturalmente no Giuoco Pianissimo — estrutura segura para manobrar no meio-jogo.',
          e1g1: 'Roque rápido e seguro. Continuação natural, seguimos para o meio-jogo!',
          b1c3: 'Desenvolvimento clássico de peças. A partir daqui o jogo é seu.',
        },
      },
      {
        id: 'italiana_dois_cavalos',
        label: 'Defesa dos Dois Cavalos (3...Cf6)',
        frequencyWeight: 32,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'g8f6', 7: 'f8c5' },
        validContinuations: {
          d2d3: 'Boa escolha contra os Dois Cavalos! Protege e4 com segurança e evita complicações precoces.',
          f3g5: 'Você entrou no ataque direto a f7! Linha afiada — vamos ver como você conduz.',
          b1c3: 'Natural, transpondo para os Quatro Cavalos Italianos. Seguimos!',
          e1g1: 'Roque seguro mantendo o centro vivo. Pode seguir jogando.',
        },
      },
      {
        id: 'italiana_hungara',
        label: 'Defesa Húngara (3...Be7)',
        frequencyWeight: 18,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'f8e7', 7: 'g8f6' },
        validContinuations: {
          d2d4: 'Excelente leitura! Como o adversário jogou passivo com Be7, você tomou o centro inteiro.',
          c2c3: 'Bom plano preparando dominar o centro com d4. Seguimos!',
          e1g1: 'Roque sólido mantendo vantagem de espaço.',
        },
      },
    ],
  },

  {
    id: 'ruy_lopez',
    eco: 'C60',
    name: 'Ruy Lopez (Espanhola)',
    side: 'w',
    summary: 'Pressão duradoura sobre o defensor do centro em c6.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: { d2d4: 'Esse lance inicia aberturas de Peão da Dama. A Ruy Lopez começa com o peão do rei.' },
        fallbackWrong: 'Para a Ruy Lopez, comece ocupando o centro com o peão do rei.',
      },
      {
        ply: 2,
        expected: ['g1f3'],
        wrongMap: { f1c4: 'Essa é a Abertura do Bispo. Na Ruy Lopez desenvolvemos o cavalo do rei primeiro.' },
        fallbackWrong: 'Desenvolva o cavalo pressionando o peão central de e5.',
      },
      {
        ply: 4,
        expected: ['f1b5'],
        wrongMap: {
          f1c4: 'Essa é a Abertura Italiana! Agora estamos treinando a Ruy Lopez, pressionando o cavalo de c6.',
          d2d4: 'Essa é a Abertura Escocesa. Na Ruy Lopez o bispo pressiona o cavalo em c6.',
        },
        fallbackWrong: 'O lance assinatura da Ruy Lopez é trazer o bispo pressionando o cavalo de c6.',
      },
    ],
    lines: [
      {
        id: 'ruy_morphy',
        label: 'Defesa Morphy (3...a6)',
        frequencyWeight: 60,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'a7a6', 7: 'g8f6' },
        validContinuations: {
          b5a4: 'Perfeito! Mantém a tensão na diagonal — é a linha principal da Espanhola.',
          b5c6: 'Variante das Trocas! Você danifica a estrutura adversária pensando no final.',
        },
      },
      {
        id: 'ruy_berlim',
        label: 'Defesa Berlim (3...Cf6)',
        frequencyWeight: 40,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'g8f6', 7: 'f6e4' },
        validContinuations: {
          e1g1: 'Clássico contra a Berlim! Protege o rei e prepara recuperar e4 com iniciativa.',
          d2d3: 'Anti-Berlim sólida: defende e4 sem ceder o centro. Pode seguir jogando!',
        },
      },
    ],
  },

  {
    id: 'gambito_dama',
    eco: 'D06',
    name: 'Gambito da Dama',
    side: 'w',
    summary: 'Pressão imediata no centro com c4 contra 1...d5.',
    middlegamePly: 8,
    transpositionFens: ['rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b'],
    setup: [
      {
        ply: 0,
        expected: ['d2d4'],
        wrongMap: { e2e4: 'Esse lance abre jogos de Peão do Rei. O Gambito da Dama começa avançando o peão da dama.' },
        fallbackWrong: 'No Gambito da Dama, comece ocupando o centro com o peão da dama.',
      },
      {
        ply: 2,
        expected: ['c2c4'],
        wrongMap: {
          c1f4: 'Esse é o Sistema Londres! Muito sólido, mas agora estamos focando no Gambito da Dama.',
          g1f3: 'Cavalo em f3 é bom, mas no Gambito da Dama oferecemos o peão de c4 já no segundo lance.',
        },
        fallbackWrong: 'Desafie imediatamente o peão central adversário com o peão da coluna c.',
      },
    ],
    lines: [
      {
        id: 'qd_recusado',
        label: 'Recusado (2...e6)',
        frequencyWeight: 50,
        botReplies: { 1: 'd7d5', 3: 'e7e6', 5: 'g8f6' },
        validContinuations: {
          b1c3: 'Clássico! Aumenta a pressão direta sobre d5. Agora o meio-jogo é seu.',
          g1f3: 'Desenvolvimento natural mantendo a tensão central. Seguimos!',
        },
      },
      {
        id: 'qd_eslava',
        label: 'Defesa Eslava (2...c6)',
        frequencyWeight: 30,
        botReplies: { 1: 'd7d5', 3: 'c7c6', 5: 'g8f6' },
        validContinuations: {
          g1f3: 'Natural contra a Eslava, desenvolvendo sem dar alvos.',
          b1c3: 'Boa pressão central contra a Eslava. Pode seguir jogando!',
        },
      },
      {
        id: 'qd_aceito',
        label: 'Aceito (2...dxc4)',
        frequencyWeight: 20,
        botReplies: { 1: 'd7d5', 3: 'd5c4', 5: 'g8f6' },
        validContinuations: {
          g1f3: 'Ótimo! Controla e5 e recupera o peão com calma depois.',
          e2e3: 'Direto ao ponto: já abre a diagonal do bispo para recuperar c4.',
          e2e4: 'Agressivo! Toma o centro inteiro aproveitando que o adversário cedeu d5.',
        },
      },
    ],
  },

  {
    id: 'londres',
    eco: 'D00',
    name: 'Sistema Londres',
    side: 'w',
    summary: 'Estrutura sólida de pirâmide com Bf4, e3 e Cf3.',
    middlegamePly: 8,
    transpositionFens: ['rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b'],
    setup: [
      {
        ply: 0,
        expected: ['d2d4'],
        wrongMap: { e2e4: 'O Sistema Londres começa com o peão da dama, não o peão do rei.' },
        fallbackWrong: 'Comece o Sistema Londres com o peão da dama no centro.',
      },
      {
        ply: 2,
        expected: ['c1f4', 'g1f3'],
        wrongMap: { c2c4: 'Esse é o Gambito da Dama! No Sistema Londres tiramos o bispo de casas escuras para f4.' },
        fallbackWrong: 'No Sistema Londres, tire o bispo para f4 (ou desenvolva Cf3 antes de Bf4).',
      },
    ],
    lines: [
      {
        id: 'londres_classica',
        label: 'Resposta Clássica (2...Cf6)',
        frequencyWeight: 60,
        botReplies: { 1: 'd7d5', 3: 'g8f6', 5: 'e7e6' },
        validContinuations: {
          e2e3: 'Estrutura clássica do Londres! Agora você tem base firme para Cf3, Cd2 e c3.',
          g1f3: 'Desenvolvimento limpo mantendo toda a flexibilidade do Sistema Londres.',
          c1f4: 'Bispo em f4 completando a transposição para o Londres! Segue o jogo.',
        },
      },
      {
        id: 'londres_c5',
        label: 'Desafio com c5 (2...c5)',
        frequencyWeight: 40,
        botReplies: { 1: 'd7d5', 3: 'c7c5', 5: 'b8c6' },
        validContinuations: {
          e2e3: 'Mantém a pirâmide intacta mesmo sob pressão em d4. Segue o jogo!',
          c2c3: 'Reforça o ponto d4 imediatamente. Bem sólido!',
        },
      },
    ],
  },

  {
    id: 'escocesa',
    eco: 'C45',
    name: 'Abertura Escocesa',
    side: 'w',
    summary: 'Ruptura central imediata com 3.d4 para jogo aberto e ativo.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: { d2d4: 'A Escocesa começa com 1.e4 para depois romper no centro com d4.' },
        fallbackWrong: 'Comece com o peão do rei no centro.',
      },
      {
        ply: 2,
        expected: ['g1f3'],
        wrongMap: {},
        fallbackWrong: 'Desenvolva o cavalo do rei pressionando e5.',
      },
      {
        ply: 4,
        expected: ['d2d4'],
        wrongMap: {
          f1c4: 'Essa é a Abertura Italiana. Na Escocesa abrimos o centro imediatamente com d4.',
          f1b5: 'Essa é a Ruy Lopez. Na Escocesa o golpe central vem agora com o peão da dama.',
        },
        fallbackWrong: 'O lance da Escocesa é desafiar o centro imediatamente avançando o peão da dama.',
      },
    ],
    lines: [
      {
        id: 'escocesa_classica',
        label: 'Linha Principal (3...exd4)',
        frequencyWeight: 100,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'e5d4', 7: 'f8c5' },
        validContinuations: {
          f3d4: 'Boa! Recupera o peão central com peças super ativas. A partir daqui o jogo segue livre.',
          f1c4: 'Gambito Escocês! Sacrifica o peão temporariamente por desenvolvimento explosivo.',
        },
      },
    ],
  },

  {
    id: 'inglesa',
    eco: 'A10',
    name: 'Abertura Inglesa',
    side: 'w',
    summary: 'Controle flexível de d5 pelo flanco com 1.c4.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['c2c4'],
        wrongMap: {
          e2e4: 'Essa é uma abertura de Peão do Rei. A Inglesa começa pelo flanco da dama com c4.',
          d2d4: 'Essa é de Peão da Dama. Na Inglesa começamos com c4 para controlar d5 de lado.',
        },
        fallbackWrong: 'A Abertura Inglesa começa avançando o peão da coluna c duas casas.',
      },
      {
        ply: 2,
        expected: ['b1c3', 'g2g3', 'g1f3'],
        wrongMap: {},
        fallbackWrong: 'Na Inglesa, desenvolva Cc3, Cf3 ou prepare o fianqueto com g3.',
      },
    ],
    lines: [
      {
        id: 'inglesa_reversa',
        label: 'Siciliana Reversa (1...e5)',
        frequencyWeight: 55,
        botReplies: { 1: 'e7e5', 3: 'g8f6', 5: 'b8c6' },
        validContinuations: {
          g2g3: 'Fianqueto clássico da Inglesa — o bispo em g2 vai dominar a grande diagonal!',
          g1f3: 'Desenvolvimento ativo pressionando o centro. Segue o jogo livre!',
          b1c3: 'Reforça o controle sobre a casa d5. Muito bom!',
        },
      },
      {
        id: 'inglesa_simetrica',
        label: 'Simétrica (1...c5)',
        frequencyWeight: 45,
        botReplies: { 1: 'c7c5', 3: 'b8c6', 5: 'g7g6' },
        validContinuations: {
          g2g3: 'Fianqueto sólido na Variante Simétrica. Pode seguir jogando!',
          g1f3: 'Flexível — permite romper com d4 no momento certo.',
        },
      },
    ],
  },

  {
    id: 'viena',
    eco: 'C25',
    name: 'Abertura de Viena',
    side: 'w',
    summary: 'Desenvolvimento rápido com 2.Cc3 preparando o golpe f4.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: { d2d4: 'A Viena começa com o peão do rei.' },
        fallbackWrong: 'Comece com o peão do rei no centro.',
      },
      {
        ply: 2,
        expected: ['b1c3'],
        wrongMap: {
          g1f3: 'Com Cf3 você entra em Italiana/Ruy Lopez. Na Viena desenvolvemos o cavalo da dama primeiro.',
          f2f4: 'Esse é o Gambito do Rei imediato. Na Viena protegemos e4 com Cc3 antes.',
        },
        fallbackWrong: 'O lance da Abertura de Viena é desenvolver o cavalo da dama para c3.',
      },
    ],
    lines: [
      {
        id: 'viena_falkbeer',
        label: 'Contra 2...Cf6',
        frequencyWeight: 65,
        botReplies: { 1: 'e7e5', 3: 'g8f6', 5: 'd7d5' },
        validContinuations: {
          f2f4: 'Gambito de Viena! Agressivo e temático, atacando o centro imediatamente.',
          f1c4: 'Jogo de Viena posicional, mirando f7 com calma. Segue o jogo!',
        },
      },
      {
        id: 'viena_cc6',
        label: 'Contra 2...Cc6',
        frequencyWeight: 35,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'f8c5' },
        validContinuations: {
          f1c4: 'Ótimo! Prepara Dg4 ou f4 mantendo iniciativa.',
          f2f4: 'Gambito de Viena aceito/recusado — ataque direto pela coluna f.',
        },
      },
    ],
  },

  {
    id: 'gambito_rei',
    eco: 'C30',
    name: 'Gambito do Rei',
    side: 'w',
    summary: 'Ataque romântico sacrificando o peão de f4 por domínio central.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: {},
        fallbackWrong: 'O Gambito do Rei começa com 1.e4.',
      },
      {
        ply: 2,
        expected: ['f2f4'],
        wrongMap: {
          g1f3: 'Com Cf3 entramos na Italiana/Espanhola. No Gambito do Rei oferecemos logo o peão de f4.',
        },
        fallbackWrong: 'Ofereça o peão da coluna f duas casas para desviar e5.',
      },
    ],
    lines: [
      {
        id: 'kg_aceito',
        label: 'Gambito Aceito (2...exf4)',
        frequencyWeight: 65,
        botReplies: { 1: 'e7e5', 3: 'e5f4', 5: 'g7g5' },
        validContinuations: {
          g1f3: 'Essencial! Impede Dh4+ e prepara dominar o centro com d4.',
          f1c4: 'Gambito do Bispo! Corajoso e cheio de tática.',
        },
      },
      {
        id: 'kg_recusado',
        label: 'Gambito Recusado (2...Bc5)',
        frequencyWeight: 35,
        botReplies: { 1: 'e7e5', 3: 'f8c5', 5: 'd7d6' },
        validContinuations: {
          g1f3: 'Sólido contra o Gambito Recusado, pressionando e5.',
        },
      },
    ],
  },

  {
    id: 'reti',
    eco: 'A04',
    name: 'Abertura Réti',
    side: 'w',
    summary: 'Controle hipermoderno do centro à distância com 1.Cf3 e fianqueto.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['g1f3'],
        wrongMap: {
          e2e4: 'Essa é abertura de Peão do Rei. A Réti começa direto com o cavalo do rei.',
          d2d4: 'Essa é de Peão da Dama. Na Réti adiamos d4 e saímos com Cf3.',
        },
        fallbackWrong: 'A Abertura Réti começa desenvolvendo o cavalo do rei para f3.',
      },
      {
        ply: 2,
        expected: ['c2c4', 'g2g3'],
        wrongMap: {},
        fallbackWrong: 'Na Réti, continue com c4 (atacando d5) ou g3 (preparando o fianqueto).',
      },
    ],
    lines: [
      {
        id: 'reti_d5',
        label: 'Contra 1...d5',
        frequencyWeight: 100,
        botReplies: { 1: 'd7d5', 3: 'e7e6', 5: 'g8f6' },
        validContinuations: {
          g2g3: 'Perfeito! Prepara Bg2 controlando todo o centro de longe.',
          c2c4: 'Golpe temático da Réti desafiando d5 pelo flanco.',
          b2b3: 'Duplo fianqueto hipermoderno! Jogo bem rico.',
        },
      },
    ],
  },

  {
    id: 'catala',
    eco: 'E00',
    name: 'Abertura Catalã',
    side: 'w',
    summary: 'Pressão posicional de longo prazo combinando Gambito da Dama + Bg2.',
    middlegamePly: 8,
    transpositionFens: ['rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR b'],
    setup: [
      {
        ply: 0,
        expected: ['d2d4', 'g1f3', 'c2c4'],
        wrongMap: { e2e4: 'A Catalã nasce de estruturas de 1.d4/c4/Cf3 com fianqueto do rei.' },
        fallbackWrong: 'Comece a Catalã com d4 (ou Cf3/c4 por transposição).',
      },
      {
        ply: 2,
        expected: ['c2c4', 'd2d4'],
        wrongMap: {},
        fallbackWrong: 'Complete a estrutura central com c4 e d4.',
      },
      {
        ply: 4,
        expected: ['g2g3'],
        wrongMap: {
          b1c3: 'Com Cc3 você entra no Gambito da Dama tradicional. A marca da Catalã é o fianqueto com g3.',
        },
        fallbackWrong: 'Agora o lance assinatura da Catalã: g3 para colocar o bispo na grande diagonal.',
      },
    ],
    lines: [
      {
        id: 'catala_principal',
        label: 'Linha Principal (3...d5)',
        frequencyWeight: 100,
        botReplies: { 1: 'g8f6', 3: 'e7e6', 5: 'd7d5', 7: 'f8e7' },
        validContinuations: {
          f1g2: 'O famoso bispo Catalão entrou na grande diagonal! Agora o meio-jogo é seu.',
          g1f3: 'Desenvolvimento sólido antes de colocar o bispo em g2.',
        },
      },
    ],
  },

  {
    id: 'quatro_cavalos',
    eco: 'C47',
    name: 'Abertura dos Quatro Cavalos',
    side: 'w',
    summary: 'Desenvolvimento simétrico, clássico e muito seguro.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: {},
        fallbackWrong: 'Comece ocupando o centro com o peão do rei.',
      },
      {
        ply: 2,
        expected: ['g1f3'],
        wrongMap: {},
        fallbackWrong: 'Desenvolva o primeiro cavalo para f3.',
      },
      {
        ply: 4,
        expected: ['b1c3'],
        wrongMap: {
          f1c4: 'Essa é a Italiana. Nos Quatro Cavalos trazemos o segundo cavalo para c3.',
          f1b5: 'Essa é a Ruy Lopez. Nos Quatro Cavalos desenvolvemos o cavalo da dama.',
        },
        fallbackWrong: 'Desenvolva o cavalo da dama para c3.',
      },
    ],
    lines: [
      {
        id: 'qc_espanhola',
        label: 'Quatro Cavalos (3...Cf6)',
        frequencyWeight: 100,
        botReplies: { 1: 'e7e5', 3: 'b8c6', 5: 'g8f6', 7: 'f8b4' },
        validContinuations: {
          f1b5: 'Quatro Cavalos Espanhola! Pressão elegante sobre e5.',
          d2d4: 'Quatro Cavalos Escocesa! Abre o centro imediatamente.',
          f1c4: 'Quatro Cavalos Italiana — posição ativa e harmoniosa.',
        },
      },
    ],
  },

  {
    id: 'abertura_bispo',
    eco: 'C23',
    name: 'Abertura do Bispo',
    side: 'w',
    summary: 'Saída imediata do bispo para c4 mantendo f4 e flexibilidade central.',
    middlegamePly: 8,
    setup: [
      {
        ply: 0,
        expected: ['e2e4'],
        wrongMap: {},
        fallbackWrong: 'Comece com o peão do rei no centro.',
      },
      {
        ply: 2,
        expected: ['f1c4'],
        wrongMap: {
          g1f3: 'Com Cf3 entramos na Italiana/Espanhola. Na Abertura do Bispo tiramos o bispo já no lance 2.',
        },
        fallbackWrong: 'Tire o bispo do rei imediatamente para c4 mirando f7.',
      },
    ],
    lines: [
      {
        id: 'bispo_berlim',
        label: 'Defesa Berlim (2...Cf6)',
        frequencyWeight: 100,
        botReplies: { 1: 'e7e5', 3: 'g8f6', 5: 'b8c6' },
        validContinuations: {
          d2d3: 'Sólido! Defende e4 e prepara f4 ou Cf3 com tranquilidade.',
          b1c3: 'Transpõe para uma Viena muito flexível. Seguimos!',
          d2d4: 'Gambito Urusov! Muito dinâmico e tático.',
        },
      },
    ],
  },
];
