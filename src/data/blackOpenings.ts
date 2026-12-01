import type { Opening } from '../types/chess';

export const BLACK_OPENINGS: Opening[] = [
  {
    id: 'siciliana',
    eco: 'B20',
    name: 'Defesa Siciliana',
    side: 'b',
    summary: 'Luta assimétrica por contra-ataque contra 1.e4.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['c7c5'],
        wrongMap: {
          e7e5: 'Com e5 você entra em jogos abertos clássicos. A Siciliana contra-ataca de forma assimétrica pela coluna c.',
          e7e6: 'Essa é a Defesa Francesa. Agora estamos treinando a Siciliana.',
          c7c6: 'Essa é a Defesa Caro-Kann. Na Siciliana avançamos o peão duas casas.',
        },
        fallbackWrong: 'Na Defesa Siciliana, a resposta característica contra 1.e4 luta por d4 usando o peão de c.',
      },
    ],
    lines: [
      {
        id: 'siciliana_aberta',
        label: 'Siciliana Aberta (2.Cf3)',
        frequencyWeight: 55,
        botReplies: { 0: 'e2e4', 2: 'g1f3', 4: 'd2d4', 6: 'f3d4' },
        validContinuations: {
          d7d6: 'Ótimo! Prepara a Najdorf ou o Dragão controlando e5. Seguimos!',
          b8c6: 'Desenvolvimento ativo controlando d4 e e5. Muito bom!',
          e7e6: 'Siciliana flexível (Paulsen/Taimanov). Pode seguir jogando!',
        },
      },
      {
        id: 'siciliana_alapin',
        label: 'Variante Alapin (2.c3)',
        frequencyWeight: 25,
        botReplies: { 0: 'e2e4', 2: 'c2c3', 4: 'e4d5' },
        validContinuations: {
          g8f6: 'Excelente resposta contra a Alapin! Já ataca e4 imediatamente.',
          d7d5: 'Contra-golpe direto no centro contra a Alapin. Muito bom!',
        },
      },
      {
        id: 'siciliana_fechada',
        label: 'Siciliana Fechada (2.Cc3)',
        frequencyWeight: 20,
        botReplies: { 0: 'e2e4', 2: 'b1c3', 4: 'g2g3' },
        validContinuations: {
          b8c6: 'Natural contra a Fechada, reforçando o controle de d4.',
          d7d6: 'Sólido, preparando desenvolvimento harmonioso.',
        },
      },
    ],
  },

  {
    id: 'francesa',
    eco: 'C00',
    name: 'Defesa Francesa',
    side: 'b',
    summary: 'Estrutura resiliente preparando o contra-golpe imediato com d5.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['e7e6'],
        wrongMap: {
          c7c5: 'Essa é a Defesa Siciliana. Na Francesa preparamos d5 com o peão do rei uma casa.',
          c7c6: 'Essa é a Defesa Caro-Kann. Na Francesa apoiamos d5 com o peão de e.',
        },
        fallbackWrong: 'Na Defesa Francesa, o primeiro lance prepara o avanço d5 apoiado pelo peão de e.',
      },
      {
        ply: 3,
        expected: ['d7d5'],
        wrongMap: {},
        fallbackWrong: 'Agora é a hora de desafiar o centro branco avançando o peão da dama para d5.',
      },
    ],
    lines: [
      {
        id: 'francesa_avanco',
        label: 'Variante do Avanço (3.e5)',
        frequencyWeight: 45,
        botReplies: { 0: 'e2e4', 2: 'd2d4', 4: 'e4e5', 6: 'c2c3' },
        validContinuations: {
          c7c5: 'Exato! O golpe temático da Francesa atacando a base da cadeia de peões em d4.',
        },
      },
      {
        id: 'francesa_classica',
        label: 'Clássica (3.Cc3)',
        frequencyWeight: 35,
        botReplies: { 0: 'e2e4', 2: 'd2d4', 4: 'b1c3', 6: 'e4e5' },
        validContinuations: {
          g8f6: 'Pressão clássica sobre e4. Jogo rico pela frente!',
          f8b4: 'Variante Winawer! Crava o cavalo e desequilibra a posição.',
          d5e4: 'Variante Rubinstein — simples, sólida e sem complicações.',
        },
      },
      {
        id: 'francesa_troca',
        label: 'Variante das Trocas (3.exd5)',
        frequencyWeight: 20,
        botReplies: { 0: 'e2e4', 2: 'd2d4', 4: 'e4d5', 6: 'g1f3' },
        validContinuations: {
          e6d5: 'Recaptura natural — posição simétrica e fácil de desenvolver.',
        },
      },
    ],
  },

  {
    id: 'caro_kann',
    eco: 'B10',
    name: 'Defesa Caro-Kann',
    side: 'b',
    summary: 'Sólida contra 1.e4 sem prender o bispo de casas claras.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['c7c6'],
        wrongMap: {
          e7e6: 'Essa é a Defesa Francesa. Na Caro-Kann apoiamos d5 com o peão de c para manter o bispo livre.',
          c7c5: 'Essa é a Siciliana. Na Caro-Kann o peão de c avança apenas uma casa.',
        },
        fallbackWrong: 'Na Caro-Kann, comece preparando d5 com o peão de c uma casa.',
      },
      {
        ply: 3,
        expected: ['d7d5'],
        wrongMap: {},
        fallbackWrong: 'Agora avance o peão da dama para d5 desafiando o centro branco.',
      },
    ],
    lines: [
      {
        id: 'caro_avanco',
        label: 'Variante do Avanço (3.e5)',
        frequencyWeight: 50,
        botReplies: { 0: 'e2e4', 2: 'd2d4', 4: 'e4e5', 6: 'g1f3' },
        validContinuations: {
          c8f5: 'Perfeito! Você tira o bispo de casas claras antes de jogar e6 — essa é a grande vantagem da Caro-Kann.',
          c6c5: 'Agressivo! Já ataca o centro branco imediatamente.',
        },
      },
      {
        id: 'caro_classica',
        label: 'Clássica (3.Cc3)',
        frequencyWeight: 50,
        botReplies: { 0: 'e2e4', 2: 'd2d4', 4: 'b1c3', 6: 'c3e4' },
        validContinuations: {
          d5e4: 'Exato! Abre espaço para desenvolver o bispo em f5 ou o cavalo em d7.',
        },
      },
    ],
  },

  {
    id: 'india_rei',
    eco: 'E60',
    name: 'Defesa Índia do Rei',
    side: 'b',
    summary: 'Fianqueto em g7 e contra-ataque dinâmico no centro contra 1.d4.',
    middlegamePly: 8,
    transpositionFens: ['rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b'],
    setup: [
      {
        ply: 1,
        expected: ['g8f6'],
        wrongMap: {
          d7d5: 'Com d5 você entra no Gambito da Dama/Eslava. A Índia do Rei começa controlando e4 com o cavalo.',
        },
        fallbackWrong: 'Na Índia do Rei, comece desenvolvendo o cavalo do rei para controlar o centro.',
      },
      {
        ply: 3,
        expected: ['g7g6'],
        wrongMap: {
          e7e6: 'Essa encaminha para a Nimzo-Índia ou Índia da Dama. Na Índia do Rei preparamos o fianqueto do bispo.',
        },
        fallbackWrong: 'Prepare a grande diagonal para o seu bispo de casas escuras avançando o peão de g.',
      },
      {
        ply: 5,
        expected: ['f8g7'],
        wrongMap: {},
        fallbackWrong: 'Complete o fianqueto colocando o bispo na grande diagonal em g7.',
      },
    ],
    lines: [
      {
        id: 'kid_classica',
        label: 'Linha Principal (3.Cc3)',
        frequencyWeight: 100,
        botReplies: { 0: 'd2d4', 2: 'c2c4', 4: 'b1c3', 6: 'e2e4' },
        validContinuations: {
          d7d6: 'Perfeito! Segura e5 e prepara o roque seguido de e5 ou c5. Agora é meio-jogo!',
          e8g8: 'Roque imediato! Posição clássica da Índia do Rei, seguimos jogando.',
        },
      },
    ],
  },

  {
    id: 'escandinava',
    eco: 'B01',
    name: 'Defesa Escandinava',
    side: 'b',
    summary: 'Desafio imediato a 1.e4 no primeiro lance para simplificar o centro.',
    middlegamePly: 6,
    setup: [
      {
        ply: 1,
        expected: ['d7d5'],
        wrongMap: {
          c7c5: 'Essa é a Siciliana. A Escandinava desafia e4 diretamente com o peão da dama.',
          e7e5: 'Com e5 você entra em jogos abertos clássicos. Na Escandinava atacamos e4 imediatamente com d5.',
        },
        fallbackWrong: 'Na Defesa Escandinava, desafie 1.e4 já no primeiro lance com o peão da dama.',
      },
    ],
    lines: [
      {
        id: 'escandinava_principal',
        label: 'Linha Principal (2.exd5)',
        frequencyWeight: 100,
        botReplies: { 0: 'e2e4', 2: 'e4d5', 4: 'b1c3' },
        validContinuations: {
          d8d5: 'Clássico! Retoma de dama — depois lembre de recuá-la com segurança para a5 ou d6.',
          g8f6: 'Variante Moderna! Evita expor a dama cedo e recupera d5 com desenvolvimento rápido.',
        },
      },
    ],
  },

  {
    id: 'petroff',
    eco: 'C42',
    name: 'Defesa Petroff (Russa)',
    side: 'b',
    summary: 'Contra-ataque simétrico sobre e4 com 2...Cf6 — super sólida.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['e7e5'],
        wrongMap: { c7c5: 'Essa é a Siciliana. A Petroff começa respondendo simetricamente com e5.' },
        fallbackWrong: 'Responda a 1.e4 ocupando o centro com e5.',
      },
      {
        ply: 3,
        expected: ['g8f6'],
        wrongMap: {
          b8c6: 'Com Cc6 você entra na Italiana/Espanhola. Na Petroff contra-atacamos e4 imediatamente com Cf6.',
        },
        fallbackWrong: 'Na Petroff, ao invés de defender e5, contra-ataque e4 com o cavalo do rei.',
      },
    ],
    lines: [
      {
        id: 'petroff_classica',
        label: 'Clássica (3.Cxe5)',
        frequencyWeight: 100,
        botReplies: { 0: 'e2e4', 2: 'g1f3', 4: 'f3e5', 6: 'e5f3' },
        validContinuations: {
          d7d6: 'Exato! Nunca recapture e4 imediatamente (3...Cxe4? leva a 4.De2!). Expulsar o cavalo com d6 primeiro é a chave da Petroff.',
        },
      },
    ],
  },

  {
    id: 'eslava',
    eco: 'D10',
    name: 'Defesa Eslava',
    side: 'b',
    summary: 'Apoia d5 com c6 mantendo o bispo de casas claras livre.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['d7d5'],
        wrongMap: {},
        fallbackWrong: 'Responda a 1.d4 ocupando o centro com d5.',
      },
      {
        ply: 3,
        expected: ['c7c6'],
        wrongMap: {
          e7e6: 'Essa é o Gambito da Dama Recusado. Na Eslava defendemos d5 com c6 para não trancar o bispo de c8.',
          d5c4: 'Esse é o Gambito da Dama Aceito. Na Eslava mantemos o ponto forte em d5 com c6.',
        },
        fallbackWrong: 'Defenda o peão de d5 avançando o peão de c uma casa.',
      },
    ],
    lines: [
      {
        id: 'eslava_principal',
        label: 'Linha Principal (3.Cf3)',
        frequencyWeight: 100,
        botReplies: { 0: 'd2d4', 2: 'c2c4', 4: 'g1f3', 6: 'b1c3' },
        validContinuations: {
          g8f6: 'Sólido e clássico! Prepara Bf5 ou dxc4 no momento certo.',
        },
      },
    ],
  },

  {
    id: 'nimzo_india',
    eco: 'E20',
    name: 'Defesa Nimzo-Índia',
    side: 'b',
    summary: 'Cravada estratégica com Bb4 controlando e4 sem ceder o centro.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['g8f6'],
        wrongMap: {},
        fallbackWrong: 'Comece desenvolvendo o cavalo do rei para controlar e4.',
      },
      {
        ply: 3,
        expected: ['e7e6'],
        wrongMap: {
          g7g6: 'Essa leva à Índia do Rei ou Grünfeld. Na Nimzo-Índia abrimos a diagonal do bispo com e6.',
        },
        fallbackWrong: 'Avance e6 para liberar o bispo de casas escuras.',
      },
      {
        ply: 5,
        expected: ['f8b4'],
        wrongMap: {
          d7d5: 'Com d5 você transpõe para o Gambito da Dama Recusado. A Nimzo-Índia crava o cavalo em c3.',
        },
        fallbackWrong: 'O lance assinatura da Nimzo-Índia é cravar o cavalo de c3 com o bispo.',
      },
    ],
    lines: [
      {
        id: 'nimzo_principal',
        label: 'Variante Rubinstein (4.e3)',
        frequencyWeight: 100,
        botReplies: { 0: 'd2d4', 2: 'c2c4', 4: 'b1c3', 6: 'e2e3' },
        validContinuations: {
          e8g8: 'Roque rápido mantendo todas as opções centrais (d5 ou c5). Excelente!',
          c7c5: 'Pressão imediata contra o centro branco. Segue o jogo!',
          d7d5: 'Toma espaço no centro mantendo a cravada.',
        },
      },
    ],
  },

  {
    id: 'grunfeld',
    eco: 'D80',
    name: 'Defesa Grünfeld',
    side: 'b',
    summary: 'Contra-ataque hipermoderno destruindo o centro branco com 3...d5.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['g8f6'],
        wrongMap: {},
        fallbackWrong: 'Comece com Cf6 controlando e4.',
      },
      {
        ply: 3,
        expected: ['g7g6'],
        wrongMap: {},
        fallbackWrong: 'Prepare o fianqueto com g6.',
      },
      {
        ply: 5,
        expected: ['d7d5'],
        wrongMap: {
          f8g7: 'Com Bg7 imediato você entra na Índia do Rei. A marca da Grünfeld é golpear o centro já com 3...d5.',
        },
        fallbackWrong: 'O golpe da Grünfeld é desafiar o centro imediatamente com d5.',
      },
    ],
    lines: [
      {
        id: 'grunfeld_troca',
        label: 'Variante das Trocas (4.cxd5)',
        frequencyWeight: 100,
        botReplies: { 0: 'd2d4', 2: 'c2c4', 4: 'b1c3', 6: 'c4d5' },
        validContinuations: {
          f6d5: 'Perfeito! Depois de e4 Cxc3 bxc3, seu bispo em g7 e o golpe c5 vão bombardear o centro branco.',
        },
      },
    ],
  },

  {
    id: 'pirc',
    eco: 'B07',
    name: 'Defesa Pirc',
    side: 'b',
    summary: 'Convida as brancas a avançarem o centro para contra-atacar com Bg7.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['d7d6'],
        wrongMap: {
          c7c5: 'Essa é a Siciliana. A Pirc começa flexível com d6.',
        },
        fallbackWrong: 'Na Defesa Pirc, comece com o peão da dama em d6.',
      },
      {
        ply: 3,
        expected: ['g8f6'],
        wrongMap: {},
        fallbackWrong: 'Desenvolva o cavalo do rei atacando e4.',
      },
      {
        ply: 5,
        expected: ['g7g6'],
        wrongMap: {},
        fallbackWrong: 'Prepare o fianqueto do bispo com g6.',
      },
    ],
    lines: [
      {
        id: 'pirc_classica',
        label: 'Clássica (3.Cc3)',
        frequencyWeight: 100,
        botReplies: { 0: 'e2e4', 2: 'd2d4', 4: 'b1c3', 6: 'g1f3' },
        validContinuations: {
          f8g7: 'Estrutura da Pirc montada! Próximos planos: roque e ruptura com c5 ou e5.',
        },
      },
    ],
  },

  {
    id: 'alekhine',
    eco: 'B02',
    name: 'Defesa Alekhine',
    side: 'b',
    summary: 'Provoca os peões centrais brancos com 1...Cf6 para atacá-los depois.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['g8f6'],
        wrongMap: {
          e7e5: 'Com e5 você entra em jogos abertos clássicos. A Alekhine provoca 2.e5 atacando o peão com Cf6.',
        },
        fallbackWrong: 'Na Defesa Alekhine, ataque o peão de e4 já no primeiro lance com o cavalo do rei.',
      },
      {
        ply: 3,
        expected: ['f6d5'],
        wrongMap: {},
        fallbackWrong: 'Salte o cavalo para o centro em d5 — essa é a casa clássica da Alekhine.',
      },
    ],
    lines: [
      {
        id: 'alekhine_moderna',
        label: 'Variante Moderna (3.d4)',
        frequencyWeight: 100,
        botReplies: { 0: 'e2e4', 2: 'e4e5', 4: 'd2d4', 6: 'g1f3' },
        validContinuations: {
          d7d6: 'Exato! Já começa a minar o centro avançado das brancas. Segue o jogo!',
        },
      },
    ],
  },

  {
    id: 'holandesa',
    eco: 'A80',
    name: 'Defesa Holandesa',
    side: 'b',
    summary: 'Controle agressivo de e4 e ataque na ala do rei com 1...f5.',
    middlegamePly: 8,
    setup: [
      {
        ply: 1,
        expected: ['f7f5'],
        wrongMap: {
          d7d5: 'Com d5 você entra no Gambito da Dama/Eslava. A Holandesa luta por e4 avançando o peão de f.',
        },
        fallbackWrong: 'Na Defesa Holandesa, responda a 1.d4 avançando o peão de f duas casas.',
      },
      {
        ply: 3,
        expected: ['g8f6'],
        wrongMap: {},
        fallbackWrong: 'Desenvolva o cavalo do rei reforçando o controle sobre e4.',
      },
    ],
    lines: [
      {
        id: 'holandesa_leningrado',
        label: 'Leningrado / Stonewall (2.g3)',
        frequencyWeight: 100,
        botReplies: { 0: 'd2d4', 2: 'g2g3', 4: 'f1g2', 6: 'g1f3' },
        validContinuations: {
          g7g6: 'Holandesa Leningrado! Dinâmica e combativa com fianqueto em g7.',
          e7e6: 'Holandesa Clássica / Stonewall! Estrutura muito firme sobre e4.',
        },
      },
    ],
  },
];
