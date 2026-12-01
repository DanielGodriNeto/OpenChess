import { Chess } from 'chess.js';
import type { EvalResult, HiddenStrictness } from '../types/chess';
import { evaluatePosition, getBestMovesForSide } from './evaluator';

export interface AnalysisOutput {
  evaluation: EvalResult;
  topMoves: string[]; // UCI strings ordered best -> second
}

class StockfishEngine {
  private worker: Worker | null = null;
  private ready = false;
  private failed = false;
  private queue: Promise<void> = Promise.resolve();

  private ensureWorker(): Promise<Worker | null> {
    if (this.failed || typeof Worker === 'undefined') return Promise.resolve(null);
    if (this.worker && this.ready) return Promise.resolve(this.worker);

    return new Promise((resolve) => {
      try {
        const w = new Worker('/stockfish/stockfish-19-lite-single.js');
        const timeout = window.setTimeout(() => {
          this.failed = true;
          w.terminate();
          resolve(null);
        }, 4000);

        const onInit = (ev: MessageEvent<string>) => {
          const line = String(ev.data ?? '');
          if (line.includes('uciok')) {
            w.postMessage('setoption name MultiPV value 2');
            w.postMessage('isready');
          } else if (line.includes('readyok')) {
            window.clearTimeout(timeout);
            w.removeEventListener('message', onInit);
            this.worker = w;
            this.ready = true;
            resolve(w);
          }
        };

        w.addEventListener('message', onInit);
        w.addEventListener('error', () => {
          window.clearTimeout(timeout);
          this.failed = true;
          resolve(null);
        });
        w.postMessage('uci');
      } catch {
        this.failed = true;
        resolve(null);
      }
    });
  }

  public analyze(fen: string, depth = 10): Promise<AnalysisOutput> {
    const run = async (): Promise<AnalysisOutput> => {
      const w = await this.ensureWorker();
      if (!w) return this.localFallback(fen);

      const chess = new Chess(fen);
      if (chess.isGameOver()) {
        return { evaluation: evaluatePosition(fen, 1), topMoves: [] };
      }
      const turnSign = chess.turn() === 'w' ? 1 : -1;

      return new Promise<AnalysisOutput>((resolve) => {
        const pvMoves = new Map<number, string>();
        let latestEval: EvalResult = { cp: 0, mateIn: null };
        const timeout = window.setTimeout(() => {
          w.removeEventListener('message', onMsg);
          w.postMessage('stop');
          resolve(this.localFallback(fen));
        }, 2500);

        const onMsg = (ev: MessageEvent<string>) => {
          const line = String(ev.data ?? '');
          if (line.startsWith('info ') && line.includes(' pv ')) {
            const mpvMatch = line.match(/\bmultipv (\d+)/);
            const pvIdx = mpvMatch ? parseInt(mpvMatch[1], 10) : 1;
            const pvMatch = line.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);
            if (pvMatch) pvMoves.set(pvIdx, pvMatch[1]);

            if (pvIdx === 1) {
              const mateMatch = line.match(/\bscore mate (-?\d+)/);
              const cpMatch = line.match(/\bscore cp (-?\d+)/);
              if (mateMatch) {
                const m = parseInt(mateMatch[1], 10) * turnSign;
                latestEval = { cp: m > 0 ? 99999 : -99999, mateIn: m };
              } else if (cpMatch) {
                latestEval = { cp: parseInt(cpMatch[1], 10) * turnSign, mateIn: null };
              }
            }
          } else if (line.startsWith('bestmove ')) {
            window.clearTimeout(timeout);
            w.removeEventListener('message', onMsg);
            const best = line.split(' ')[1];
            const ordered: string[] = [];
            if (pvMoves.get(1)) ordered.push(pvMoves.get(1)!);
            else if (best && best !== '(none)') ordered.push(best);
            if (pvMoves.get(2)) ordered.push(pvMoves.get(2)!);
            resolve({ evaluation: latestEval, topMoves: ordered });
          }
        };

        w.addEventListener('message', onMsg);
        w.postMessage('setoption name MultiPV value 2');
        w.postMessage(`position fen ${fen}`);
        w.postMessage(`go depth ${depth}`);
      });
    };

    const result = this.queue.then(run, run);
    this.queue = result.then(
      () => undefined,
      () => undefined
    );
    return result;
  }

  public async chooseBotMove(fen: string, strictness: HiddenStrictness): Promise<string | null> {
    const depth = strictness === 1 ? 6 : strictness === 2 ? 9 : 12;
    const analysis = await this.analyze(fen, depth);
    if (analysis.topMoves.length === 0) return null;
    // Slight human variety on gentle level
    if (strictness === 1 && analysis.topMoves.length > 1 && Math.random() < 0.35) {
      return analysis.topMoves[1];
    }
    return analysis.topMoves[0];
  }

  private localFallback(fen: string): AnalysisOutput {
    const chess = new Chess(fen);
    const evaluation = evaluatePosition(fen, 2);
    const best = getBestMovesForSide(fen, chess.turn(), 2, 2).map((m) => `${m.from}${m.to}`);
    return { evaluation, topMoves: best };
  }
}

export const stockfishEngine = new StockfishEngine();
