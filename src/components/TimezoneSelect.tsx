import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { aliasOf, cityOf, regionOf } from '../lib/time';

interface ZoneOption {
  zone: string;
  city: string;
  region: string;
  offsetLabel: string;
  /** Alternate spelling, so "Kolkata" finds a zone the engine calls "Calcutta". */
  alias: string;
}

interface Props {
  label: string;
  value: string | null;
  options: ZoneOption[];
  onSelect: (zone: string) => void;
  placeholder?: string;
  /** Rendered under the field — e.g. the current offset. */
  caption?: string;
  /** When true the field clears after a pick (used by the "add target" field). */
  clearOnSelect?: boolean;
  disabledZones?: string[];
}

/**
 * A searchable, fully keyboard-navigable combobox over the IANA zone list.
 * Implements the WAI-ARIA combobox pattern: the input owns the listbox, and the
 * active option is announced through `aria-activedescendant` rather than by
 * moving focus, so typing and navigating never fight each other.
 */
export default function TimezoneSelect({
  label,
  value,
  options,
  onSelect,
  placeholder = 'Search a city or region…',
  caption,
  clearOnSelect = false,
  disabledZones = [],
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const listId = useId();
  const optionId = (index: number) => `${listId}-opt-${index}`;

  const disabled = useMemo(() => new Set(disabledZones), [disabledZones]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = options.filter((o) => !disabled.has(o.zone));
    if (!q) return pool.slice(0, 200);
    const tokens = q.split(/\s+/);
    return pool
      .filter((o) => {
        const haystack =
          `${o.zone} ${o.city} ${o.region} ${o.offsetLabel} ${o.alias}`.toLowerCase();
        return tokens.every((t) => haystack.includes(t));
      })
      .slice(0, 200);
  }, [options, query, disabled]);

  // Keep the highlight in range whenever the result set changes.
  useEffect(() => {
    setActive(0);
  }, [query]);

  // Scroll the highlighted option into view as the user arrows through.
  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`);
    node?.scrollIntoView({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open, results.length]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close() {
    setOpen(false);
    setQuery('');
  }

  function commit(index: number) {
    const option = results[index];
    if (!option) return;
    onSelect(option.zone);
    setOpen(false);
    setQuery('');
    if (clearOnSelect) inputRef.current?.blur();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) return setOpen(true);
        setActive((i) => (results.length ? (i + 1) % results.length : 0));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) return setOpen(true);
        setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
        break;
      case 'Home':
        if (!open) return;
        event.preventDefault();
        setActive(0);
        break;
      case 'End':
        if (!open) return;
        event.preventDefault();
        setActive(Math.max(0, results.length - 1));
        break;
      case 'Enter':
        if (!open) return;
        event.preventDefault();
        commit(active);
        break;
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        close();
        break;
      case 'Tab':
        if (open) close();
        break;
      default:
        break;
    }
  }

  const selected = value ? options.find((o) => o.zone === value) ?? null : null;
  const displayValue = open ? query : clearOnSelect ? '' : selected ? selected.city : '';

  return (
    <div ref={rootRef} className="relative">
      <label
        htmlFor={`${listId}-input`}
        className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-white/45"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={`${listId}-input`}
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results.length ? optionId(active) : undefined}
          aria-describedby={caption ? `${listId}-caption` : undefined}
          className="field pr-24 tabular"
          placeholder={selected && !clearOnSelect ? selected.city : placeholder}
          value={displayValue}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs tabular text-white/40"
        >
          {selected && !clearOnSelect ? selected.offsetLabel : '⌄'}
        </span>
      </div>

      {caption && (
        <p id={`${listId}-caption`} className="mt-2 text-xs text-white/40">
          {caption}
        </p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            layoutId={`${listId}-panel`}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute z-40 mt-2 w-full overflow-hidden rounded-2xl border border-white/[0.12] bg-ink-800/95 shadow-glass backdrop-blur-2xl"
          >
            <ul
              id={listId}
              ref={listRef}
              role="listbox"
              aria-label={label}
              className="scroll-slim max-h-72 overflow-y-auto py-1"
            >
              {results.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-white/40" role="presentation">
                  No timezone matches “{query}”
                </li>
              )}

              {results.map((option, index) => {
                const isActive = index === active;
                const isSelected = option.zone === value;
                return (
                  <li
                    key={option.zone}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActive(index)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commit(index)}
                    className={[
                      'flex cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-sm transition-colors',
                      isActive ? 'bg-accent/20 text-white' : 'text-white/70',
                    ].join(' ')}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{option.city}</span>
                      <span className="block truncate text-xs text-white/40">{option.zone}</span>
                    </span>
                    <span className="shrink-0 tabular text-xs text-white/45">
                      {option.offsetLabel}
                    </span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function buildZoneOptions(zones: string[], offsetFor: (zone: string) => string): ZoneOption[] {
  return zones
    .map((zone) => ({
      zone,
      city: cityOf(zone),
      region: regionOf(zone),
      offsetLabel: offsetFor(zone),
      alias: aliasOf(zone),
    }))
    .sort((a, b) => a.city.localeCompare(b.city));
}

export type { ZoneOption };
