import { useEffect, useRef, useState } from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import type { ArrowMove, PromotionPiece, Side } from '../types/chess';
import { PieceSvg } from './PieceSvg';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const PROMO_CHOICES: PromotionPiece[] = ['q', 'r', 'b', 'n'];

interface ChessBoardProps {
  fen: string;
  orientation: Side;
  userSide: Side;
  disabled: boolean;
  lastMove: { from: string; to: string } | null;
  wrongSquare: string | null;
  enemyArrows: ArrowMove[];
  onUserMove: (from: Square, to: Square, promotion?: PromotionPiece) => void;
}

interface DragState {
  from: Square;
  piece: { type: PieceSymbol; color: Color };
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  wasSame: boolean;
  size: number;
}

interface PendingPromotion {
  from: Square;
  to: Square;
  visualCol: number;
  color: Color;
}

function squareToRC(sq: string): [number, number] {
  return [8 - parseInt(sq[1], 10), FILES.indexOf(sq[0] as (typeof FILES)[number])];
}

function rcToSquare(r: number, c: number): Square {
  return `${FILES[c]}${8 - r}` as Square;
}

export function ChessBoard({
  fen,
  orientation,
  userSide,
  disabled,
  lastMove,
  wrongSquare,
  enemyArrows,
  onUserMove,
}: ChessBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [pendingPromo, setPendingPromo] = useState<PendingPromotion | null>(null);

  const chess = new Chess(fen);
  const board = chess.board();
  const flipped = orientation === 'b';

  const legalMoves: Move[] = selected ? chess.moves({ square: selected, verbose: true }) : [];
  const legalTargets = new Set(legalMoves.map((m) => m.to));

  useEffect(() => {
    setSelected(null);
    setDrag(null);
    setPendingPromo(null);
  }, [fen]);

  function commitOrPromptPromotion(from: Square, to: Square) {
    const matching = chess.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (matching.length === 0) return;

    const isPromo = matching.some((m) => Boolean(m.promotion));
    if (isPromo) {
      const [, tc] = squareToRC(to);
      setPendingPromo({
        from,
        to,
        visualCol: flipped ? 7 - tc : tc,
        color: userSide,
      });
      return;
    }
    onUserMove(from, to);
  }

  useEffect(() => {
    if (!drag) return;

    const handleMove = (e: PointerEvent) => {
      setDrag((prev) => {
        if (!prev) return null;
        const moved = prev.moved || Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 5;
        return { ...prev, x: e.clientX, y: e.clientY, moved };
      });
    };

    const handleUp = (e: PointerEvent) => {
      const rect = boardRef.current?.getBoundingClientRect();
      if (rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const vCol = Math.min(7, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * 8)));
        const vRow = Math.min(7, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * 8)));
        const r = flipped ? 7 - vRow : vRow;
        const c = flipped ? 7 - vCol : vCol;
        const targetSq = rcToSquare(r, c);

        if (targetSq !== drag.from) {
          const valid = chess.moves({ square: drag.from, verbose: true }).some((m) => m.to === targetSq);
          if (valid) {
            setDrag(null);
            setSelected(null);
            commitOrPromptPromotion(drag.from, targetSq);
            return;
          }
          setSelected(null);
        } else if (!drag.moved && drag.wasSame) {
          setSelected(null);
        }
      }
      setDrag(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [drag, flipped, fen]);

  function handleSquarePointerDown(e: React.PointerEvent, sq: Square, r: number, c: number) {
    if (e.button !== 0 || disabled || pendingPromo || chess.turn() !== userSide) return;

    if (selected && legalTargets.has(sq)) {
      const from = selected;
      setSelected(null);
      commitOrPromptPromotion(from, sq);
      return;
    }

    const piece = board[r][c];
    if (!piece || piece.color !== userSide) {
      setSelected(null);
      return;
    }

    e.preventDefault();
    const wasSame = selected === sq;
    setSelected(sq);
    const sqSize = (boardRef.current?.getBoundingClientRect().width ?? 600) / 8;
    setDrag({
      from: sq,
      piece: { type: piece.type, color: piece.color },
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      wasSame,
      size: sqSize * 0.92,
    });
  }

  return (
    <div className="board-container">
      <div className="board" ref={boardRef}>
        {Array.from({ length: 64 }, (_, vi) => {
          const vRow = Math.floor(vi / 8);
          const vCol = vi % 8;
          const r = flipped ? 7 - vRow : vRow;
          const c = flipped ? 7 - vCol : vCol;
          const sq = rcToSquare(r, c);
          const piece = board[r][c];
          const isLight = (r + c) % 2 === 0;
          const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
          const isSelected = selected === sq;
          const isLegal = legalTargets.has(sq);
          const isWrong = wrongSquare === sq;
          const isDraggingOrigin = drag?.from === sq;

          const classes = [
            'sq',
            isLight ? 'light' : 'dark',
            isLast ? 'last' : '',
            isSelected ? 'selected' : '',
            isLegal ? 'legal' : '',
            isLegal && piece ? 'has-piece' : '',
            isWrong ? 'wrong-flash' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div key={sq} className={classes} onPointerDown={(e) => handleSquarePointerDown(e, sq, r, c)}>
              {vCol === 7 && <span className="coord rank">{8 - r}</span>}
              {vRow === 7 && <span className="coord file">{FILES[c]}</span>}
              {piece && (
                <PieceSvg
                  type={piece.type}
                  color={piece.color}
                  className={`piece ${isDraggingOrigin ? 'dragging-origin' : ''}`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Arrows exclusively for enemy ideal / most common moves */}
      <svg className="enemy-arrows" viewBox="0 0 800 800" aria-hidden="true">
        <defs>
          <marker id="enemyArrowPrimary" markerWidth="4.2" markerHeight="4.2" refX="2.5" refY="2.1" orient="auto">
            <polygon points="0 0, 4.2 2.1, 0 4.2" fill="#d85030" fillOpacity="0.62" />
          </marker>
          <marker id="enemyArrowSecondary" markerWidth="4.2" markerHeight="4.2" refX="2.5" refY="2.1" orient="auto">
            <polygon points="0 0, 4.2 2.1, 0 4.2" fill="#d85030" fillOpacity="0.34" />
          </marker>
        </defs>
        {enemyArrows.map((arrow, idx) => {
          const [fr, fc] = squareToRC(arrow.from);
          const [tr, tc] = squareToRC(arrow.to);
          const x1 = (flipped ? 7 - fc : fc) * 100 + 50;
          const y1 = (flipped ? 7 - fr : fr) * 100 + 50;
          const x2 = (flipped ? 7 - tc : tc) * 100 + 50;
          const y2 = (flipped ? 7 - tr : tr) * 100 + 50;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy) || 1;
          const ex = x2 - (dx / len) * 18;
          const ey = y2 - (dy / len) * 18;
          const isPrimary = arrow.strength === 'primary';

          return (
            <line
              key={`${arrow.from}-${arrow.to}-${idx}`}
              x1={x1}
              y1={y1}
              x2={ex}
              y2={ey}
              stroke="#d85030"
              strokeWidth="14"
              strokeLinecap="round"
              strokeOpacity={isPrimary ? 0.62 : 0.34}
              markerEnd={`url(#${isPrimary ? 'enemyArrowPrimary' : 'enemyArrowSecondary'})`}
            />
          );
        })}
      </svg>

      {/* Interactive pawn promotion picker */}
      {pendingPromo && (
        <div className="promo-backdrop" onClick={() => setPendingPromo(null)}>
          <div
            className="promo-column"
            style={{ left: `${pendingPromo.visualCol * 12.5}%` }}
            onClick={(e) => e.stopPropagation()}
          >
            {PROMO_CHOICES.map((p) => (
              <button
                key={p}
                className="promo-btn"
                onClick={() => {
                  const { from, to } = pendingPromo;
                  setPendingPromo(null);
                  onUserMove(from, to, p);
                }}
                aria-label={`Promover para ${p}`}
              >
                <PieceSvg type={p} color={pendingPromo.color} />
              </button>
            ))}
          </div>
        </div>
      )}

      {drag && (
        <div className="drag-ghost" style={{ width: drag.size, height: drag.size, left: drag.x, top: drag.y }}>
          <PieceSvg type={drag.piece.type} color={drag.piece.color} />
        </div>
      )}
    </div>
  );
}
