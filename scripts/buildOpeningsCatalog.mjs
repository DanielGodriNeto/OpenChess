import fs from 'node:fs';
import path from 'node:path';
import { Chess } from 'chess.js';

const OUT_COMPACT = path.join(process.cwd(), 'src', 'data', 'ecoCompact.ts');
const OUT_INDEX = path.join(process.cwd(), 'src', 'data', 'openingIndex.ts');

const ALREADY_CURATED_KEYS = new Set([
  'italian game',
  'ruy lopez',
  "queen's gambit",
  'london system',
  'scotch game',
  'english opening',
  'vienna game',
  "king's gambit",
  'réti opening',
  'catalan opening',
  'four knights game',
  "bishop's opening",
  'sicilian defense',
  'french defense',
  'caro-kann defense',
  "king's indian defense",
  'scandinavian defense',
  "petrov's defense",
  'slav defense',
  'nimzo-indian defense',
  'grünfeld defense',
  'pirc defense',
  'alekhine defense',
  'dutch defense',
]);

function translateName(name) {
  return name
    .replace(/\bDefense\b/g, 'Defesa')
    .replace(/\bOpening\b/g, 'Abertura')
    .replace(/\bGambit\b/g, 'Gambito')
    .replace(/\bAttack\b/g, 'Ataque')
    .replace(/\bVariation\b/g, 'Variante')
    .replace(/\bSystem\b/g, 'Sistema')
    .replace(/\bCountergambit\b/g, 'Contragambito')
    .replace(/\bGame\b/g, 'Jogo')
    .replace(/\bAccepted\b/g, 'Aceito')
    .replace(/\bDeclined\b/g, 'Recusado')
    .replace(/\bClassical\b/g, 'Clássica')
    .replace(/\bModern\b/g, 'Moderna')
    .replace(/\bClosed\b/g, 'Fechada')
    .replace(/\bOpen\b/g, 'Aberta')
    .replace(/\bExchange\b/g, 'das Trocas')
    .replace(/\bAdvance\b/g, 'do Avanço');
}

function parsePgnMoves(pgn) {
  const chess = new Chess();
  const tokens = pgn
    .replace(/\d+\.(\.\.)?/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const ucis = [];
  for (const tok of tokens) {
    const m = chess.move(tok);
    if (!m) return null;
    ucis.push(`${m.from}${m.to}`);
  }
  const fenParts = chess.fen().split(' ');
  return { ucis, fenKey: `${fenParts[0]} ${fenParts[1]}`, ply: ucis.length };
}

function determineSide(name, ply) {
  const lower = name.toLowerCase();
  if (lower.includes('defense') || lower.includes('countergambit') || lower.includes('counterattack')) {
    return 'b';
  }
  if (lower.includes('attack') || lower.includes('gambit') || lower.includes('opening') || lower.includes('system')) {
    if (
      ply % 2 === 0 &&
      (lower.includes('sicilian') ||
        lower.includes('french') ||
        lower.includes('caro-kann') ||
        lower.includes('indian') ||
        lower.includes('benoni') ||
        lower.includes('slav'))
    ) {
      return 'b';
    }
    return 'w';
  }
  return ply % 2 === 1 ? 'w' : 'b';
}

async function main() {
  const all = [];
  for (const letter of ['a', 'b', 'c', 'd', 'e']) {
    const url = `https://raw.githubusercontent.com/lichess-org/chess-openings/master/${letter}.tsv`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    const txt = await res.text();
    const lines = txt.trim().split('\n').slice(1);
    for (const line of lines) {
      const [eco, name, pgn] = line.split('\t');
      if (!eco || !name || !pgn) continue;
      const parsed = parsePgnMoves(pgn);
      if (!parsed || parsed.ply < 1) continue;
      all.push({ eco: eco.trim(), name: name.trim(), pgn: pgn.trim(), ...parsed });
    }
  }

  // 1. Full FEN -> Opening name index (prefer shortest ply/name for each unique position)
  const fenMap = new Map();
  const sortedForIndex = [...all].sort((a, b) => a.ply - b.ply || a.name.length - b.name.length);
  for (const e of sortedForIndex) {
    if (!fenMap.has(e.fenKey)) {
      fenMap.set(e.fenKey, `${translateName(e.name)} (${e.eco})`);
    }
  }

  // 2. Compact tuple list for ALL ~3,800+ entries: [eco, ptName, side, ucisJoined, pgn, fenKey]
  const seenSeq = new Set();
  const tuples = [];
  for (const e of all) {
    if (ALREADY_CURATED_KEYS.has(e.name.toLowerCase())) continue;
    const uciStr = e.ucis.join(' ');
    if (seenSeq.has(uciStr)) continue;
    seenSeq.add(uciStr);
    const side = determineSide(e.name, e.ply);
    tuples.push([e.eco, translateName(e.name), side, uciStr, e.pgn, e.fenKey]);
  }

  const compactSrc = `// Auto-generated from official Lichess ECO openings database (lichess-org/chess-openings, CC0)
// Tuple format: [eco, name, side, uciMovesSpaceSeparated, pgn, fenKey]
export type CompactOpeningTuple = readonly [string, string, 'w' | 'b', string, string, string];

export const ECO_COMPACT: readonly CompactOpeningTuple[] = ${JSON.stringify(tuples)};
`;
  fs.writeFileSync(OUT_COMPACT, compactSrc, 'utf8');

  const indexSrc = `// Auto-generated global FEN -> Opening lookup from Lichess ECO database (CC0)
export const OPENING_BY_FEN: Record<string, string> = ${JSON.stringify(Object.fromEntries(fenMap.entries()))};
`;
  fs.writeFileSync(OUT_INDEX, indexSrc, 'utf8');

  console.log(`Generated ${tuples.length} compact ECO openings + ${fenMap.size} global FEN positions.`);
}

main();
