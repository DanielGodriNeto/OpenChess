import { Chess, type Move } from 'chess.js';
import type { ArrowMove, EvalResult, Side } from '../types/chess';

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables from White's perspective (rank 8 -> rank 1)
const PAWN_PST = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5,  5, 10, 27, 27, 10,  5,  5,
  0,  0,  0, 24, 24,  0,  0,  0,
  5, -5,-10,  0,  0,-10, -5,  5,
  5, 10, 10,-20,-20, 10, 10,  5,
  0,  0,  0,  0,  0,  0,  0,  0,
];

const KNIGHT_PST = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50,
];

const BISHOP_PST = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20,
];

const ROOK_PST = [
  0,  0,  0,  0,  0,  0,  0,  0,
  5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  0,  0,  0,  5,  5,  0,  0,  0,
];

const QUEEN_PST = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
  0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20,
];

const KING_PST = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20,
];

const PST: Record<string, number[]> = {
  p: PAWN_PST,
  n: KNIGHT_PST,
  b: BISHOP_PST,
  r: ROOK_PST,
  q: QUEEN_PST,
  k: KING_PST,
};

function evaluateStaticWhite(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate()) return 0;

  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const base = PIECE_VALUES[sq.type];
      const idx = sq.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const positional = PST[sq.type][idx] ?? 0;
      score += sq.color === 'w' ? base + positional : -(base + positional);
    }
  }
  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return moves.sort((a, b) => {
    const scoreA = (a.captured ? PIECE_VALUES[a.captured] * 10 - PIECE_VALUES[a.piece] : 0) + (a.promotion ? 800 : 0);
    const scoreB = (b.captured ? PIECE_VALUES[b.captured] * 10 - PIECE_VALUES[b.piece] : 0) + (b.promotion ? 800 : 0);
    return scoreB - scoreA;
  });
}

function quiesce(chess: Chess, alpha: number, beta: number, maximizing: boolean, depthLeft: number): number {
  const standPat = evaluateStaticWhite(chess);
  if (depthLeft === 0) return standPat;

  if (maximizing) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;
  }

  const captures = orderMoves(chess.moves({ verbose: true }).filter((m) => m.captured));
  for (const m of captures) {
    chess.move(m);
    const score = quiesce(chess, alpha, beta, !maximizing, depthLeft - 1);
    chess.undo();
    if (maximizing) {
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    } else {
      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
  }
  return maximizing ? alpha : beta;
}

function minimax(chess: Chess, depth: number, alpha: number, beta: number, maximizing: boolean): number {
  if (chess.isGameOver()) return evaluateStaticWhite(chess);
  if (depth === 0) return quiesce(chess, alpha, beta, maximizing, 2);

  const moves = orderMoves(chess.moves({ verbose: true }));
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      chess.move(m);
      const val = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const m of moves) {
    chess.move(m);
    const val = minimax(chess, depth - 1, alpha, beta, true);
    chess.undo();
    if (val < best) best = val;
    if (best < beta) beta = best;
    if (beta <= alpha) break;
  }
  return best;
}

export function evaluatePosition(fen: string, depth = 2): EvalResult {
  const chess = new Chess(fen);
  if (chess.isCheckmate()) {
    return { cp: chess.turn() === 'w' ? -99999 : 99999, mateIn: chess.turn() === 'w' ? -1 : 1 };
  }
  const maximizing = chess.turn() === 'w';
  const score = minimax(chess, depth, -Infinity, Infinity, maximizing);
  if (Math.abs(score) > 90000) {
    return { cp: score, mateIn: score > 0 ? 1 : -1 };
  }
  return { cp: Math.round(score), mateIn: null };
}

export function getBestMovesForSide(fen: string, side: Side, count = 2, depth = 2): Move[] {
  const parts = fen.split(' ');
  parts[1] = side;
  parts[3] = '-'; // Clear en passant when simulating opponent's turn
  const sim = new Chess();
  try {
    sim.load(parts.join(' '));
  } catch {
    return [];
  }

  const legal = orderMoves(sim.moves({ verbose: true }));
  if (legal.length === 0) return [];

  const maximizing = side === 'w';
  const scored = legal.map((m) => {
    sim.move(m);
    const score = minimax(sim, depth - 1, -Infinity, Infinity, !maximizing);
    sim.undo();
    return { move: m, score };
  });

  scored.sort((a, b) => (maximizing ? b.score - a.score : a.score - b.score));
  return scored.slice(0, count).map((s) => s.move);
}

export function pickBotMove(fen: string, side: Side, bookUci: string | null, strictness: 1 | 2 | 3): Move | null {
  const chess = new Chess(fen);
  const legal = chess.moves({ verbose: true });
  if (legal.length === 0) return null;

  if (bookUci) {
    const found = legal.find((m) => `${m.from}${m.to}` === bookUci);
    if (found) return found;
  }

  // Human-like strength scaling based on hidden strictness
  const depth = strictness === 3 ? 3 : 2;
  const top = getBestMovesForSide(fen, side, strictness === 1 ? 3 : 2, depth);
  if (top.length === 0) return legal[0];
  if (strictness === 1 && top.length > 1 && Math.random() < 0.35) {
    return top[1];
  }
  return top[0];
}

export function computeEnemyArrows(
  fen: string,
  enemySide: Side,
  bookCandidateUcis: string[],
  ply: number
): ArrowMove[] {
  if (ply === 0) return [];

  const parts = fen.split(' ');
  parts[1] = enemySide;
  parts[3] = '-';
  const sim = new Chess();
  try {
    sim.load(parts.join(' '));
  } catch {
    return [];
  }
  const legal = sim.moves({ verbose: true });

  // Priority 1: theoretical most-played enemy responses in the opening
  const bookArrows: ArrowMove[] = [];
  const seen = new Set<string>();
  for (const uci of bookCandidateUcis) {
    if (seen.has(uci)) continue;
    const match = legal.find((m) => `${m.from}${m.to}` === uci);
    if (match) {
      seen.add(uci);
      bookArrows.push({
        from: match.from,
        to: match.to,
        strength: bookArrows.length === 0 ? 'primary' : 'secondary',
      });
    }
    if (bookArrows.length >= 2) break;
  }
  if (bookArrows.length > 0) return bookArrows;

  // Priority 2: engine top 1-2 ideal enemy moves in middlegame
  const best = getBestMovesForSide(fen, enemySide, 2, 2);
  return best.map((m, idx) => ({
    from: m.from,
    to: m.to,
    strength: idx === 0 ? 'primary' : 'secondary',
  }));
}
