import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { ChessBoard } from './components/ChessBoard';
import { EvalBar } from './components/EvalBar';
import { OpeningPicker } from './components/OpeningPicker';
import { evaluateUserMoveFeedback } from './core/coach';
import { computeEnemyArrows, evaluatePosition } from './core/evaluator';
import { playMoveSound } from './core/sound';
import { getHiddenStrictness, recordLineOutcome, selectNextLine } from './core/srs';
import { stockfishEngine } from './core/stockfishService';
import { getOpeningById, OPENING_CATALOG } from './data/openings';
import type {
  ArrowMove,
  CoachMessage,
  EvalResult,
  MoveRecord,
  Opening,
  OpeningLine,
  PromotionPiece,
} from './types/chess';

interface Snapshot {
  fen: string;
  history: MoveRecord[];
  inMiddlegame: boolean;
}

const INITIAL_FEN = new Chess().fen();
const INITIAL_EVAL: EvalResult = { cp: 20, mateIn: null };

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function formatMoveTime(sec: number): string {
  return sec < 10 ? `${sec.toFixed(1)}s` : `${Math.round(sec)}s`;
}

export function App() {
  const [openingId, setOpeningId] = useState<string>(OPENING_CATALOG[0].id);
  const opening: Opening = useMemo(() => getOpeningById(openingId), [openingId]);
  const [activeLine, setActiveLine] = useState<OpeningLine>(() => selectNextLine(getOpeningById(OPENING_CATALOG[0].id)));

  const [fen, setFen] = useState<string>(INITIAL_FEN);
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([
    { fen: INITIAL_FEN, history: [], inMiddlegame: false },
  ]);
  const [viewPly, setViewPly] = useState<number | null>(null); // null = live latest position

  const [inMiddlegame, setInMiddlegame] = useState<boolean>(false);
  const [hadDeviation, setHadDeviation] = useState<boolean>(false);
  const [recordedOutcome, setRecordedOutcome] = useState<boolean>(false);

  const [botThinking, setBotThinking] = useState<boolean>(false);
  const [wrongSquare, setWrongSquare] = useState<string | null>(null);
  const [coach, setCoach] = useState<CoachMessage>({ text: '', tone: 'quiet' });
  const [liveEval, setLiveEval] = useState<EvalResult>(INITIAL_EVAL);
  const [enemyArrows, setEnemyArrows] = useState<ArrowMove[]>([]);

  const gameStartRef = useRef<number>(Date.now());
  const turnStartRef = useRef<number>(Date.now());
  const [clockText, setClockText] = useState<string>('00:00');
  const [moveSecText, setMoveSecText] = useState<string>('0.0s');
  const movesEndRef = useRef<HTMLDivElement | null>(null);

  const isReviewingHistory = viewPly !== null && viewPly < history.length;
  const displayedFen = isReviewingHistory
    ? viewPly === 0
      ? INITIAL_FEN
      : history[viewPly - 1].fenAfter
    : fen;
  const displayedEval = isReviewingHistory
    ? viewPly === 0
      ? INITIAL_EVAL
      : history[viewPly - 1].evalAfter
    : liveEval;
  const displayedLastMove = isReviewingHistory
    ? viewPly === 0
      ? null
      : { from: history[viewPly - 1].from, to: history[viewPly - 1].to }
    : history.length > 0
      ? { from: history[history.length - 1].from, to: history[history.length - 1].to }
      : null;

  // Clock loop
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setClockText(formatClock(now - gameStartRef.current));
      if (!botThinking && !isReviewingHistory) {
        setMoveSecText(`${((now - turnStartRef.current) / 1000).toFixed(1)}s`);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [botThinking, isReviewingHistory]);

  // Auto-scroll move list when playing live
  useEffect(() => {
    if (!isReviewingHistory) {
      movesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [history.length, isReviewingHistory]);

  // Keyboard navigation for move history (ArrowLeft, ArrowRight, Home, End)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      if (history.length === 0) return;
      const cur = viewPly ?? history.length;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setViewPly(Math.max(0, cur - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = cur + 1;
        setViewPly(next >= history.length ? null : next);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setViewPly(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setViewPly(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [history.length, viewPly]);

  // Async Stockfish 19 WASM evaluation + enemy ideal arrows
  useEffect(() => {
    if (isReviewingHistory) {
      setEnemyArrows([]);
      return;
    }

    let cancelled = false;
    const enemySide = opening.side === 'w' ? 'b' : 'w';
    const chess = new Chess(fen);
    const nextEnemyPly = chess.turn() === enemySide ? history.length : history.length + 1;
    const bookCandidates = opening.lines
      .slice()
      .sort((a, b) => b.frequencyWeight - a.frequencyWeight)
      .map((l) => l.botReplies[nextEnemyPly])
      .filter((u): u is string => Boolean(u));

    // Immediate book/local arrows for snappy responsiveness
    setEnemyArrows(computeEnemyArrows(fen, enemySide, bookCandidates, history.length));

    stockfishEngine.analyze(fen, 10).then((res) => {
      if (cancelled) return;
      setLiveEval(res.evaluation);

      // Update enemy arrows with Stockfish MultiPV when out of opening book
      if (bookCandidates.length === 0 && history.length > 0) {
        const parts = fen.split(' ');
        if (parts[1] === enemySide && res.topMoves.length > 0) {
          setEnemyArrows(
            res.topMoves.slice(0, 2).map((uci, idx) => ({
              from: uci.slice(0, 2),
              to: uci.slice(2, 4),
              strength: idx === 0 ? 'primary' : 'secondary',
            }))
          );
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [fen, history.length, isReviewingHistory, opening]);

  const triggerBotMove = useCallback(
    (currentFen: string, currentHistory: MoveRecord[], line: OpeningLine, midState: boolean) => {
      const chess = new Chess(currentFen);
      if (chess.isGameOver()) {
        setCoach({
          text: chess.isCheckmate() ? 'Xeque-mate! Fim de partida.' : 'Empate! Fim de partida.',
          tone: 'info',
        });
        return;
      }

      setBotThinking(true);
      const startMs = Date.now();
      const ply = currentHistory.length;
      const bookUci = line.botReplies[ply] ?? null;
      const strictness = getHiddenStrictness(line.id);

      const resolveMove = async () => {
        let uci: string | null = bookUci;
        if (!uci) {
          uci = await stockfishEngine.chooseBotMove(currentFen, strictness);
        }
        const elapsed = Date.now() - startMs;
        const waitMore = Math.max(0, 340 - elapsed);
        if (waitMore > 0) await new Promise((r) => window.setTimeout(r, waitMore));

        const nextChess = new Chess(currentFen);
        const legal = nextChess.moves({ verbose: true });
        if (legal.length === 0) {
          setBotThinking(false);
          return;
        }

        const matched = uci ? legal.find((m) => `${m.from}${m.to}${m.promotion ?? ''}` === uci || `${m.from}${m.to}` === uci) : null;
        const applied = nextChess.move(matched ?? legal[0]);
        playMoveSound(applied.captured ? 'capture' : 'move');

        const nextFen = nextChess.fen();
        const quickEval = evaluatePosition(nextFen, 1);
        const nextRecord: MoveRecord = {
          uci: `${applied.from}${applied.to}`,
          san: applied.san,
          from: applied.from,
          to: applied.to,
          timeSec: Math.max(0.3, (Date.now() - startMs) / 1000),
          isUser: false,
          fenAfter: nextFen,
          evalAfter: quickEval,
        };
        const nextHistory = [...currentHistory, nextRecord];

        setFen(nextFen);
        setHistory(nextHistory);
        setSnapshots((prev) => [...prev, { fen: nextFen, history: nextHistory, inMiddlegame: midState }]);
        setBotThinking(false);
        turnStartRef.current = Date.now();
      };

      void resolveMove();
    },
    []
  );

  const startSession = useCallback(
    (targetOpening: Opening, pickNewLine: boolean) => {
      const nextLine = pickNewLine ? selectNextLine(targetOpening, activeLine.id) : selectNextLine(targetOpening);

      setActiveLine(nextLine);
      setFen(INITIAL_FEN);
      setHistory([]);
      setSnapshots([{ fen: INITIAL_FEN, history: [], inMiddlegame: false }]);
      setViewPly(null);
      setInMiddlegame(false);
      setHadDeviation(false);
      setRecordedOutcome(false);
      setWrongSquare(null);
      setLiveEval(INITIAL_EVAL);
      setCoach({ text: '', tone: 'quiet' });
      gameStartRef.current = Date.now();
      turnStartRef.current = Date.now();
      setClockText('00:00');
      setMoveSecText('0.0s');

      if (targetOpening.side === 'b') {
        triggerBotMove(INITIAL_FEN, [], nextLine, false);
      } else {
        setBotThinking(false);
      }
    },
    [activeLine.id, triggerBotMove]
  );

  const handleOpeningChange = (newId: string) => {
    const nextOp = getOpeningById(newId);
    setOpeningId(newId);
    startSession(nextOp, false);
  };

  const handleUserMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece) => {
      if (botThinking || isReviewingHistory) return;
      const elapsedSec = Math.max(0.1, (Date.now() - turnStartRef.current) / 1000);
      const prevFen = fen;
      const cpBefore = liveEval.cp;

      const nextChess = new Chess(prevFen);
      let applied;
      try {
        applied = nextChess.move({ from, to, promotion });
      } catch {
        return;
      }

      const nextFen = nextChess.fen();
      const quickEval = evaluatePosition(nextFen, 1);
      const strictness = getHiddenStrictness(activeLine.id);

      const feedback = evaluateUserMoveFeedback({
        opening,
        line: activeLine,
        plyBeforeMove: history.length,
        uci: `${from}${to}`,
        fenAfterMove: nextFen,
        cpBefore,
        cpAfter: quickEval.cp,
        strictness,
        alreadyInMiddlegame: inMiddlegame,
      });

      if (feedback.revert) {
        setHadDeviation(true);
        playMoveSound('revert');
        setFen(nextFen);
        setWrongSquare(to);
        setCoach(feedback.coach);
        setBotThinking(true);

        window.setTimeout(() => {
          setFen(prevFen);
          setWrongSquare(null);
          setBotThinking(false);
        }, 560);
        return;
      }

      playMoveSound(applied.captured ? 'capture' : 'move');
      const record: MoveRecord = {
        uci: `${from}${to}`,
        san: applied.san,
        from,
        to,
        timeSec: elapsedSec,
        isUser: true,
        fenAfter: nextFen,
        evalAfter: quickEval,
      };
      const nextHistory = [...history, record];
      const nextMid = feedback.enteredMiddlegame;

      setFen(nextFen);
      setHistory(nextHistory);
      setInMiddlegame(nextMid);
      setSnapshots((prev) => [...prev, { fen: nextFen, history: nextHistory, inMiddlegame: nextMid }]);
      setCoach(feedback.coach);

      if (nextMid && !recordedOutcome) {
        const userTimes = nextHistory.filter((m) => m.isUser).map((m) => m.timeSec);
        const avgSec = userTimes.length ? userTimes.reduce((a, b) => a + b, 0) / userTimes.length : 4;
        recordLineOutcome(activeLine.id, hadDeviation, avgSec);
        setRecordedOutcome(true);
      }

      triggerBotMove(nextFen, nextHistory, activeLine, nextMid);
    },
    [
      activeLine,
      botThinking,
      fen,
      hadDeviation,
      history,
      inMiddlegame,
      isReviewingHistory,
      liveEval.cp,
      opening,
      recordedOutcome,
      triggerBotMove,
    ]
  );

  const handleUndo = () => {
    if (botThinking || snapshots.length <= 1) return;
    setViewPly(null);
    const nextStack = snapshots.slice();
    do {
      nextStack.pop();
    } while (nextStack.length > 1 && new Chess(nextStack[nextStack.length - 1].fen).turn() !== opening.side);

    const target = nextStack[nextStack.length - 1];
    setSnapshots(nextStack);
    setFen(target.fen);
    setHistory(target.history);
    setInMiddlegame(target.inMiddlegame);
    setCoach({ text: '', tone: 'quiet' });
    turnStartRef.current = Date.now();
  };

  const stepHistory = (delta: 'start' | -1 | 1 | 'end') => {
    if (history.length === 0) return;
    const cur = viewPly ?? history.length;
    if (delta === 'start') setViewPly(0);
    else if (delta === 'end') setViewPly(null);
    else if (delta === -1) setViewPly(Math.max(0, cur - 1));
    else {
      const next = cur + 1;
      setViewPly(next >= history.length ? null : next);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">OpenChess</div>
        <OpeningPicker catalog={OPENING_CATALOG} selected={opening} onSelect={handleOpeningChange} />
      </header>

      <main className="stage">
        <div className="board-with-eval">
          <EvalBar evaluation={displayedEval} orientation={opening.side} />
          <ChessBoard
            fen={displayedFen}
            orientation={opening.side}
            userSide={opening.side}
            disabled={botThinking || isReviewingHistory}
            lastMove={displayedLastMove}
            wrongSquare={wrongSquare}
            enemyArrows={enemyArrows}
            onUserMove={handleUserMove}
          />
        </div>

        <aside className="side-panel">
          <div className="clock-bar">
            <div className="clock-main">{clockText}</div>
            <div className="clock-turn">
              lance <span>{moveSecText}</span>
            </div>
          </div>

          <div className="panel-box">
            <div className="opening-info">
              <div className="opening-title">{opening.name}</div>
              <div className="opening-sub">
                {opening.side === 'w' ? 'Você joga de Brancas' : 'Você joga de Negras'} · {opening.summary}
              </div>
            </div>

            {/* Lichess-style history navigation bar */}
            <div className="nav-strip">
              <button className="nav-icon" onClick={() => stepHistory('start')} disabled={history.length === 0} title="Início (Home)">
                ⏮
              </button>
              <button className="nav-icon" onClick={() => stepHistory(-1)} disabled={history.length === 0 || viewPly === 0} title="Anterior (←)">
                ◀
              </button>
              <button className="nav-icon" onClick={() => stepHistory(1)} disabled={!isReviewingHistory} title="Próximo (→)">
                ▶
              </button>
              <button className="nav-icon" onClick={() => stepHistory('end')} disabled={!isReviewingHistory} title="Lance atual (End)">
                ⏭
              </button>
            </div>

            <div className="moves-box">
              {history.length === 0 ? (
                <div className="moves-empty">Arraste ou clique em uma peça para começar.</div>
              ) : (
                <div className="moves-grid">
                  {Array.from({ length: Math.ceil(history.length / 2) }, (_, rowIdx) => {
                    const wIdx = rowIdx * 2;
                    const bIdx = rowIdx * 2 + 1;
                    const w = history[wIdx];
                    const b = history[bIdx];
                    const activeIdx = (viewPly ?? history.length) - 1;
                    return (
                      <div key={rowIdx} className="moves-row">
                        <div className="mv-num">{rowIdx + 1}.</div>
                        <button
                          type="button"
                          className={`mv-cell ${wIdx === activeIdx ? 'latest' : ''}`}
                          onClick={() => setViewPly(wIdx + 1 === history.length ? null : wIdx + 1)}
                        >
                          <span className="mv-san">{w.san}</span>
                          <span className="mv-time">{formatMoveTime(w.timeSec)}</span>
                        </button>
                        {b ? (
                          <button
                            type="button"
                            className={`mv-cell ${bIdx === activeIdx ? 'latest' : ''}`}
                            onClick={() => setViewPly(bIdx + 1 === history.length ? null : bIdx + 1)}
                          >
                            <span className="mv-san">{b.san}</span>
                            <span className="mv-time">{formatMoveTime(b.timeSec)}</span>
                          </button>
                        ) : (
                          <div />
                        )}
                      </div>
                    );
                  })}
                  <div ref={movesEndRef} />
                </div>
              )}
            </div>

            <div className="controls">
              <button className="ctrl-btn" onClick={handleUndo}>
                ↩ Voltar
              </button>
              <button className="ctrl-btn" onClick={() => startSession(opening, false)}>
                ↺ Reiniciar
              </button>
              <button className="ctrl-btn primary" onClick={() => startSession(opening, true)}>
                Jogar próxima partida
              </button>
            </div>
          </div>

          <div className={`coach-box ${isReviewingHistory ? 'info' : coach.tone}`}>
            <div className="coach-text">
              {isReviewingHistory
                ? 'Revendo lance anterior — clique em ⏭ ou pressione → para continuar jogando.'
                : coach.text}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
