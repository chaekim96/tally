import { useEffect, useMemo, useRef, useState } from 'react';
import { PanelLeft, Search, Settings, SquarePen, X } from 'lucide-react';
import type { Note } from '../../lib/types';
import type { AiStatus } from '../lib/ai';
import { dateKey, daysBetween, parseKey } from '../lib/dates';
import { noteTitle, totals } from '../lib/notes';
import { fmtMinutes } from '../lib/time';
import { ToolButton } from './ui/controls';

interface Props {
  notes: Note[];
  selectedId: string | null;
  aiStatus: AiStatus;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onOpenSettings: () => void;
}

const BUCKETS = ['Upcoming', 'Today', 'Yesterday', 'Previous 7 Days', 'Earlier'] as const;
type Bucket = (typeof BUCKETS)[number];

function bucketOf(date: string, today: string): Bucket {
  const d = daysBetween(today, date);
  if (d > 0) return 'Upcoming';
  if (d === 0) return 'Today';
  if (d === -1) return 'Yesterday';
  return d >= -7 ? 'Previous 7 Days' : 'Earlier';
}

/** Notes grouped by the day they're for; the next day up comes first under Upcoming. */
function groupNotes(notes: Note[], today: string) {
  const sorted = [...notes].sort((a, b) => {
    const fa = a.date > today, fb = b.date > today;
    if (fa !== fb) return fa ? -1 : 1;
    if (a.date !== b.date) return fa ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    return a.createdAt - b.createdAt;
  });
  const map = new Map<Bucket, Note[]>();
  for (const n of sorted) map.set(bucketOf(n.date, today), [...(map.get(bucketOf(n.date, today)) ?? []), n]);
  return BUCKETS.filter((b) => map.has(b)).map((b) => ({ label: b, notes: map.get(b)! }));
}

export default function Sidebar({ notes, selectedId, aiStatus, collapsed, onToggleCollapsed, onSelect, onCreate, onOpenSettings }: Props) {
  const [q, setQ] = useState('');
  const [focusSearch, setFocusSearch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const today = dateKey();

  useEffect(() => {
    if (!collapsed && focusSearch) { searchRef.current?.focus(); setFocusSearch(false); }
  }, [collapsed, focusSearch]);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = notes.filter((n) => !needle || noteTitle(n).toLowerCase().includes(needle)
      || n.items.some((i) => i.text.toLowerCase().includes(needle) || !!i.notes?.toLowerCase().includes(needle)));
    return groupNotes(filtered, today);
  }, [notes, q, today]);

  const status =
    aiStatus.mode === 'checking' ? { dot: 'bg-line-strong', label: 'Checking Claude…' }
    : aiStatus.mode === 'offline' ? { dot: 'border-[1.5px] border-ink', label: 'Offline estimates' }
    : aiStatus.mode === 'browser' ? { dot: 'bg-ink', label: 'Claude · your key' }
    : { dot: 'bg-ink', label: 'Claude · server key' };

  const newNoteButton = (
    <button onClick={onCreate} aria-label="New Note" title="New Note (⌘N)" className="tap sky-btn sky-btn--quiet sky-btn--sm sky-btn--icon">
      <SquarePen className="w-[18px] h-[18px]" />
    </button>
  );

  // Minimized: a rail of date tiles, like the Calendar app icon (desktop only; phones keep the full list).
  let rail: React.ReactNode = null;
  if (collapsed) {
    const all = groups.flatMap((g) => g.notes);
    rail = (
      <div className="hidden md:flex flex-col items-center h-full">
        <div className="safe-pt flex flex-col items-center gap-0.5 pt-2.5">
          <ToolButton label="Show Sidebar (⌃⌘S)" onClick={onToggleCollapsed}><PanelLeft className="w-[18px] h-[18px]" /></ToolButton>
          {newNoteButton}
          <ToolButton label="Search Notes" onClick={() => { setFocusSearch(true); onToggleCollapsed(); }}><Search className="w-[18px] h-[18px]" /></ToolButton>
        </div>
        <span aria-hidden className="w-8 my-2 border-t border-line" />
        <nav aria-label="Notes" className="flex-1 w-full overflow-y-auto flex flex-col items-center gap-1 pb-2">
          {all.map((n) => {
            const d = parseKey(n.date);
            const sameDay = all.filter((x) => x.date === n.date);
            const nth = sameDay.indexOf(n) + 1;
            const t = totals(n.items);
            const active = n.id === selectedId;
            return (
              <button
                key={n.id}
                onClick={() => onSelect(n.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={`${noteTitle(n)}${t.remaining ? `, ${fmtMinutes(t.remaining)} remaining` : ''}`}
                title={noteTitle(n)}
                className={`group relative w-[52px] shrink-0 py-2 rounded-(--radius-18) flex flex-col items-center leading-none transition-colors ${active ? 'bg-fill text-on-fill' : 'hover:bg-wash'}`}
              >
                <span className="text-[11px] font-semibold text-ink2 uppercase tracking-wide group-aria-[current=page]:text-on-fill">{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                <span className="font-mono text-[19px] mt-1">{d.getDate()}</span>
                {sameDay.length > 1 && (
                  <span aria-hidden className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-card-solid border border-line text-[11px] leading-4 font-mono text-ink2">{nth}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="py-2 flex flex-col items-center gap-1 border-t border-line w-full safe-pb">
          <ToolButton label="Settings (⌘,)" onClick={onOpenSettings}><Settings className="w-[18px] h-[18px]" /></ToolButton>
          <span role="status" aria-label={status.label} title={status.label} className={`w-2 h-2 rounded-full ${status.dot}`} />
        </div>
      </div>
    );
  }

  return (
    <>
    {rail}
    <div className={`${collapsed ? 'flex md:hidden' : 'flex'} flex-col h-full`}>
      <div className="safe-pt">
        <div className="h-14 px-2.5 flex items-center gap-0.5">
          <div className="hidden md:block">
            <ToolButton label="Hide Sidebar (⌃⌘S)" onClick={onToggleCollapsed}><PanelLeft className="w-[18px] h-[18px]" /></ToolButton>
          </div>
          {/* Product wordmark: the Electric seal + Tally in Poppins 600 (Builds brand book) */}
          <span className="wordmark ml-1.5 select-none">
            <img src="/favicon.svg" alt="" width={24} height={24} draggable={false} />
            Tally
          </span>
          <div className="ml-auto flex items-center gap-0.5">
            <ToolButton label="Settings (⌘,)" onClick={onOpenSettings}><Settings className="w-[18px] h-[18px]" /></ToolButton>
            {newNoteButton}
          </div>
        </div>
        <h1 className="px-4 pt-1 sky-subhead">Notes</h1>
        <div className="px-3 pt-2.5 pb-2">
          <label className="sky-control">
            <span className="sr-only">Search notes</span>
            <Search className="w-[18px] h-[18px]" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="sky-input pr-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button onClick={() => setQ('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 grid place-items-center rounded-full text-ink2 hover:bg-wash hover:text-ink">
                <X className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            )}
          </label>
        </div>
      </div>

      <nav aria-label="Notes" className="flex-1 overflow-y-auto px-2 pb-3">
        {groups.length === 0 ? (
          <p className="mt-20 text-center sky-meta px-6">
            {q ? `No results for “${q.trim()}”.` : 'No notes yet.'}
          </p>
        ) : (
          groups.map((g) => (
            <section key={g.label} className="mb-2">
              <h2 className="px-3 pt-3 pb-1.5 sky-kicker">{g.label}</h2>
              <ul className="space-y-0.5">
                {g.notes.map((n) => {
                  const t = totals(n.items);
                  const active = n.id === selectedId;
                  return (
                    <li key={n.id}>
                      <button
                        onClick={() => onSelect(n.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`group row w-full text-left px-3 py-2 rounded-(--radius-18) flex items-center gap-3 transition-colors ${active ? 'bg-fill text-on-fill' : 'hover:bg-wash'}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-medium truncate">{noteTitle(n)}</div>
                          <div className="text-[13px] text-ink2 truncate group-aria-[current=page]:text-on-fill">
                            {t.count} {t.count === 1 ? 'item' : 'items'}{t.doneCount ? ` · ${t.doneCount} completed` : ''}
                          </div>
                        </div>
                        {t.remaining > 0 && (
                          <span className="font-mono text-[12px] text-ink2 shrink-0 group-aria-[current=page]:text-on-fill" aria-label={`${fmtMinutes(t.remaining)} remaining`}>
                            {fmtMinutes(t.remaining, { compact: true })}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </nav>

      <div className="px-4 pt-3 pb-1 border-t border-line">
        <a className="endorse" href="https://chaekim.vercel.app" target="_blank" rel="noopener noreferrer"><i aria-hidden />a Chae Kim build</a>
      </div>
      <div className="px-4 h-9 flex items-center gap-2 text-[12px] text-ink2 safe-pb" role="status">
        <span className={`w-2 h-2 rounded-full ${status.dot}`} aria-hidden />
        <span className="truncate">{status.label}</span>
        <span className="ml-auto font-mono" aria-label={`${notes.length} notes`}>{notes.length}</span>
      </div>
    </div>
    </>
  );
}
