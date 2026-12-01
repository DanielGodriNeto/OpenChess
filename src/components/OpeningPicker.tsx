import { useEffect, useMemo, useRef, useState } from 'react';
import type { OpeningCatalogItem } from '../data/openings';
import type { Opening, Side } from '../types/chess';

const PAGE_SIZE = 80;

interface OpeningPickerProps {
  catalog: OpeningCatalogItem[];
  selected: Opening;
  onSelect: (id: string) => void;
}

export function OpeningPicker({ catalog, selected, onSelect }: OpeningPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sideFilter, setSideFilter] = useState<'all' | Side>('all');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setVisibleLimit(PAGE_SIZE);
    inputRef.current?.focus();

    const onClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return catalog.filter((o) => {
      if (sideFilter !== 'all' && o.side !== sideFilter) return false;
      if (!q) return true;
      const hay = `${o.name} ${o.eco} ${o.summary}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [catalog, query, sideFilter]);

  const visibleItems = filtered.slice(0, visibleLimit);
  const remaining = filtered.length - visibleItems.length;

  return (
    <div className="picker-root" ref={rootRef}>
      <button type="button" className="picker-trigger" onClick={() => setOpen((v) => !v)}>
        <span className={`side-dot ${selected.side}`} />
        <span className="picker-label">
          {selected.name} ({selected.eco})
        </span>
        <span className="picker-caret">▾</span>
      </button>

      {open && (
        <div className="picker-popover">
          <input
            ref={inputRef}
            type="text"
            className="picker-search"
            placeholder={`Buscar entre ${catalog.length.toLocaleString('pt-BR')} aberturas (ex: Najdorf, Evans, C50)...`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
          />

          <div className="picker-tabs">
            <button
              type="button"
              className={`picker-tab ${sideFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setSideFilter('all');
                setVisibleLimit(PAGE_SIZE);
              }}
            >
              Todas ({catalog.length.toLocaleString('pt-BR')})
            </button>
            <button
              type="button"
              className={`picker-tab ${sideFilter === 'w' ? 'active' : ''}`}
              onClick={() => {
                setSideFilter('w');
                setVisibleLimit(PAGE_SIZE);
              }}
            >
              Brancas
            </button>
            <button
              type="button"
              className={`picker-tab ${sideFilter === 'b' ? 'active' : ''}`}
              onClick={() => {
                setSideFilter('b');
                setVisibleLimit(PAGE_SIZE);
              }}
            >
              Negras
            </button>
          </div>

          <div className="picker-list">
            {visibleItems.length === 0 ? (
              <div className="picker-empty">Nenhuma abertura encontrada.</div>
            ) : (
              <>
                {visibleItems.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`picker-item ${o.id === selected.id ? 'selected' : ''}`}
                    onClick={() => {
                      onSelect(o.id);
                      setOpen(false);
                      setQuery('');
                    }}
                  >
                    <span className={`side-dot ${o.side}`} />
                    <span className="picker-item-name">{o.name}</span>
                    <span className="picker-item-eco">{o.eco}</span>
                  </button>
                ))}
                {remaining > 0 && (
                  <button
                    type="button"
                    className="picker-more"
                    onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                  >
                    Mostrar mais ({remaining.toLocaleString('pt-BR')} restantes)
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
