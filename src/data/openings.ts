import { Chess } from 'chess.js';
import type { Opening, OpeningLine, SetupRule, Side } from '../types/chess';
import { BLACK_OPENINGS } from './blackOpenings';
import { ECO_COMPACT } from './ecoCompact';
import { WHITE_OPENINGS } from './whiteOpenings';

export interface OpeningCatalogItem {
  id: string;
  eco: string;
  name: string;
  side: Side;
  summary: string;
}

const CURATED: Opening[] = [...WHITE_OPENINGS, ...BLACK_OPENINGS];
const CURATED_BY_ID = new Map<string, Opening>(CURATED.map((o) => [o.id, o]));
const HYDRATED_CACHE = new Map<string, Opening>();

export const OPENING_CATALOG: OpeningCatalogItem[] = [
  ...CURATED.map((o) => ({ id: o.id, eco: o.eco, name: o.name, side: o.side, summary: o.summary })),
  ...ECO_COMPACT.map(([eco, name, side, , pgn], idx) => ({
    id: `eco_${idx}`,
    eco,
    name,
    side,
    summary: pgn,
  })),
];

function ucisToSans(ucis: string[]): string[] {
  const chess = new Chess();
  const sans: string[] = [];
  for (const uci of ucis) {
    const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    sans.push(m ? m.san : uci);
  }
  return sans;
}

function hydrateEcoOpening(idx: number): Opening {
  const id = `eco_${idx}`;
  const cached = HYDRATED_CACHE.get(id);
  if (cached) return cached;

  const [eco, name, side, uciStr, pgn, fenKey] = ECO_COMPACT[idx];
  const ucis = uciStr.split(' ');
  const sans = ucisToSans(ucis);

  const setup: SetupRule[] = [];
  for (let ply = 0; ply < ucis.length; ply++) {
    const isUserPly = (side === 'w' && ply % 2 === 0) || (side === 'b' && ply % 2 === 1);
    if (isUserPly) {
      setup.push({
        ply,
        expected: [ucis[ply]],
        wrongMap: {},
        fallbackWrong: `Esse lance foge de ${name}. O lance da linha principal aqui é ${sans[ply]}.`,
      });
    }
  }

  // Find up to 4 real child continuations from the full 3,810-entry ECO database
  const prefixWithSpace = `${uciStr} `;
  const lines: OpeningLine[] = [];
  const usedNextBot = new Set<string>();

  for (let i = 0; i < ECO_COMPACT.length && lines.length < 4; i++) {
    if (i === idx) continue;
    const [, childName, , childUciStr] = ECO_COMPACT[i];
    if (!childUciStr.startsWith(prefixWithSpace)) continue;

    const childUcis = childUciStr.split(' ');
    if (childUcis.length > ucis.length + 6) continue;

    const botReplies: Record<number, string> = {};
    const validContinuations: Record<string, string> = {};
    for (let ply = 0; ply < childUcis.length; ply++) {
      const isBotPly = (side === 'w' && ply % 2 === 1) || (side === 'b' && ply % 2 === 0);
      if (isBotPly) {
        botReplies[ply] = childUcis[ply];
      } else if (ply >= ucis.length) {
        validContinuations[childUcis[ply]] = `Boa! Você entrou naturalmente na continuação ${childName}. Pode seguir jogando livremente!`;
      }
    }

    const nextBotKey = botReplies[ucis.length] ?? botReplies[ucis.length + 1] ?? childUcis[ucis.length];
    if (usedNextBot.has(nextBotKey)) continue;
    usedNextBot.add(nextBotKey);

    lines.push({
      id: `${id}_l${lines.length + 1}`,
      label: childName.includes(':') ? childName.split(':').slice(1).join(':').trim() : childName,
      frequencyWeight: Math.max(10, 60 - lines.length * 14),
      botReplies,
      validContinuations,
    });
  }

  if (lines.length === 0) {
    const botReplies: Record<number, string> = {};
    for (let ply = 0; ply < ucis.length; ply++) {
      const isBotPly = (side === 'w' && ply % 2 === 1) || (side === 'b' && ply % 2 === 0);
      if (isBotPly) botReplies[ply] = ucis[ply];
    }
    lines.push({
      id: `${id}_main`,
      label: 'Linha Principal',
      frequencyWeight: 100,
      botReplies,
      validContinuations: {},
    });
  }

  const hydrated: Opening = {
    id,
    eco,
    name,
    side,
    summary: `Linha teórica: ${pgn}`,
    middlegamePly: Math.max(6, ucis.length + 2),
    transpositionFens: [fenKey],
    setup,
    lines,
  };

  HYDRATED_CACHE.set(id, hydrated);
  return hydrated;
}

export function getOpeningById(id: string): Opening {
  const curated = CURATED_BY_ID.get(id);
  if (curated) return curated;

  if (id.startsWith('eco_')) {
    const idx = parseInt(id.slice(4), 10);
    if (!Number.isNaN(idx) && idx >= 0 && idx < ECO_COMPACT.length) {
      return hydrateEcoOpening(idx);
    }
  }
  return CURATED[0];
}
