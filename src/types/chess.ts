export type Side = 'w' | 'b';

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export interface SetupRule {
  ply: number;
  expected: string[]; // UCI moves, e.g. ['e2e4']
  wrongMap: Record<string, string>;
  fallbackWrong: string;
}

export interface OpeningLine {
  id: string;
  label: string;
  frequencyWeight: number; // Higher = more common among players
  botReplies: Record<number, string>; // ply -> UCI move
  validContinuations: Record<string, string>; // user UCI -> coach note
}

export interface Opening {
  id: string;
  eco: string;
  name: string;
  side: Side;
  summary: string;
  middlegamePly: number;
  setup: SetupRule[];
  /**
   * Optional normalized FEN board+turn keys (first 2 fields of FEN)
   * accepted as valid transpositions into this opening even via alternate move orders.
   */
  transpositionFens?: string[];
  lines: OpeningLine[];
}

export interface MoveRecord {
  uci: string;
  san: string;
  from: string;
  to: string;
  timeSec: number;
  isUser: boolean;
  fenAfter: string;
  evalAfter: EvalResult;
}

export interface EvalResult {
  cp: number; // Centipawns from White's perspective
  mateIn: number | null; // Positive = White mates, Negative = Black mates
}

export interface ArrowMove {
  from: string;
  to: string;
  strength: 'primary' | 'secondary';
}

export type CoachTone = 'quiet' | 'info' | 'redirect' | 'warn';

export interface CoachMessage {
  text: string;
  tone: CoachTone;
}

export type HiddenStrictness = 1 | 2 | 3;
