import type { EvalResult, Side } from '../types/chess';

interface EvalBarProps {
  evaluation: EvalResult;
  orientation: Side;
}

function cpToWhitePercent(ev: EvalResult): number {
  if (ev.mateIn !== null) return ev.mateIn > 0 ? 100 : 0;
  // Smooth logistic curve similar to Chess.com eval bar
  const clamped = Math.max(-1000, Math.min(1000, ev.cp));
  const pct = 50 + 50 * (2 / (1 + Math.exp(-0.0038 * clamped)) - 1);
  return Math.max(4, Math.min(96, pct));
}

function formatEvalLabel(ev: EvalResult): string {
  if (ev.mateIn !== null) return `M${Math.abs(ev.mateIn)}`;
  const pawns = Math.abs(ev.cp) / 100;
  if (pawns < 0.05) return '0.0';
  return pawns >= 10 ? pawns.toFixed(0) : pawns.toFixed(1);
}

export function EvalBar({ evaluation, orientation }: EvalBarProps) {
  const whitePct = cpToWhitePercent(evaluation);
  const whiteWinning = evaluation.mateIn !== null ? evaluation.mateIn > 0 : evaluation.cp >= 0;
  const label = formatEvalLabel(evaluation);

  // When playing as White: white fill grows from bottom.
  // When playing as Black: board is flipped, so white fill grows from top.
  const isFlipped = orientation === 'b';
  const labelAtBottom = isFlipped ? !whiteWinning : whiteWinning;

  return (
    <div className="eval-bar" title="Avaliação da posição">
      <div
        className={`eval-fill-white ${isFlipped ? 'from-top' : 'from-bottom'}`}
        style={{ height: `${whitePct}%` }}
      />
      <span className={`eval-score ${labelAtBottom ? 'bottom' : 'top'} ${whiteWinning ? 'on-white' : 'on-dark'}`}>
        {label}
      </span>
    </div>
  );
}
