import { OPENING_BY_FEN } from '../data/openingIndex';
import type { CoachMessage, HiddenStrictness, Opening, OpeningLine, Side } from '../types/chess';

export interface MoveCheckResult {
  revert: boolean;
  coach: CoachMessage;
  enteredMiddlegame: boolean;
}

function normalizeFenKey(fen: string): string {
  const parts = fen.split(' ');
  return `${parts[0]} ${parts[1]}`;
}

export function evaluateUserMoveFeedback(params: {
  opening: Opening;
  line: OpeningLine;
  plyBeforeMove: number;
  uci: string;
  fenAfterMove: string;
  cpBefore: number;
  cpAfter: number;
  strictness: HiddenStrictness;
  alreadyInMiddlegame: boolean;
}): MoveCheckResult {
  const { opening, line, plyBeforeMove, uci, fenAfterMove, cpBefore, cpAfter, strictness, alreadyInMiddlegame } =
    params;

  // Feature #4: Accept valid transpositions by FEN even if played in alternate move order
  const fenKey = normalizeFenKey(fenAfterMove);
  const isTransposition = opening.transpositionFens?.includes(fenKey) ?? false;

  // 1. Check opening setup deviation -> revert with natural explanation (using global 1,743-position ECO index!)
  const setupRule = opening.setup.find((s) => s.ply === plyBeforeMove);
  if (setupRule && !setupRule.expected.includes(uci) && !isTransposition) {
    const manualMsg = setupRule.wrongMap[uci];
    const detectedOther = OPENING_BY_FEN[fenKey];
    const msg =
      manualMsg ??
      (detectedOther && !detectedOther.toLowerCase().includes(opening.name.toLowerCase())
        ? `Essa jogada entra em ${detectedOther}, mas agora estamos treinando ${opening.name}.`
        : setupRule.fallbackWrong);

    return {
      revert: true,
      coach: { text: msg, tone: 'redirect' },
      enteredMiddlegame: false,
    };
  }

  if (isTransposition && setupRule && !setupRule.expected.includes(uci)) {
    return {
      revert: false,
      coach: {
        text: 'Boa! Você chegou à posição da abertura por transposição — perfeitamente válido, seguimos!',
        tone: 'info',
      },
      enteredMiddlegame: alreadyInMiddlegame,
    };
  }

  // 2. Check natural continuation recognition
  const contNote = line.validContinuations[uci];
  if (contNote && !alreadyInMiddlegame) {
    return {
      revert: false,
      coach: { text: contNote, tone: 'info' },
      enteredMiddlegame: true,
    };
  }

  // 3. Reached autonomous middlegame threshold
  const reachedNow = !alreadyInMiddlegame && plyBeforeMove + 1 >= opening.middlegamePly;
  if (reachedNow) {
    return {
      revert: false,
      coach: {
        text: 'Você chegou bem ao meio-jogo. A partir daqui o jogo segue livre sem assistência — só vou falar se algo muito importante aparecer.',
        tone: 'info',
      },
      enteredMiddlegame: true,
    };
  }

  // 4. Silent centipawn drop check scaled by hidden strictness
  const drop = computePlayerDrop(cpBefore, cpAfter, opening.side);
  const threshold = strictness === 1 ? 260 : strictness === 2 ? 150 : 85;

  if (drop >= threshold) {
    const text =
      drop >= 280
        ? 'Opa, esse lance cede material ou uma vantagem grande. Pode seguir jogando para sentir na prática ou clicar em Voltar para testar outra ideia.'
        : 'Esse lance deixa a posição um pouco mais difícil do que precisava — dá para continuar, mas vale ficar atento à resposta ideal do adversário.';
    return {
      revert: false,
      coach: { text, tone: 'warn' },
      enteredMiddlegame: alreadyInMiddlegame,
    };
  }

  return {
    revert: false,
    coach: { text: '', tone: 'quiet' },
    enteredMiddlegame: alreadyInMiddlegame,
  };
}

function computePlayerDrop(cpBefore: number, cpAfter: number, side: Side): number {
  const beforeForPlayer = side === 'w' ? cpBefore : -cpBefore;
  const afterForPlayer = side === 'w' ? cpAfter : -cpAfter;
  return Math.max(0, beforeForPlayer - afterForPlayer);
}
