/* Local stand-in for the page platform (@instinct/files).
   It renders the same markup and class names the hosted page uses, so the
   stylesheets (style.css + platform.css) lay it out identically. Check-offs
   are saved in this browser instead of the platform's data store. */
import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useState } from 'react';
import RAW from './data.json';

type Node = { type: string; props: Record<string, unknown>; children: string[] };
const NODES = (RAW as unknown as { nodes: Record<string, Node> }).nodes;

/* ---------------- routing (hash based, so deep links work on Pages) --------------- */
const RouterCtx = createContext<{ path: string; navigate: (to: string) => void }>({
  path: '/',
  navigate: () => {},
});

function readPath(): string {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return '/';
  return raw.startsWith('/') ? raw : '/' + raw;
}

export function FileRouter({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(readPath);
  useEffect(() => {
    const onHash = () => setPath(readPath());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const navigate = useCallback((to: string) => {
    window.location.hash = to;
    setPath(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);
  const value = useMemo(() => ({ path, navigate }), [path, navigate]);
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

export function useLocation() {
  const { path } = useContext(RouterCtx);
  return { pathname: path, search: '', hash: '' };
}

export function Route(_props: { path: string; element: React.ReactNode; end?: boolean }) {
  return null;
}

export function Routes({ children }: { children: React.ReactNode }) {
  const { path } = useContext(RouterCtx);
  const routes = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<{ path: string; element: React.ReactNode }> =>
      React.isValidElement(child) && child.type === Route
  );
  const hit =
    routes.find((route) => route.props.path === path) ||
    routes.find((route) => route.props.path === '/' && path === '/');
  return <>{hit ? hit.props.element : null}</>;
}

export function NavLink({
  to,
  children,
  end,
  className,
  ...rest
}: { to: string; children: React.ReactNode; end?: boolean; className?: string } & Record<string, unknown>) {
  const { path, navigate } = useContext(RouterCtx);
  const active = end ? path === to : path === to || (to !== '/' && path.startsWith(to));
  return (
    <a
      href={'#' + to}
      aria-current={active ? 'page' : undefined}
      className={[className, active ? 'active' : ''].filter(Boolean).join(' ') || undefined}
      onClick={(event) => {
        event.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/* ---------------- presentational pieces ---------------- */
export function FileCard({
  children,
  lang,
  dir,
}: {
  children: React.ReactNode;
  lang?: string;
  dir?: 'rtl' | 'ltr';
}) {
  return (
    <main className="file-card" lang={lang} dir={dir}>
      {children}
    </main>
  );
}

export function Header({ title, fact, intro }: { title?: React.ReactNode; fact?: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <header className="file-header">
      {title ? <h1 className="file-title">{title}</h1> : null}
      {fact ? <p className="file-fact">{fact}</p> : null}
      {intro ? <p className="file-intro">{intro}</p> : null}
    </header>
  );
}

export function Group({
  label,
  heading,
  children,
}: {
  label?: React.ReactNode;
  heading?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const id = useId();
  if (label && heading) {
    return (
      <section className="file-group" aria-labelledby={id}>
        <hgroup className="file-group-head">
          <p className="file-group-label">{label}</p>
          <h2 id={id} className="file-group-heading">
            {heading}
          </h2>
        </hgroup>
        {children}
      </section>
    );
  }
  const only = heading || label;
  if (!only) return <section className="file-group">{children}</section>;
  return (
    <section className="file-group" aria-labelledby={id}>
      <h2 id={id} className={heading ? 'file-group-heading' : 'file-group-label'}>
        {only}
      </h2>
      {children}
    </section>
  );
}

export function Paragraph({ children }: { children?: React.ReactNode }) {
  return <p className="file-p">{children}</p>;
}

export function Caption({ children }: { children?: React.ReactNode }) {
  return <p className="file-caption">{children}</p>;
}

export function Closing({ children }: { children?: React.ReactNode }) {
  return <footer className="file-closing">{children}</footer>;
}

export function TextLink({
  href,
  children,
  ...rest
}: { href: string; children?: React.ReactNode } & Record<string, unknown>) {
  const external = /^https?:/i.test(href);
  return (
    <a
      className="file-link"
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}

export function Callout({ tone = 'note', children }: { tone?: string; children?: React.ReactNode }) {
  return (
    <div className="file-callout" data-tone={tone}>
      {children}
    </div>
  );
}

export function List({ items, children }: { items?: React.ReactNode[]; children?: React.ReactNode }) {
  const rows = items || (React.Children.toArray(children) as React.ReactNode[]);
  return (
    <ul className="file-list">
      {rows.map((row, index) => (
        <li key={index}>{row}</li>
      ))}
    </ul>
  );
}

/* ---------------- data: his lists, from data/page-data.json, saved in this browser ---------------- */
export type LiveItem = Record<string, unknown> & { id: string };

const STORAGE_KEY = 'rabea-progress-v1';
const DATA_FILE = 'data/page-data.json';

let store: Record<string, LiveItem[]> = {};
const listeners = new Set<() => void>();

/* The copy that ships inside the bundle, used only if the data file cannot be
   fetched. The file is the one to edit. */
function baked(): Record<string, LiveItem[]> {
    const out: Record<string, LiveItem[]> = {};
    for (const [id, node] of Object.entries(NODES)) {
        if (node.type !== 'Collection') continue;
        out[id] = (node.children || []).map((child) => ({ id: child, ...(NODES[child]?.props || {}) }));
    }
    return out;
}

function readSaved(): Record<string, LiveItem[]> {
    try {
        const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

/* What he ticked off in this browser sits on top of the file: rows in the file
   win on shape, his saved row wins on his own marks, and rows he added himself
   stay. So editing the file never wipes his check-offs. */
function merge(base: Record<string, LiveItem[]>, saved: Record<string, LiveItem[]>): Record<string, LiveItem[]> {
    const out: Record<string, LiveItem[]> = {};
    const keys = new Set([...Object.keys(base), ...Object.keys(saved)]);
    for (const key of keys) {
        const baseRows = base[key] || [];
        const savedRows = saved[key] || [];
        const savedById = new Map(savedRows.map((row) => [row.id, row]));
        const merged = baseRows.map((row) => {
            const mine = savedById.get(row.id);
            return mine ? { ...row, ...mine } : row;
        });
        for (const row of savedRows) if (!merged.some((seen) => seen.id === row.id)) merged.push(row);
        out[key] = merged;
    }
    return out;
}

export async function primeData(): Promise<void> {
    let base = baked();
    try {
        const response = await fetch(new URL(DATA_FILE, document.baseURI).href, { cache: 'no-cache' });
        if (response.ok) {
            const json = (await response.json()) as Record<string, unknown>;
            const fromFile: Record<string, LiveItem[]> = {};
            for (const [key, value] of Object.entries(json)) {
                if (!key.startsWith('_') && Array.isArray(value)) fromFile[key] = value as LiveItem[];
            }
            if (Object.keys(fromFile).length) base = fromFile;
        }
    } catch {
        /* keep the bundled copy */
    }
    store = merge(base, readSaved());
    listeners.forEach((listener) => listener());
}

function commit(name: string, next: LiveItem[]) {
    store[name] = next;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
        /* private mode: keep it in memory for this visit */
    }
    listeners.forEach((listener) => listener());
}

export function useLiveItems(name: string): LiveItem[] {
    const [, bump] = useState(0);
    useEffect(() => {
        const listener = () => bump((n) => n + 1);
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, []);
    return store[name] || [];
}

export function useFileContext() {
    return { ready: true, isOwnerUser: true };
}

export function liveListEdits(name: string) {
    return {
        add(props: Record<string, unknown>, after?: string) {
            const id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
            const list = store[name] || [];
            const item: LiveItem = { id, ...props };
            const at = after ? list.findIndex((row) => row.id === after) : -1;
            const next = list.slice();
            if (at >= 0) next.splice(at + 1, 0, item);
            else next.push(item);
            commit(name, next);
            return id;
        },
        update(id: string, props: Record<string, unknown>) {
            commit(name, (store[name] || []).map((row) => (row.id === id ? { ...row, ...props } : row)));
        },
        remove(id: string) {
            commit(name, (store[name] || []).filter((row) => row.id !== id));
        },
    };
}
