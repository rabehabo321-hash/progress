import React from 'react';
import { Callout, Caption, Closing, FileCard, Group, Header, List, NavLink, Paragraph, Route, Routes, TextLink, useLocation } from '@instinct/files';
import { stack as hairlineStack, slow as hairlineSlow, rebuild as hairlineRebuild, sieve as hairlineSieve, rail as hairlineRail, branches as hairlineBranches } from './vendor/hairline.js';
import { autoAnimate } from './vendor/autoanimate.js';
import { Chart } from './vendor/frappe-charts.js';
import PULSE from './pulse.json';
import { SECTION_ICONS } from './icons';
import type { SectionIconName } from './icons';
import * as kit from '@instinct/files';
import ADHKAR_DATA from './adhkar.json';

/* The vendored drawing and animation libraries load as plain files next to this
   one; their licences sit beside them in src/vendor. */
const VivusCtor: any = typeof window !== 'undefined' ? (window as any).Vivus : null;
const lottiePlayer: any = typeof window !== 'undefined' ? (window as any).lottie : null;

type LiveItem = {
    id: string;
    title?: string;
    detail?: string;
    note?: string;
    done?: boolean;
    badge?: string;
    url?: string;
    start?: string;
    end?: string;
    pdf?: string;
    opts?: string[];
    answer?: number;
};

type Edits = {
    add: (props: Record<string, unknown>, after?: string) => string;
    update: (id: string, props: Record<string, unknown>) => void;
    remove: (id: string) => void;
};

type KitApi = {
    useLiveItems?: (collection: string) => LiveItem[];
    useFileContext?: () => { ready: boolean; isOwnerUser: boolean };
    liveListEdits?: (collection: string) => Edits;
};

const api = kit as unknown as KitApi;

function useItems(collection: string): LiveItem[] {
    const items = api.useLiveItems ? api.useLiveItems(collection) : null;
    return Array.isArray(items) ? items : [];
}

function edits(collection: string): Edits | null {
    return api.liveListEdits ? api.liveListEdits(collection) : null;
}

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

function dayKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function stamp(date: Date): string {
    return `${dayKey(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isDay(value?: string): boolean {
    return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10));
}

function dayOf(value?: string): Date | null {
    if (!isDay(value)) return null;
    const [y, m, d] = (value as string).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shift(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

const DAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const TIME_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const TODAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

function dayLabel(key: string): string {
    const day = dayOf(key);
    return day ? DAY_LABEL.format(day) : '';
}

function stampLabel(value?: string): string {
    const day = dayOf(value);
    if (!day) return '';
    const time = (value as string).slice(11, 16);
    if (!/^\d{2}:\d{2}$/.test(time)) return DAY_LABEL.format(day);
    const [h, m] = time.split(':').map(Number);
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    return `${DAY_LABEL.format(day)}، ${TIME_LABEL.format(at)}`;
}

function firstNumber(text?: string): number {
    if (!text) return 0;
    const latin = text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    const match = latin.match(/\d+/);
    return match ? Number(match[0]) : 0;
}

/* ---------- course map ---------- */

type Chapter = { id: string; name: string; count: number; minutes: number };

const CHAPTERS: Chapter[] = [
    { id: 'ex-basics', name: 'الأساسيات', count: 3, minutes: 33 },
    { id: 'ex-lookup', name: 'المعادلات الشرطية والبحث', count: 7, minutes: 70 },
    { id: 'ex-data', name: 'التنقية وترتيب البيانات', count: 7, minutes: 62 },
    { id: 'ex-pivot', name: 'الجداول الديناميكية', count: 4, minutes: 63 },
    { id: 'ex-charts', name: 'الرسوم والتنسيق', count: 10, minutes: 81 },
    { id: 'ex-dates', name: 'التواريخ والنصوص', count: 5, minutes: 44 },
    { id: 'ex-formulas', name: 'معادلات متقدمة والتحليل', count: 11, minutes: 117 },
    { id: 'ex-reports', name: 'التقارير والمشاريع', count: 4, minutes: 82 },
    { id: 'ex-tools', name: 'أدوات الجداول', count: 5, minutes: 43 },
    { id: 'ex-hacks', name: 'حيل واختصارات', count: 10, minutes: 95 },
    { id: 'ex-macros', name: 'الماكرو', count: 1, minutes: 10 },
];

const EXCEL_LESSONS = 67;
const LESSON_IDS = Array.from({ length: EXCEL_LESSONS }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);

function countDone(items: LiveItem[]): number {
    return items.filter((item) => item.done === true).length;
}

function firstOpen(items: LiveItem[]): LiveItem | undefined {
    return items.find((item) => item.done !== true);
}

function useExcel() {
    const groups = CHAPTERS.map((chapter) => useItems(chapter.id));
    const items = groups.flat();
    const ordered = React.useMemo(
        () => [...items].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))),
        [items],
    );
    const byId = new Map(items.map((item) => [item.id, item]));
    const nextId = LESSON_IDS.find((id) => byId.get(id)?.done !== true) ?? LESSON_IDS[0];
    const next = byId.get(nextId);
    return {
        groups,
        items,
        ordered,
        done: countDone(items),
        total: items.length || EXCEL_LESSONS,
        nextNumber: Number(nextId.slice(1)),
        nextTitle: next?.title ?? '',
    };
}

/* ---------- streak ---------- */

function useActiveDays(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[] = [], prayerlog: LiveItem[] = []): Set<string> {
    const days = new Set<string>();
    prayerlog.forEach((item) => {
        if (!isDay(item.badge)) return;
        const key = (item.badge as string).slice(0, 10);
        const prayed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some((name) => String(item[name] ?? '') !== '');
        if (prayed) days.add(key);
    });
    plan.forEach((item) => {
        if (item.done === true && isDay(item.detail)) days.add((item.detail as string).slice(0, 10));
    });
    lessons.forEach((item) => {
        if (item.done === true && isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    gym.forEach((item) => {
        if (isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    english.forEach((item) => {
        if (!isDay(item.detail)) return;
        const key = (item.detail as string).slice(0, 10);
        if (item.badge === 'voice' || item.badge === 'mistake') days.add(key);
        else if (item.done === true) days.add(key);
    });
    return days;
}

function streakOf(days: Set<string>) {
    const sorted = [...days].sort();
    let longest = 0;
    let run = 0;
    let previous: string | null = null;
    sorted.forEach((key) => {
        const day = dayOf(key);
        if (!day) return;
        run = previous && dayKey(shift(dayOf(previous) as Date, 1)) === key ? run + 1 : 1;
        longest = Math.max(longest, run);
        previous = key;
    });
    const today = new Date();
    const todayKey = dayKey(today);
    let cursor = days.has(todayKey) ? todayKey : dayKey(shift(today, -1));
    let current = 0;
    while (days.has(cursor)) {
        current += 1;
        const day = dayOf(cursor) as Date;
        cursor = dayKey(shift(day, -1));
    }
    return { current, longest, activeToday: days.has(todayKey) };
}

function weekStartOf(date: Date): Date {
    const back = (date.getDay() + 1) % 7;
    return shift(date, -back);
}

/* ---------- activity map, sessions, plan ---------- */

const TRACKS: { key: string; name: string }[] = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

const MAX_SESSION_MINUTES = 180;

function minutesOf(value?: string): number {
    return firstNumber(value);
}

function useActivityScores(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[], sessions: LiveItem[], prayerlog: LiveItem[] = [], wirdlog: LiveItem[] = []) {
    return React.useMemo(() => {
        const scores = new Map<string, number>();
        const bump = (key: string, amount: number) => scores.set(key, (scores.get(key) || 0) + amount);
        lessons.forEach((item) => {
            if (item.done === true && isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        gym.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 2);
        });
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice' || item.badge === 'mistake') bump(key, 1);
            else if (item.done === true) bump(key, 1);
        });
        plan.forEach((item) => {
            if (item.done === true && isDay(item.detail)) bump((item.detail as string).slice(0, 10), 1);
        });
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (isDay(item.badge) && minutes > 0) bump((item.badge as string).slice(0, 10), Math.max(1, Math.round(minutes / 30)));
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge) && prayerPoints(item) > 0) bump((item.badge as string).slice(0, 10), 1);
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        return scores;
    }, [lessons, gym, english, plan, sessions, prayerlog, wirdlog]);
}

function levelOf(score: number): number {
    if (score <= 0) return 0;
    if (score <= 2) return 1;
    if (score <= 4) return 2;
    if (score <= 7) return 3;
    return 4;
}

function useYearCells(scores: Map<string, number>) {
    return React.useMemo(() => {
        const now = new Date();
        const today = dayKey(now);
        const cells: { key: string; level: number; future: boolean }[] = [];
        let day = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        while (day <= end) {
            const key = dayKey(day);
            cells.push({ key, level: levelOf(scores.get(key) || 0), future: key > today });
            day = shift(day, 1);
        }
        return cells;
    }, [scores]);
}

function useSessionStats(sessions: LiveItem[]) {
    return React.useMemo(() => {
        const today = dayKey(new Date());
        const start = weekStartOf(new Date());
        const now = new Date();
        const todayByTrack = new Map<string, number>();
        const weekByTrack = new Map<string, number>();
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (!isDay(item.badge) || minutes <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const track = item.title || '';
            if (key === today) todayByTrack.set(track, (todayByTrack.get(track) || 0) + minutes);
            const date = dayOf(key);
            if (date && date >= start && date <= now) weekByTrack.set(track, (weekByTrack.get(track) || 0) + minutes);
        });
        return { todayByTrack, weekByTrack };
    }, [sessions]);
}

function runningSession(sessions: LiveItem[], track: string) {
    return sessions.find((item) => item.title === track && !!item.start && minutesOf(item.detail) === 0);
}

function elapsedMinutes(startIso?: string): number {
    if (!startIso) return 0;
    const started = new Date(startIso).getTime();
    if (!Number.isFinite(started)) return 0;
    return Math.max(0, Math.floor((Date.now() - started) / 60000));
}

/* He trains weekly; with no history yet, his day one was a Friday and the plan was to repeat it. */
function isTrainingDay(gym: LiveItem[], date: Date): boolean {
    const counts = new Map<number, number>();
    gym.forEach((item) => {
        const day = dayOf(item.badge);
        if (day) counts.set(day.getDay(), (counts.get(day.getDay()) || 0) + 1);
    });
    if (counts.size === 0) return date.getDay() === 5;
    let best = -1;
    let bestCount = 0;
    counts.forEach((count, weekday) => {
        if (count > bestCount) { best = weekday; bestCount = count; }
    });
    return date.getDay() === best;
}

/* ---------- motion ---------- */

const calmMotion = () => typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The number the page shows while a total changes: it counts to the real value
   and stops there, so what is on screen is always the recorded number. */
function useCountUp(target: number, ms = 400): number {
    const [shown, setShown] = React.useState(target);
    const shownRef = React.useRef(target);
    React.useEffect(() => {
        const put = (value: number) => {
            shownRef.current = value;
            setShown(value);
        };
        const from = shownRef.current;
        if (calmMotion() || from === target || ms <= 0) {
            put(target);
            return;
        }
        let frame = 0;
        const began = Date.now();
        const step = () => {
            const part = Math.min(1, (Date.now() - began) / ms);
            if (part >= 1) {
                put(target);
                return;
            }
            const eased = 1 - Math.pow(1 - part, 3);
            put(Math.round(from + (target - from) * eased));
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, ms]);
    return shown;
}

/* Each character carries its own key, so only the digits that change are redrawn
   and only they play the little roll. */
function Ticker({ text }: { text: string }) {
    return <>{[...text].map((letter, index) => <span className="rm-digit" key={`${index}-${letter}`}>{letter}</span>)}</>;
}

/* Isometric line figures from hairline (MIT), vendored into the page: they draw
   themselves into this element and loop while nobody is pointing at them. */
type FigureName = 'stack' | 'slow' | 'rebuild' | 'sieve' | 'rail' | 'branches';
const FIGURES: Record<FigureName, (el: HTMLElement, options?: { play?: boolean; intensity?: number; theme?: 'auto' | 'light' | 'dark' }) => { destroy: () => void }> = {
    stack: hairlineStack,
    slow: hairlineSlow,
    rebuild: hairlineRebuild,
    sieve: hairlineSieve,
    rail: hairlineRail,
    branches: hairlineBranches
};

function Figure({ name, className }: { name: FigureName; className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        const drawn = FIGURES[name](element, { play: true, intensity: 0.5, theme: 'light' });
        /* Vivus (MIT) traces the figure's own lines once, so it arrives drawn
           instead of appearing. The dashes it leaves are cleared the moment it
           lands, or the figure's own morphing would look cut off. */
        let tracer: { destroy?: () => void } | null = null;
        const svg = element.querySelector('svg');
        if (svg && VivusCtor && !calmMotion()) {
            try {
                tracer = new VivusCtor(svg, {
                    type: 'delayed',
                    duration: 90,
                    start: 'autoplay',
                    animTimingFunction: VivusCtor.EASE_OUT,
                    pathTimingFunction: VivusCtor.EASE_OUT
                }, () => {
                    svg.querySelectorAll('path, ellipse, circle, line, polygon').forEach((shape) => {
                        const node = shape as SVGElement;
                        node.style.strokeDasharray = '';
                        node.style.strokeDashoffset = '';
                        node.style.fillOpacity = '';
                    });
                });
            } catch (error) {
                tracer = null;
            }
        }
        return () => {
            try { tracer?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            drawn.destroy();
        };
    }, [name]);
    return <div className={className ? `rm-figure ${className}` : 'rm-figure'} ref={host} aria-hidden="true" />;
}

/* The one figure that is not a hairline drawing: a calm loop built as a Lottie
   asset in the same ink, played by the MIT lottie-web light runtime. */
function LoopMark({ className }: { className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element || !lottiePlayer) return;
        let animation: any = null;
        try {
            animation = lottiePlayer.loadAnimation({
                container: element,
                renderer: 'svg',
                loop: true,
                autoplay: !calmMotion(),
                animationData: PULSE
            });
            if (calmMotion()) {
                animation.addEventListener('DOMLoaded', () => animation.goToAndStop(0, true));
            }
        } catch (error) {
            animation = null;
        }
        return () => {
            try { animation?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, []);
    return <div className={className ? `rm-figure rm-loop ${className}` : 'rm-figure rm-loop'} ref={host} aria-hidden="true" />;
}

/* Section marks: Phosphor duotone icons (MIT), one accent colour each, so a
   page's header shows the thing the page is about. Decorative only. */
function SectionMark({ name, color, className }: { name: SectionIconName; color: string; className?: string }) {
    const icon = SECTION_ICONS[name];
    if (!icon) return null;
    return <span className={className ? `rm-figure rm-sect ${className}` : 'rm-figure rm-sect'} style={{ color }} aria-hidden="true">
        <svg viewBox={icon.viewBox} fill="currentColor" focusable="false" dangerouslySetInnerHTML={{ __html: icon.body }} />
    </span>;
}

/* One wrapper per page: it mounts fresh on every move, which is what lets the
   page slide in and the cards follow it one after another. */
function Page({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={className ? `rm-page ${className}` : 'rm-page'}>{children}</div>;
}

/* ---------- shared bits ---------- */

function TrackBar({ value }: { value: number }) {
    const width = Math.max(0, Math.min(100, Math.round(value * 100)));
    return <div className="rm-bar" aria-hidden="true"><span style={{ width: `${width}%` }} /></div>;
}

function Track({ name, value, note, share, main, extra }: { name: string; value: string; note: string; share?: number; main?: boolean; extra?: React.ReactNode }) {
    return <div className={main ? 'rm-track is-main' : 'rm-track'}>
        <div className="rm-track-head">
            <span className="rm-track-name">{name}</span>
            <span className="rm-track-value">{value}</span>
        </div>
        {typeof share === 'number' ? <TrackBar value={share} /> : null}
        <p className="rm-track-note">{note}</p>
        {extra}
    </div>;
}

/* One tappable control per row: records the moment, or takes it back. */
function PdfSlot({ item }: { item: LiveItem }) {
    const href = item.pdf || item.url || '';
    const has = /^https?:\/\//.test(href);
    if (has) {
        return <a className="rm-pdfslot is-set" href={href} target="_blank" rel="noreferrer" dir="rtl"><bdi>PDF</bdi><span>الدرس</span></a>;
    }
    return <span className="rm-pdfslot is-empty" dir="rtl"><bdi>PDF</bdi><span>الدرس</span><span className="rm-pdf-state">لسه ناقص</span></span>;
}

function DoneRow({ collection, item, owner, openLabel = 'خلصت', doneLabel = 'تم', hideDetail = false, points, pdfSlot = false, children }: { collection: string; item: LiveItem; owner: boolean; openLabel?: string; doneLabel?: string; hideDetail?: boolean; points?: number; pdfSlot?: boolean; children?: React.ReactNode }) {
    const done = item.done === true;
    const toggle = () => {
        const target = edits(collection);
        if (!target) return;
        if (done) target.update(item.id, { done: false, badge: null });
        else target.update(item.id, { done: true, badge: stamp(new Date()) });
    };
    const pdf = item.url && /^https?:\/\//.test(item.url) ? item.url : '';
    const meta: string[] = [];
    if (!hideDetail && item.detail) meta.push(item.detail);
    if (typeof points === 'number' && points > 0) meta.push(`${points} نقط`);
    if (done) {
        const when = stampLabel(item.badge);
        if (when) meta.push(`تم ${when}`);
    }
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button
            type="button"
            className={done ? 'rm-chip is-done' : 'rm-chip'}
            onClick={toggle}
            disabled={!owner}
            aria-pressed={done}
            aria-label={`${item.title || ''} — ${done ? 'إلغاء' : openLabel}`}
        >{done ? doneLabel : openLabel}</button>
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            <span className="rm-meta">
                {meta.join(' · ')}
                {pdf && !pdfSlot ? <>{meta.length ? ' · ' : ''}<a className="rm-pdf" href={pdf} target="_blank" rel="noreferrer">PDF</a></> : null}
            </span>
            {pdfSlot ? <PdfSlot item={item} /> : null}
            {children}
        </div>
    </div>;
}

/* ---------- streak card ---------- */

function StreakCard({ current, longest, activeToday }: { current: number; longest: number; activeToday: boolean }) {
    return <div className="rm-streak">
        <div className="rm-streak-main">
            <span className="rm-streak-num">{current}</span>
            <span className="rm-streak-label">يوم ورا بعض</span>
        </div>
        <div className="rm-streak-side">
            <span className="rm-streak-long">أطول سلسلة: {longest} يوم</span>
            <span className={activeToday ? 'rm-streak-today is-active' : 'rm-streak-today'}>
                {activeToday ? 'النهاردة محسوب' : 'لسه محتاج حاجة النهاردة'}
            </span>
        </div>
    </div>;
}

/* ---------- gym ---------- */

function parseSets(detail?: string) {
    const match = (detail || '').match(/(\d+)\s*[×x]\s*(\d+)\s*·\s*([\d.]+)/);
    return match ? { sets: match[1], reps: match[2], weight: match[3] } : { sets: '', reps: '', weight: '' };
}

function GymLog({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [exercise, setExercise] = React.useState('');
    const [sets, setSets] = React.useState('');
    const [reps, setReps] = React.useState('');
    const [weight, setWeight] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');

    const history = [...items].sort((a, b) => String(b.badge).localeCompare(String(a.badge)));
    const lastByExercise = new Map<string, LiveItem>();
    history.forEach((item) => {
        const name = (item.title || '').trim();
        if (name && !lastByExercise.has(name)) lastByExercise.set(name, item);
    });
    const known = [...lastByExercise.keys()].slice(0, 8);
    const current = exercise.trim() ? lastByExercise.get(exercise.trim()) : undefined;

    const fill = (item: LiveItem) => {
        setExercise(item.title || '');
        const parsed = parseSets(item.detail);
        setSets(parsed.sets);
        setReps(parsed.reps);
        setWeight(parsed.weight);
        setStatus('');
    };

    const save = () => {
        const name = exercise.trim();
        if (!name) { setStatus('اكتب اسم التمرين الأول'); return; }
        const parts: string[] = [];
        if (sets.trim() && reps.trim()) parts.push(`${sets.trim()}×${reps.trim()}`);
        if (weight.trim()) parts.push(`${weight.trim()} كجم`);
        const target = edits('gym');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({
            title: name,
            detail: parts.join(' · '),
            badge: dayKey(new Date()),
            note: note.trim(),
        });
        setNote('');
        setStatus('اتسجل');
    };

    const remove = (id: string) => {
        const target = edits('gym');
        if (target) target.remove(id);
    };

    return <>
        <div className="rm-form">
            <label className="rm-field rm-field-wide">
                <span className="rm-label">التمرين</span>
                <input className="rm-input" value={exercise} onChange={(event) => setExercise(event.target.value)} placeholder="اسم التمرين" />
            </label>
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">سِتات</span>
                    <input className="rm-input" inputMode="numeric" value={sets} onChange={(event) => setSets(event.target.value)} placeholder="3" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">عدّات</span>
                    <input className="rm-input" inputMode="numeric" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="10" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">وزن</span>
                    <input className="rm-input" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="40" />
                </label>
            </div>
            <label className="rm-field rm-field-wide">
                <span className="rm-label">ملاحظة</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="اختياري" />
            </label>
            {current
                ? <p className="rm-last">آخر مرة {exercise.trim()}: {current.detail || 'من غير أرقام'}{current.badge ? ` · ${dayLabel(current.badge)}` : ''}</p>
                : history[0]
                    ? <p className="rm-last">آخر مرة {history[0].title}: {history[0].detail || 'من غير أرقام'}{history[0].badge ? ` · ${dayLabel(history[0].badge)}` : ''}</p>
                    : null}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={save} disabled={!owner}>سجّل التمرين</button>
                {status ? <span className="rm-status">{status}</span> : null}
            </div>
        </div>

        {known.length > 0 ? <div className="rm-quick">
            {known.map((name) => {
                const last = lastByExercise.get(name) as LiveItem;
                return <button key={name} type="button" className="rm-quick-chip" onClick={() => fill(last)} disabled={!owner}>
                    <span className="rm-quick-name">{name}</span>
                    <span className="rm-quick-last">{last.detail || '—'}</span>
                </button>;
            })}
        </div> : <p className="rm-empty">أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.</p>}

        {history.length > 0 ? <div className="rm-hist rm-anim">
            {history.slice(0, 10).map((item) => <div key={item.id} className="rm-hist-row">
                <span className="rm-hist-date">{dayLabel(item.badge)}</span>
                <span className="rm-hist-body">
                    <span className="rm-title">{item.title}</span>
                    <span className="rm-meta">{item.detail}{item.note ? ` · ${item.note}` : ''}</span>
                </span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div> : null}
    </>;
}

/* ---------- english ---------- */

function EnglishDay({ day, items, owner }: { day: string; items: LiveItem[]; owner: boolean }) {
    const sentences = items.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const voice = items.filter((item) => item.badge === 'voice');
    const mistakes = items.filter((item) => item.badge === 'mistake');
    const [sentence, setSentence] = React.useState('');
    const [voiceText, setVoiceText] = React.useState('');
    const [mistakeText, setMistakeText] = React.useState('');

    const addSentence = () => {
        const text = sentence.trim();
        if (!text) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: text, detail: day, badge: 'sentence' });
        setSentence('');
    };
    const addNote = (kind: 'voice' | 'mistake', text: string, clear: () => void) => {
        const value = text.trim();
        if (!value) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: value, detail: day, badge: kind });
        clear();
    };
    const remove = (id: string) => {
        const target = edits('english');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{day === dayKey(new Date()) ? 'النهاردة' : dayLabel(day)}</span>
            <span className="rm-card-meta">{sentences.filter((item) => item.done === true).length} من {sentences.length} جملة اتقالت</span>
        </div>

        {sentences.length === 0 ? <p className="rm-empty">لسه مفيش جمل لليوم ده.</p> : <div className="rm-sent">
            {sentences.map((item) => <DoneRow key={item.id} collection="english" item={item} owner={owner} openLabel="قلتها" doneLabel="اتقالت" hideDetail />)}
        </div>}

        <div className="rm-add-row">
            <input className="rm-input" value={sentence} onChange={(event) => setSentence(event.target.value)} placeholder="ضيف جملة" />
            <button type="button" className="rm-add" onClick={addSentence} disabled={!owner}>ضيف</button>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">ملاحظة الفويس</span>
            {voice.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={voiceText} onChange={(event) => setVoiceText(event.target.value)} placeholder="إيه اللي اشتغل في الفويس؟" />
                <button type="button" className="rm-add" onClick={() => addNote('voice', voiceText, () => setVoiceText(''))} disabled={!owner}>حفظ</button>
            </div>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">غلطات اتصححت</span>
            {mistakes.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={mistakeText} onChange={(event) => setMistakeText(event.target.value)} placeholder="غلطة واتصلحت" />
                <button type="button" className="rm-add" onClick={() => addNote('mistake', mistakeText, () => setMistakeText(''))} disabled={!owner}>حفظ</button>
            </div>
        </div>
    </div>;
}

/* ---------- weekly review ---------- */

const REVIEW_FIELDS: { key: string; label: string; placeholder: string }[] = [
    { key: 'moved', label: 'اللي اتحرك', placeholder: 'إيه اللي خلص فعلًا الأسبوع ده؟' },
    { key: 'stalled', label: 'اللي وقف', placeholder: 'إيه اللي اتأخر أو وقف؟' },
    { key: 'plan', label: 'خطة الأسبوع الجاي', placeholder: 'أول حاجة هتعملها الأسبوع الجاي' },
];

function WeeklyReview({ items, numbers, owner }: { items: LiveItem[]; numbers: { label: string; value: string }[]; owner: boolean }) {
    const start = weekStartOf(new Date());
    const key = dayKey(start);
    const saved = (kind: string) => items.find((item) => item.detail === key && item.badge === kind);
    const [draft, setDraft] = React.useState<Record<string, string>>({});
    const [status, setStatus] = React.useState('');

    const valueOf = (kind: string) => (draft[kind] !== undefined ? draft[kind] : saved(kind)?.title || '');

    const save = () => {
        const target = edits('review');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        REVIEW_FIELDS.forEach((field) => {
            const text = valueOf(field.key).trim();
            const existing = saved(field.key);
            if (existing && existing.title === text) return;
            if (existing) target.update(existing.id, { title: text });
            else if (text) target.add({ title: text, detail: key, badge: field.key });
        });
        setStatus('اتحفظت');
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">مراجعة الأسبوع</span>
            <span className="rm-card-meta">من {dayLabel(key)}</span>
        </div>
        <div className="rm-numbers">
            {numbers.map((number) => <div key={number.label} className="rm-number">
                <span className="rm-number-value">{number.value}</span>
                <span className="rm-number-label">{number.label}</span>
            </div>)}
        </div>
        {REVIEW_FIELDS.map((field) => <label key={field.key} className="rm-field rm-field-wide">
            <span className="rm-label">{field.label}</span>
            <textarea
                className="rm-input rm-textarea"
                rows={2}
                value={valueOf(field.key)}
                placeholder={field.placeholder}
                onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
            />
        </label>)}
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>حفظ المراجعة</button>
            {status ? <span className="rm-status">{status}</span> : null}
        </div>
    </div>;
}

/* ---------- daily plan ---------- */

function PlanRow({ kind, label, meta, points, existing, owner }: { kind: string; label: string; meta?: string; points?: number; existing?: LiveItem; owner: boolean }) {
    const done = existing?.done === true;
    const toggle = () => {
        const target = edits('plan');
        if (!target) return;
        const day = dayKey(new Date());
        if (existing) target.update(existing.id, { done: !done, detail: day, badge: kind });
        else target.add({ title: label, detail: day, badge: kind, done: true });
    };
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} onClick={toggle} disabled={!owner} aria-pressed={done} aria-label={`${label} — ${done ? 'إلغاء' : 'خلصت'}`}>
            {done ? 'تم' : 'خلصت'}
        </button>
        <div className="rm-row-body">
            <span className="rm-title">{label}</span>
            {meta || points ? <span className="rm-meta">{[meta, typeof points === 'number' && points > 0 ? `${points} نقط` : ''].filter(Boolean).join(' · ')}</span> : null}
        </div>
    </div>;
}

function DailyPlan({ lessons, english, gym, plan, owner }: {
    lessons: { item: LiveItem; collection: string }[];
    english: LiveItem[];
    gym: LiveItem[];
    plan: LiveItem[];
    owner: boolean;
}) {
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === day && item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <div className="rm-list rm-anim">
            {lessons.map(({ item, collection }) => <DoneRow key={item.id} collection={collection} item={item} owner={owner} points={POINTS.lesson} pdfSlot />)}
            <PlanRow
                kind="english"
                label="5 جمل إنجليزي"
                meta={sentences.length ? `${doneSentences} من ${sentences.length} جملة مسجلة` : 'الكارت في صفحة English'}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
            {gymToday ? <PlanRow
                kind="gym"
                label="الجيم النهاردة"
                meta="سجّل التمارين بالأرقام في صفحة Gym"
                points={POINTS.gym}
                existing={todayPlan.find((item) => item.badge === 'gym')}
                owner={owner}
            /> : null}
        </div>
    </>;
}

/* ---------- heatmap ---------- */

function Heatmap({ cells }: { cells: { key: string; level: number; future: boolean }[] }) {
    const active = cells.filter((cell) => cell.level > 0).length;
    const scrollRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const node = scrollRef.current;
        if (!node) return;
        const jump = () => {
            const span = node.scrollWidth - node.clientWidth;
            const rtl = window.getComputedStyle(node).direction === 'rtl';
            node.scrollLeft = rtl ? -span : span;
        };
        jump();
        const first = window.setTimeout(jump, 80);
        const second = window.setTimeout(jump, 400);
        return () => {
            window.clearTimeout(first);
            window.clearTimeout(second);
        };
    }, [cells.length]);
    return <div className="rm-heat">
        <div className="rm-card-head">
            <span className="rm-card-title">السنة</span>
            <span className="rm-card-meta">{active} يوم فيه نشاط</span>
        </div>
        <div className="rm-heat-scroll" ref={scrollRef}>
            <div className="rm-heat-grid" role="img" aria-label={`${active} يوم فيه نشاط في ${new Date().getFullYear()}`}>
                {cells.map((cell) => <span key={cell.key} className={`rm-heat-cell l${cell.level}${cell.future ? ' future' : ''}`} title={cell.key} />)}
            </div>
        </div>
        <div className="rm-heat-legend">
            <span className="rm-card-meta">أقل</span>
            {[0, 1, 2, 3, 4].map((level) => <span key={level} className={`rm-heat-cell l${level}`} />)}
            <span className="rm-card-meta">أكتر</span>
        </div>
    </div>;
}

/* ---------- session timer ---------- */

function TrackTimer({ track, sessions, owner, minutesToday, minutesWeek }: { track: string; sessions: LiveItem[]; owner: boolean; minutesToday: number; minutesWeek: number }) {
    const running = runningSession(sessions, track);
    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 30000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);
    const [fix, setFix] = React.useState('');
    const elapsed = Math.min(MAX_SESSION_MINUTES, elapsedMinutes(running?.start));
    const today = dayKey(new Date());
    const capped = sessions.find((item) => item.title === track && (item.badge || '').slice(0, 10) === today && !item.start && minutesOf(item.detail) >= MAX_SESSION_MINUTES);

    const start = () => {
        const target = edits('sessions');
        if (!target) return;
        target.add({ title: track, badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('sessions');
        if (!target || !running) return;
        target.update(running.id, { detail: String(Math.max(1, elapsed)), start: null });
    };
    const correct = () => {
        const target = edits('sessions');
        if (!target || !capped) return;
        target.update(capped.id, { detail: String(Math.max(1, firstNumber(fix))) });
        setFix('');
    };

    return <div className="rm-timer">
        <button type="button" className={running ? 'rm-timer-btn is-running' : 'rm-timer-btn'} onClick={running ? stop : start} disabled={!owner}>
            {running ? `وقّف · ${elapsed} د` : 'ابدأ'}
        </button>
        <span className="rm-minutes">{`النهاردة ${minutesToday} د · الأسبوع ${minutesWeek} د`}</span>
        {capped ? <div className="rm-fix">
            <span className="rm-label">قفلتها متأخر؟ صحّح الدقايق</span>
            <div className="rm-add-row">
                <input className="rm-input" inputMode="numeric" value={fix} onChange={(event) => setFix(event.target.value)} placeholder="الدقايق الصح" />
                <button type="button" className="rm-add" onClick={correct} disabled={!owner || !fix.trim()}>حفظ</button>
            </div>
        </div> : null}
    </div>;
}

/* ---------- study time ---------- */

function unitText(count: number, one: string, two: string, few: string, many: string): string {
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return `${count} ${few}`;
    return `${count} ${many}`;
}

function fmtSpan(seconds: number): string {
    const total = Math.max(0, Math.round(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    const parts: string[] = [];
    if (hours > 0) parts.push(unitText(hours, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'));
    if (minutes > 0) parts.push(unitText(minutes, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة'));
    if (rest > 0 || parts.length === 0) parts.push(unitText(rest, 'ثانية', 'ثانيتين', 'ثواني', 'ثانية'));
    return parts.join(' و');
}

function sessionSeconds(item: LiveItem): number {
    const began = item.start ? new Date(item.start).getTime() : NaN;
    const ended = item.end ? new Date(item.end).getTime() : NaN;
    if (Number.isFinite(began) && Number.isFinite(ended) && ended > began) return Math.round((ended - began) / 1000);
    return firstNumber(item.detail);
}

function clockOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) ? TIME_LABEL.format(date) : '';
}

function hourMinuteOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (!Number.isFinite(date.getTime())) return '';
    const pad2 = (value: number) => String(value).padStart(2, '0');
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function clockParts(seconds: number): string[] {
    const safe = Math.max(0, Math.floor(seconds));
    const pad2 = (value: number) => String(value).padStart(2, '0');
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const rest = safe % 60;
    return hours > 0 ? [String(hours), pad2(minutes), pad2(rest)] : [pad2(minutes), pad2(rest)];
}

/* Hours per day for the last week, summed from the same sessions this page
   records. The chart stores nothing of its own. */
function HoursChart({ sessions }: { sessions: LiveItem[] }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const seconds = new Map<string, number>();
        sessions.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 6; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            const hours = Math.round(((seconds.get(key) || 0) / 3600) * 10) / 10;
            out.push({ key, label: String(date.getDate()), value: hours });
        }
        return out;
    }, [sessions]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day) => day.label),
                    datasets: [{ name: 'ساعات', values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => `${value} ساعة` }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const total = Math.round(days.reduce((carry, day) => carry + day.value, 0) * 10) / 10;
    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">ساعات آخر 7 أيام</span>
            <span className="rm-card-meta">{total > 0 ? `${total} ساعة` : 'لسه فاضي'}</span>
        </div>
        {total > 0
            ? <div className="rm-chart" ref={host} />
            : <p className="rm-empty">أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.</p>}
    </div>;
}

/* ---------- the in-page assistant ---------- */

/* It answers only from what this page already holds: the lesson he is on, his
   English days, the gym log, the study sessions and the points total. No key,
   no network, and it says plainly when it does not understand. */
type AssistantIntent = 'plan' | 'review' | 'next' | null;

function assistantIntent(text: string): AssistantIntent {
    const clean = text.trim().toLowerCase();
    if (!clean) return null;
    if (/خطط|خطة|خطه|يومي|أعمل إيه|اعمل ايه|مذاكر[ةه]|النهاردة/.test(clean)) return 'plan';
    if (/راجع|مراجعة|مراجعه|تقدمي|تقدم|حصيلة|إحصائ|احصائ|ساعات/.test(clean)) return 'review';
    if (/الجاي|جاي|بعد كده|بعدين|التالي|تالي|اللي بعد/.test(clean)) return 'next';
    return null;
}

function AssistantCard({ excel, english, gym, studytime, queue, streak, points, planLessons }: {
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    gym: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    streak: { current: number; longest: number };
    points: { earned: number; possible: number; total: number };
    planLessons: { item: LiveItem }[];
}) {
    const [draft, setDraft] = React.useState('');
    const [answer, setAnswer] = React.useState('');

    const today = dayKey(new Date());
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === today && item.badge !== 'voice' && item.badge !== 'mistake');
    const sentencesDone = sentences.filter((item) => item.done === true).length;
    const englishDays = new Set(english.filter((item) => isDay(item.detail)).map((item) => (item.detail as string).slice(0, 10))).size;
    const hours = React.useMemo(() => {
        const seconds = new Map<string, number>();
        studytime.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        let total = 0;
        for (let back = 6; back >= 0; back -= 1) total += seconds.get(dayKey(shift(new Date(), -back))) || 0;
        return Math.round((total / 3600) * 10) / 10;
    }, [studytime]);
    const queued = React.useMemo(() => {
        const next = new Map<string, string>();
        queue.filter((item) => item.done !== true).forEach((item) => {
            const track = String(item.detail ?? '');
            if (track && !next.has(track)) next.set(track, String(item.title ?? ''));
        });
        return [...next.entries()].slice(0, 3);
    }, [queue]);

    const planText = () => {
        const next = planLessons.slice(0, 3).map((entry) => Number(String(entry.item.id).slice(1))).filter((value) => Number.isFinite(value));
        const lines: string[] = [];
        lines.push(`خطة النهاردة: ابدأ بالحلقة ${excel.nextNumber}${excel.nextTitle ? ` — ${excel.nextTitle}` : ''}، وانت خلصت ${excel.done} من ${excel.total}.`);
        if (next.length > 1) lines.push(`وبعدها الحلقة ${next.slice(1).join(' والحلقة ')}.`);
        if (sentences.length === 0) lines.push('ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل.');
        else if (sentencesDone < sentences.length) lines.push(`فاضل ${sentences.length - sentencesDone} جملة إنجليزي من ${sentences.length}.`);
        else lines.push('وجمل الإنجليزي خلصت النهاردة.');
        if (isTrainingDay(gym, new Date())) lines.push('وعندك تمرين جيم النهاردة.');
        lines.push(hours > 0 ? `ساعات الأسبوع: ${hours} ساعة.` : 'ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر.');
        return lines.join(' ');
    };

    const reviewText = () => {
        const share = excel.total > 0 ? Math.round((excel.done / excel.total) * 100) : 0;
        return `راجع تقدمي: إكسل ${excel.done} من ${excel.total} حلقة (${share}%). إنجليزي ${englishDays} يوم مسجل. جيم ${gym.length} جلسة. آخر 7 أيام مذاكرة ${hours} ساعة. سلسلة ${streak.current} يوم، وأطول سلسلة ${streak.longest}. إجمالي ${points.total} نقطة، والنهاردة ${points.earned} من ${points.possible}.`;
    };

    const nextText = () => {
        const lines: string[] = [`إيه الجاي: الحلقة ${excel.nextNumber}${excel.nextTitle ? ` — ${excel.nextTitle}` : ''}.`];
        if (queued.length) lines.push(`وفي الطابور: ${queued.map(([track, title]) => `${title} (${track})`).join('، ')}.`);
        if (planLessons.length > 1) lines.push(`وبعدها الحلقة ${planLessons.slice(1, 3).map((entry) => Number(String(entry.item.id).slice(1))).join(' والحلقة ')}.`);
        if (hours === 0) lines.push('وأول حاجة تعملها: ابدأ مؤقت Study Time.');
        return lines.join(' ');
    };

    const reply = (intent: AssistantIntent) => {
        if (intent === 'plan') return planText();
        if (intent === 'review') return reviewText();
        if (intent === 'next') return nextText();
        return 'مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.';
    };

    const ask = (text: string) => {
        setAnswer(reply(assistantIntent(text)));
    };

    return <div className="rm-card rm-assistant">
        <div className="rm-card-head">
            <span className="rm-card-title">المساعد</span>
            <span className="rm-card-meta">من بيانات الصفحة</span>
        </div>
        <div className="rm-assist-actions">
            <button type="button" className="rm-track-chip" onClick={() => ask('خطط يومي')}>خطط يومي</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('راجع تقدمي')}>راجع تقدمي</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('إيه الجاي')}>إيه الجاي</button>
            <a className="rm-friday" href="https://wa.me/16508702892" target="_blank" rel="noopener noreferrer">اسأل فرايدي</a>
        </div>
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && draft.trim()) { ask(draft); setDraft(''); } }}
                placeholder="اكتب: خطط يومي / راجع تقدمي / إيه الجاي"
            />
            <button type="button" className="rm-add" onClick={() => { ask(draft); setDraft(''); }}>اسأل</button>
        </div>
        {answer ? <p className="rm-story-note">{answer}</p> : <p className="rm-story-note">دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.</p>}
    </div>;
}

function StudyTimePage({ owner, sessions }: { owner: boolean; sessions: LiveItem[] }) {
    const running = sessions.find((item) => !!item.start && !item.end);
    const finished = React.useMemo(() => sessions
        .filter((item) => !!item.start && !!item.end && sessionSeconds(item) > 0)
        .sort((a, b) => new Date(b.start as string).getTime() - new Date(a.start as string).getTime()), [sessions]);
    const today = dayKey(new Date());
    const todaySessions = finished.filter((item) => (item.badge || '').slice(0, 10) === today);
    const todaySeconds = todaySessions.reduce((sum, item) => sum + sessionSeconds(item), 0);

    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 1000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);

    const startedAt = running ? new Date(running.start as string).getTime() : 0;
    const elapsedSeconds = running && Number.isFinite(startedAt) ? Math.max(0, (Date.now() - startedAt) / 1000) : 0;

    const start = () => {
        const target = edits('studytime');
        if (!target || running) return;
        target.add({ title: 'study', badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('studytime');
        if (!target || !running) return;
        const began = new Date(running.start as string);
        const ended = new Date();
        const seconds = Math.max(1, Math.round((ended.getTime() - began.getTime()) / 1000));
        target.update(running.id, { end: ended.toISOString(), detail: String(seconds), badge: dayKey(began) });
    };
    const remove = (id: string) => {
        const target = edits('studytime');
        if (target) target.remove(id);
    };

    return <>
        <SectionNav sticky />
        <Header
            title="Study Time"
            fact={todaySeconds > 0 ? `${fmtSpan(todaySeconds)} النهاردة` : 'لسه مفيش وقت النهاردة'}
            intro="دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده."
        />

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{running ? 'شغال دلوقتي' : 'جاهز تبدأ؟'}</span>
                <span className="rm-card-meta">{running ? `بدأت ${clockOf(running.start)}` : 'الوقت هيبدأ من الصفر'}</span>
            </div>
            <div className={running ? 'rm-clock is-running' : 'rm-clock'} dir="ltr" aria-live="off">
                {clockParts(elapsedSeconds).map((part, index) => <React.Fragment key={index}>
                    {index > 0 ? <span className="rm-clock-sep">:</span> : null}
                    <span className="rm-clock-part"><Ticker text={part} /></span>
                </React.Fragment>)}
            </div>
            <button type="button" className={running ? 'rm-timer-big is-running' : 'rm-timer-big'} onClick={running ? stop : start} disabled={!owner}>
                {running ? 'وقّف' : 'ابدأ'}
            </button>
            {!owner ? <span className="rm-status">الحفظ بيتاح لما تفتح الصفحة بحسابك.</span> : null}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">الجلسات</span>
                <span className="rm-card-meta">{finished.length ? `${finished.length} جلسة` : 'لسه فاضي'}</span>
            </div>
            {finished.length === 0
                ? <p className="rm-empty">أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.</p>
                : <div className="rm-list">{finished.map((item, index) => <div className={index === finished.length - 1 ? 'rm-row-wrap is-last' : 'rm-row-wrap'} key={item.id}>
                    <div className="rm-session">
                        <span className="rm-session-range">
                            <bdi>{(item.badge || '').slice(0, 10) === today ? 'النهاردة' : dayLabel(item.badge)}</bdi>
                            <bdi className="rm-session-times" dir="ltr">{`${hourMinuteOf(item.start)} – ${hourMinuteOf(item.end)}`}</bdi>
                        </span>
                        <span className="rm-session-dur">{fmtSpan(sessionSeconds(item))}</span>
                    </div>
                    {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
                </div>)}</div>}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">مجموع النهاردة</span>
                <span className="rm-card-meta">{dayLabel(dayKey(new Date()))}</span>
            </div>
            <div className="rm-total-row">
                <div className="rm-total">
                    <span className="rm-total-value">{fmtSpan(todaySeconds)}</span>
                    <span className="rm-label">{todaySessions.length ? `${todaySessions.length} جلسة` : 'مفيش جلسات'}</span>
                </div>
                <Figure name="slow" className="rm-fig-total" />
            </div>
        </div>

        <HoursChart sessions={finished} />
    </>;
}

/* ---------- lesson quiz ---------- */

function Quiz({ lessonId, questions, answers, owner }: { lessonId: string; questions: LiveItem[]; answers: LiveItem[]; owner: boolean }) {
    const [open, setOpen] = React.useState(false);
    const mine = React.useMemo(() => {
        const map = new Map<string, LiveItem>();
        answers.forEach((item) => map.set(item.title || '', item));
        return map;
    }, [answers]);
    if (questions.length === 0) return <span className="rm-quiz-state">الأسئلة لسه</span>;

    const wrong = questions.filter((question) => mine.get(question.id)?.badge === 'wrong').length;
    const pick = (question: LiveItem, index: number) => {
        const target = edits('answers');
        if (!target) return;
        const right = typeof question.answer === 'number' && question.answer === index;
        const existing = mine.get(question.id);
        const props = { title: question.id, detail: String(index), badge: right ? 'right' : 'wrong', note: dayKey(new Date()) };
        if (existing) target.update(existing.id, props);
        else target.add(props);
    };

    return <div className="rm-quiz">
        <button type="button" className="rm-quiz-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
            {`كويز · ${questions.length} سؤال${wrong ? ` · غلطت في ${wrong}` : ''}`}
        </button>
        {open ? <div className="rm-quiz-body">
            {questions.map((question) => {
                const picked = mine.get(question.id);
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{question.title}</span>
                    <div className="rm-opts">
                        {opts.map((opt, index) => {
                            const chosen = !!picked && firstNumber(picked.detail) === index;
                            const right = typeof question.answer === 'number' && question.answer === index;
                            const cls = picked ? (right ? 'rm-opt is-right' : chosen ? 'rm-opt is-wrong' : 'rm-opt') : 'rm-opt';
                            return <button key={index} type="button" className={cls} disabled={!owner} onClick={() => pick(question, index)}>{opt}</button>;
                        })}
                    </div>
                    {picked ? <span className="rm-quiz-state">{picked.badge === 'right' ? 'صح' : 'غلط — الصح متعلّم'}</span> : null}
                </div>;
            })}
            <span className="rm-card-meta">{`درس ${lessonId}`}</span>
        </div> : null}
    </div>;
}

/* ---------- monthly target ---------- */

const DEFAULT_TARGETS: { key: string; label: string; target: number; days: number }[] = [
    { key: 'excel', label: 'دروس إكسل', target: 67, days: 17 },
    { key: 'english', label: 'أيام إنجليزي', target: 30, days: 30 },
    { key: 'gym', label: 'جلسات جيم', target: 12, days: 30 },
];

function Targets({ items, values, owner }: { items: LiveItem[]; values: Record<string, number>; owner: boolean }) {
    const [editing, setEditing] = React.useState('');
    const [draft, setDraft] = React.useState<{ target: string; deadline: string }>({ target: '', deadline: '' });
    const recordOf = (key: string) => items.find((item) => item.title === key);

    const save = (key: string, fallback: { target: number; days: number }) => {
        const target = edits('targets');
        if (!target) return;
        const value = firstNumber(draft.target) || fallback.target;
        const deadline = isDay(draft.deadline) ? draft.deadline : dayKey(shift(new Date(), fallback.days));
        const existing = recordOf(key);
        const props = { title: key, detail: String(value), badge: deadline };
        if (existing) target.update(existing.id, props);
        else target.add(props);
        setEditing('');
    };

    return <div className="rm-targets">
        {DEFAULT_TARGETS.map((row) => {
            const record = recordOf(row.key);
            const target = record ? firstNumber(record.detail) || row.target : row.target;
            const deadline = record && isDay(record.badge) ? (record.badge as string) : dayKey(shift(new Date(), row.days));
            const done = values[row.key] || 0;
            const share = target > 0 ? Math.min(1, done / target) : 0;
            const deadlineDay = dayOf(deadline);
            const left = deadlineDay ? Math.max(0, Math.round((deadlineDay.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)) : 0;
            return <div key={row.key} className="rm-target">
                <div className="rm-track-head">
                    <span className="rm-track-name">{row.label}</span>
                    <span className="rm-track-value">{`${done} من ${target}`}</span>
                </div>
                <div className="rm-bar"><span style={{ width: `${Math.round(share * 100)}%` }} /></div>
                <div className="rm-target-foot">
                    <span className="rm-card-meta">{`${left} يوم فاضل · لحد ${dayLabel(deadline)}`}</span>
                    <button type="button" className="rm-link-btn" onClick={() => {
                        setEditing(editing === row.key ? '' : row.key);
                        setDraft({ target: String(target), deadline });
                    }}>{editing === row.key ? 'إلغاء' : 'عدّل'}</button>
                </div>
                {editing === row.key ? <div className="rm-target-edit">
                    <label className="rm-field">
                        <span className="rm-label">الهدف</span>
                        <input className="rm-input" inputMode="numeric" value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} />
                    </label>
                    <label className="rm-field">
                        <span className="rm-label">آخر ميعاد</span>
                        <input className="rm-input" type="date" value={draft.deadline} onChange={(event) => setDraft({ ...draft, deadline: event.target.value })} />
                    </label>
                    <button type="button" className="rm-save" onClick={() => save(row.key, row)} disabled={!owner}>حفظ الهدف</button>
                </div> : null}
            </div>;
        })}
    </div>;
}

/* ---------- resources ---------- */

function Resources({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [track, setTrack] = React.useState('excel');
    const [title, setTitle] = React.useState('');
    const [url, setUrl] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');
    const mine = items.filter((item) => (item.detail || 'excel') === track);

    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم الحاجة الأول'); return; }
        const target = edits('resources');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name, detail: track, url: url.trim(), note: note.trim() });
        setTitle('');
        setUrl('');
        setNote('');
        setStatus('اتحفظ');
    };
    const remove = (id: string) => {
        const target = edits('resources');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <label className="rm-field">
            <span className="rm-label">المسار</span>
            <select className="rm-input" value={track} onChange={(event) => setTrack(event.target.value)}>
                {TRACKS.map((row) => <option key={row.key} value={row.key}>{row.name}</option>)}
            </select>
        </label>

        {mine.length === 0 ? <p className="rm-empty">مفيش حاجة محفوظة هنا لسه.</p> : <div className="rm-res">
            {mine.map((item) => <div key={item.id} className="rm-res-row">
                <div className="rm-row-body">
                    {item.url && /^https?:\/\//.test(item.url)
                        ? <a className="rm-res-title" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                        : <span className="rm-res-title">{item.title}</span>}
                    {item.note ? <span className="rm-meta">{item.note}</span> : null}
                </div>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div>}

        <div className="rm-form">
            <label className="rm-field">
                <span className="rm-label">الاسم</span>
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="كورس، ملف PDF، لينك" />
            </label>
            <label className="rm-field">
                <span className="rm-label">لينك (اختياري)</span>
                <input className="rm-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" inputMode="url" />
            </label>
            <label className="rm-field">
                <span className="rm-label">ملاحظة (اختياري)</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="ليه محفوظ" />
            </label>
            <div className="rm-actions">
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف للمكتبة</button>
                {status ? <span className="rm-status">{status}</span> : null}
            </div>
        </div>
    </div>;
}


/* ---------- points ---------- */

const POINTS = {
    mosque: 5,
    home: 3,
    sunnah: 1,
    witr: 1,
    wird: 5,
    lesson: 5,
    englishSentences: 3,
    englishVoice: 5,
    jsSession: 5,
    gym: 10,
    kahf: 5,
    azkar: 2,
    family: 3,
    exam: 10,
};

const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const SUNNAH_KEYS = ['s-fajr', 's-dhuhr-before', 's-dhuhr-after', 's-maghrib', 's-isha'];
const AZKAR_KEYS = ['azkar-am', 'azkar-pm'];

function prayerPoints(record?: LiveItem): number {
    if (!record) return 0;
    let total = 0;
    FARD_KEYS.forEach((key) => {
        const state = String(record[key] ?? '');
        if (state === 'mosque') total += POINTS.mosque;
        else if (state === 'home') total += POINTS.home;
    });
    SUNNAH_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.sunnah;
    });
    if (String(record.witr ?? '') === '1') total += POINTS.witr;
    AZKAR_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.azkar;
    });
    return total;
}

function usePoints(input: {
    lessons: { item: LiveItem }[];
    english: LiveItem[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    familylog: LiveItem[];
    examlog: LiveItem[];
    examPossible: boolean;
    scheduledLessons: number;
}) {
    const { lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons } = input;
    return React.useMemo(() => {
        const perDay = new Map<string, number>();
        const add = (key: string, amount: number) => {
            if (!key || amount <= 0) return;
            perDay.set(key, (perDay.get(key) || 0) + amount);
        };
        lessons.forEach(({ item }) => {
            if (item.done === true && isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.lesson);
        });
        const gymDays = new Set<string>();
        gym.forEach((item) => {
            if (isDay(item.badge)) gymDays.add((item.badge as string).slice(0, 10));
        });
        gymDays.forEach((key) => add(key, POINTS.gym));
        const voiceDays = new Set<string>();
        const sentences = new Map<string, { total: number; done: number }>();
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice') {
                voiceDays.add(key);
                return;
            }
            if (item.badge === 'mistake') return;
            const row = sentences.get(key) || { total: 0, done: 0 };
            row.total += 1;
            if (item.done === true) row.done += 1;
            sentences.set(key, row);
        });
        const sessionDays = new Map<string, Set<string>>();
        sessions.forEach((item) => {
            if (!isDay(item.badge) || minutesOf(item.detail) <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const titles = sessionDays.get(key) || new Set<string>();
            titles.add(item.title || '');
            sessionDays.set(key, titles);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('english')) voiceDays.add(key);
        });
        voiceDays.forEach((key) => add(key, POINTS.englishVoice));
        sentences.forEach((row, key) => {
            if (row.total >= 5 && row.done >= row.total) add(key, POINTS.englishSentences);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('javascript')) add(key, POINTS.jsSession);
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), prayerPoints(item));
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.wird);
        });
        kahflog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.kahf);
        });
        familylog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.family);
        });
        examlog.forEach((item) => {
            const score = firstNumber(item.detail);
            const total = firstNumber(item.note);
            if (isDay(item.badge) && total > 0 && score >= Math.ceil(total * 0.7)) {
                add((item.badge as string).slice(0, 10), POINTS.exam);
            }
        });
        const total = [...perDay.values()].reduce((sum, value) => sum + value, 0);
        const today = dayKey(new Date());
        const earned = perDay.get(today) || 0;
        const possible = POINTS.mosque * FARD_KEYS.length + POINTS.sunnah * SUNNAH_KEYS.length + POINTS.witr + POINTS.wird
            + scheduledLessons * POINTS.lesson + POINTS.englishSentences + POINTS.englishVoice + POINTS.jsSession
            + (isTrainingDay(gym, new Date()) ? POINTS.gym : 0)
            + (new Date().getDay() === 5 ? POINTS.kahf + POINTS.family : 0)
            + POINTS.azkar * AZKAR_KEYS.length
            + (examPossible ? POINTS.exam : 0);
        return { total, earned, possible, perDay };
    }, [lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons]);
}

function PointsStrip({ earned, possible }: { earned: number; possible: number }) {
    const counted = useCountUp(earned);
    const share = possible > 0 ? Math.min(100, Math.round((earned / possible) * 100)) : 0;
    return <div className="rm-points-strip">
        <div className="rm-points-strip-head">
            <span className="rm-points-strip-label">نقط النهاردة</span>
            <span className="rm-points-strip-value">{earned > possible ? `${counted} نقط · خطة اليوم ${possible}` : `${counted} من ${possible}`}</span>
        </div>
        <span className="rm-points-bar" role="img" aria-label={`${earned} من ${possible} نقط`}>
            <span className="rm-points-fill" style={{ width: `${share}%` }} />
        </span>
        <Figure name="stack" className="rm-fig-points" />
    </div>;
}

/* ---------- prayer times (Tanta, Egyptian General Authority of Survey) ---------- */

const PRAYER_LAT = 30.7865;
const PRAYER_LNG = 31.0004;
const PRAYER_TZ = 'Africa/Cairo';

const dsin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const dcos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const dtan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const darcsin = (x: number) => (Math.asin(x) * 180) / Math.PI;
const darccos = (x: number) => (Math.acos(x) * 180) / Math.PI;
const darctan2 = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (a: number) => ((a % 24) + 24) % 24;

function julianDay(year: number, month: number, day: number) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function prayerTimesFor(civil: { year: number; month: number; day: number }) {
    try {
        const baseJd = julianDay(civil.year, civil.month, civil.day) - PRAYER_LNG / (15 * 24);
        const sunAt = (dayFraction: number) => {
            const D = baseJd + dayFraction - 2451545.0;
            const g = fixAngle(357.529 + 0.98560028 * D);
            const q = fixAngle(280.459 + 0.98564736 * D);
            const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
            const e = 23.439 - 0.00000036 * D;
            const RA = fixHour(darctan2(dcos(e) * dsin(L), dcos(L)) / 15);
            const eqt = q / 15 - RA;
            const decl = darcsin(dsin(e) * dsin(L));
            return { decl, eqt };
        };
        const hourAngle = (angle: number, decl: number) => {
            const value = (-dsin(angle) - dsin(decl) * dsin(PRAYER_LAT)) / (dcos(decl) * dcos(PRAYER_LAT));
            if (!Number.isFinite(value) || value < -1 || value > 1) return null;
            return darccos(value) / 15;
        };
        const start = sunAt(0);
        let noonUT = 12 - PRAYER_LNG / 15 - start.eqt;
        const solve = (angle: number, direction: number) => {
            let estimate = noonUT + direction * (hourAngle(angle, start.decl) || 0);
            for (let pass = 0; pass < 2; pass += 1) {
                const sun = sunAt(estimate / 24);
                const noon = 12 - PRAYER_LNG / 15 - sun.eqt;
                const span = hourAngle(angle, sun.decl);
                if (span === null) return null;
                noonUT = noon;
                estimate = noon + direction * span;
            }
            return estimate;
        };
        const fajr = solve(19.5, -1);
        const rise = solve(0.833, -1);
        const asrAngle = -darctan2(1, 1 + dtan(Math.abs(PRAYER_LAT - start.decl)));
        const asr = solve(asrAngle, 1);
        const isha = solve(17.5, 1);
        const sunset = solve(0.833, 1);
        if (fajr === null || rise === null || asr === null || isha === null || sunset === null) return null;
        const base = Date.UTC(civil.year, civil.month - 1, civil.day);
        const at = (hours: number) => new Date(base + Math.round(hours * 3600000));
        return {
            fajr: at(fajr),
            sunrise: at(rise),
            dhuhr: at(noonUT + 1 / 60),
            asr: at(asr),
            /* The published Egyptian table adds one minute of ihtiyat to maghrib; match it. */
            maghrib: at(sunset + 1 / 60),
            isha: at(isha),
        };
    } catch (error) {
        return null;
    }
}

const PRAYER_CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: PRAYER_TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const CAIRO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: PRAYER_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

function cairoCivilToday() {
    const parts = CAIRO_DAY.format(new Date()).split('-');
    return { year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]) };
}

function usePrayerTimes() {
    const civil = cairoCivilToday();
    const key = `${civil.year}-${civil.month}-${civil.day}`;
    const [tick, setTick] = React.useState(0);
    React.useEffect(() => {
        const timer = window.setInterval(() => setTick((value) => value + 1), 60000);
        return () => window.clearInterval(timer);
    }, []);
    return React.useMemo(() => {
        void tick;
        const times = prayerTimesFor(civil);
        if (!times) return null;
        const label: Record<string, string> = {};
        Object.keys(times).forEach((name) => {
            label[name] = PRAYER_CLOCK.format((times as Record<string, Date>)[name]);
        });
        return { times, label };
    }, [key, tick]);
}

/* ---------- prayers block ---------- */

const PRAYER_SEGMENTS = [
    { key: '', label: 'لسه' },
    { key: 'home', label: 'البيت' },
    { key: 'mosque', label: 'الجامع' },
];

const PRAYER_ROWS: { key: string; name: string; sunnah: { key: string; label: string; prefix: string }[] }[] = [
    { key: 'fajr', name: 'الفجر', sunnah: [{ key: 's-fajr', label: 'ركعتان قبل', prefix: 'السنة: ' }] },
    { key: 'dhuhr', name: 'الظهر', sunnah: [{ key: 's-dhuhr-before', label: 'أربع قبل', prefix: 'السنة: ' }, { key: 's-dhuhr-after', label: 'ركعتان بعد', prefix: '' }] },
    { key: 'asr', name: 'العصر', sunnah: [] },
    { key: 'maghrib', name: 'المغرب', sunnah: [{ key: 's-maghrib', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
    { key: 'isha', name: 'العشاء', sunnah: [{ key: 's-isha', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
];

function PrayersCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const times = usePrayerTimes();
    const today = dayKey(new Date());
    const record = log.find((item) => (item.badge || '').slice(0, 10) === today);
    const read = (key: string) => (record ? String(record[key] ?? '') : '');
    const write = (key: string, value: string) => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [key]: value || null };
        if (record) target.update(record.id, props);
        else target.add(props);
    };
    const weekStart = weekStartOf(new Date());
    const nowDate = new Date();
    let todayMosque = 0;
    let weekMosque = 0;
    log.forEach((item) => {
        const day = dayOf(item.badge);
        if (!day) return;
        const count = FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
        if (dayKey(day) === today) todayMosque += count;
        if (day >= weekStart && day <= nowDate) weekMosque += count;
    });
    const now = Date.now();
    const nextKey = PRAYER_ROWS.map((row) => row.key).find((key) => {
        const at = times ? times.times[key] : null;
        return at instanceof Date && at.getTime() > now;
    });
    const done = PRAYER_ROWS.filter((row) => read(row.key)).length;
    return <div className="rm-card rm-prayers">
        <div className="rm-card-head">
            <span className="rm-card-title">مواقيت النهاردة</span>
            <span className="rm-card-meta">طنطا · {done} من 5</span>
        </div>
        <div className="rm-prayer-list">
            {PRAYER_ROWS.map((row) => {
                const state = read(row.key);
                const isNext = nextKey === row.key;
                const worth = state === 'home' ? POINTS.home : POINTS.mosque;
                return <div key={row.key} className={isNext ? 'rm-prayer is-next' : 'rm-prayer'}>
                    <div className="rm-prayer-main">
                        <div className="rm-prayer-name">
                            <span className="rm-title">{row.name}</span>
                            {isNext ? <span className="rm-next">الجاية</span> : null}
                        </div>
                        <span className="rm-prayer-time">{times ? times.label[row.key] : ''}</span>
                        <span className="rm-prayer-worth">{worth} نقط</span>
                        <div className="rm-seg" role="group" aria-label={row.name}>
                            {PRAYER_SEGMENTS.map((segment) => <button
                                key={segment.key || 'none'}
                                type="button"
                                className={state === segment.key ? `rm-seg-btn is-on is-${segment.key || 'none'}` : 'rm-seg-btn'}
                                aria-pressed={state === segment.key}
                                disabled={!owner}
                                onClick={() => write(row.key, state === segment.key ? '' : segment.key)}
                            >{segment.label}</button>)}
                        </div>
                    </div>
                    {row.sunnah.length ? <div className="rm-sunnah">
                        {row.sunnah.map((sunnah) => <button
                            key={sunnah.key}
                            type="button"
                            className={read(sunnah.key) === '1' ? 'rm-sun is-on' : 'rm-sun'}
                            aria-pressed={read(sunnah.key) === '1'}
                            disabled={!owner}
                            onClick={() => write(sunnah.key, read(sunnah.key) === '1' ? '' : '1')}
                        >{sunnah.prefix}{sunnah.label}<span className="rm-sun-worth">+{POINTS.sunnah}</span></button>)}
                    </div> : null}
                </div>;
            })}
            <div className="rm-prayer rm-witr">
                <div className="rm-prayer-main">
                    <div className="rm-prayer-name">
                        <span className="rm-title">الوتر</span>
                        <span className="rm-meta">بعد العشاء</span>
                    </div>
                    <span className="rm-prayer-time" />
                    <span className="rm-prayer-worth">{POINTS.witr} نقط</span>
                    <button
                        type="button"
                        className={read('witr') === '1' ? 'rm-sun is-on' : 'rm-sun'}
                        aria-pressed={read('witr') === '1'}
                        disabled={!owner}
                        onClick={() => write('witr', read('witr') === '1' ? '' : '1')}
                    >{read('witr') === '1' ? 'تم' : 'صلّيتها'}</button>
                </div>
            </div>
        </div>
        <div className="rm-prayer-foot">في الجامع: النهاردة {todayMosque} · الأسبوع {weekMosque}</div>
    </div>;
}

/* ---------- quran wird ---------- */

type QuranAyah = { s: number; a: number; t: string; b?: number };

/* The whole mushaf is 1.5 MB, and the page shows two pages a day. It is a
   separate chunk fetched once the page is idle, so it never delays the page. */
let QURAN_PAGES: QuranAyah[][] = [];
let QURAN_SURAHS: string[] = [];
let WIRD_PAGES = 604;
let KAHF_AYAHS: QuranAyah[] = [];
let quranLoading: Promise<unknown> | null = null;
const quranListeners = new Set<() => void>();

function loadQuran() {
    if (quranLoading) return quranLoading;
    quranLoading = import('./quran.json').then((mod) => {
        const data = ((mod as { default?: unknown }).default || mod) as { pages: QuranAyah[][]; surahs: string[] };
        QURAN_PAGES = data.pages || [];
        QURAN_SURAHS = data.surahs || [];
        WIRD_PAGES = QURAN_PAGES.length || 604;
        KAHF_AYAHS = QURAN_PAGES.flat().filter((ayah) => ayah.s === 18);
        quranListeners.forEach((notify) => notify());
    }).catch(() => {});
    return quranLoading;
}

function useQuranText() {
    const [, bump] = React.useState(0);
    React.useEffect(() => {
        const notify = () => bump((n) => n + 1);
        quranListeners.add(notify);
        /* A timer as well as an idle slot: a backgrounded tab never gets idle
           time, and the Quran text is needed the moment he opens that section. */
        const timer = window.setTimeout(() => { loadQuran(); }, 1200);
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(() => { loadQuran(); }, { timeout: 2500 }) : 0;
        return () => {
            quranListeners.delete(notify);
            window.clearTimeout(timer);
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel && handle) cancel(handle);
        };
    }, []);
}
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function arabicNumber(value: number) {
    return String(value).split('').map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit).join('');
}

function surahName(number: number) {
    return QURAN_SURAHS[number - 1] || '';
}

function WirdPageView({ page }: { page: number }) {
    const ayahs = QURAN_PAGES[page - 1] || [];
    const ranges: { s: number; from: number; to: number }[] = [];
    ayahs.forEach((ayah) => {
        const last = ranges[ranges.length - 1];
        if (last && last.s === ayah.s) last.to = ayah.a;
        else ranges.push({ s: ayah.s, from: ayah.a, to: ayah.a });
    });
    let previous = 0;
    return <div className="rm-wird-page">
        <div className="rm-wird-head">
            <span className="rm-wird-num">صفحة {page}</span>
            <span className="rm-card-meta">{ranges.map((range) => range.from === range.to
                ? `${surahName(range.s)} ${arabicNumber(range.from)}`
                : `${surahName(range.s)} ${arabicNumber(range.from)}–${arabicNumber(range.to)}`).join(' · ')}</span>
        </div>
        <div className="rm-wird-text">
            {ayahs.map((ayah, index) => {
                const start = ayah.s !== previous;
                previous = ayah.s;
                return <React.Fragment key={`${ayah.s}-${ayah.a}-${index}`}>
                    {start ? <span className="rm-wird-surah">{`سورة ${surahName(ayah.s)}`}</span> : null}
                    {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                    <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
                </React.Fragment>;
            })}
        </div>
    </div>;
}

function WirdCard({ wird, log, owner }: { wird: LiveItem[]; log: LiveItem[]; owner: boolean }) {
    const record = wird[0];
    const rawPage = Number(record ? record.page : NaN);
    const rawPer = Number(record ? record.per : NaN);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.min(WIRD_PAGES, Math.round(rawPage)) : 1;
    const per = Number.isFinite(rawPer) && rawPer >= 1 ? Math.min(10, Math.round(rawPer)) : 2;
    const today = dayKey(new Date());
    const doneToday = (record ? String(record.badge ?? '') : '').slice(0, 10) === today;
    const daysLeft = Math.max(0, Math.ceil((WIRD_PAGES - page + 1) / per));
    const [editing, setEditing] = React.useState(false);
    const [draftPage, setDraftPage] = React.useState(String(page));
    const [draftPer, setDraftPer] = React.useState(String(per));
    const save = (props: Record<string, unknown>) => {
        const target = edits('wird');
        if (!target) return;
        if (record) target.update(record.id, props);
        else target.add({ page, per, ...props });
    };
    const finish = () => {
        if (doneToday) return;
        const next = Math.min(WIRD_PAGES, page + per);
        save({ page: next, per, badge: today });
        const target = edits('wirdlog');
        if (!target) return;
        const existing = log.find((item) => (String(item.badge ?? '')).slice(0, 10) === today);
        if (existing) target.update(existing.id, { badge: today, page, per });
        else target.add({ badge: today, page, per });
    };
    const pages: number[] = [];
    for (let index = 0; index < per; index += 1) {
        const value = page + index;
        if (value <= WIRD_PAGES) pages.push(value);
    }
    return <div className="rm-card rm-wird">
        <div className="rm-card-head">
            <span className="rm-card-title">{`صفحة ${page} من ${WIRD_PAGES}`}</span>
            <span className="rm-card-meta">{`باقي ${daysLeft} يوم · ${POINTS.wird} نقط`}</span>
        </div>
        {pages.map((value, index) => <React.Fragment key={value}>
            {index > 0 ? <div className="rm-wird-break">{`نهاية صفحة ${value - 1}`}</div> : null}
            <WirdPageView page={value} />
        </React.Fragment>)}
        <div className="rm-actions">
            <button type="button" className={doneToday ? 'rm-save is-done' : 'rm-save'} onClick={finish} disabled={!owner || doneToday}>
                {doneToday ? 'خلصت الورد النهاردة' : 'خلصت الورد'}
            </button>
            <button type="button" className="rm-link" onClick={() => setEditing(!editing)} disabled={!owner}>
                {editing ? 'إلغاء' : 'تعديل الورد'}
            </button>
        </div>
        {editing ? <div className="rm-form">
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">صفحات في اليوم</span>
                    <input className="rm-input" inputMode="numeric" value={draftPer} onChange={(event) => setDraftPer(event.target.value)} />
                </label>
                <label className="rm-field">
                    <span className="rm-label">ابدأ من صفحة</span>
                    <input className="rm-input" inputMode="numeric" value={draftPage} onChange={(event) => setDraftPage(event.target.value)} />
                </label>
            </div>
            <div className="rm-actions">
                <button
                    type="button"
                    className="rm-save"
                    disabled={!owner}
                    onClick={() => {
                        const nextPer = Math.min(10, Math.max(1, Math.round(Number(draftPer) || 2)));
                        const nextPage = Math.min(WIRD_PAGES, Math.max(1, Math.round(Number(draftPage) || 1)));
                        save({ per: nextPer, page: nextPage });
                        setEditing(false);
                    }}
                >حفظ</button>
            </div>
        </div> : null}
    </div>;
}


/* ---------- one line journal ---------- */

function JournalCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const today = dayKey(new Date());
    const record = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [draft, setDraft] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
        setDraft(record ? String(record.title ?? '') : '');
    }, [record ? record.id : '', record ? String(record.title ?? '') : '']);
    const past = log
        .filter((item) => isDay(item.badge) && String(item.title ?? '').trim() !== '')
        .sort((a, b) => String(b.badge).localeCompare(String(a.badge)))
        .slice(0, 30);
    const save = () => {
        const text = draft.trim();
        if (!text) {
            setStatus('اكتب حاجة الأول');
            return;
        }
        const target = edits('journal');
        if (!target) {
            setStatus('الحفظ مش متاح هنا');
            return;
        }
        if (record) target.update(record.id, { title: text });
        else target.add({ badge: today, title: text });
        setStatus('اتحفظ');
    };
    return <div className="rm-card rm-journal">
        <div className="rm-card-head">
            <span className="rm-card-title">يوميات النهاردة</span>
            <span className="rm-card-meta">{record ? 'متحفظ · تعديله النهاردة بس' : 'اكتب اللي تحبه، كام سطر'}</span>
        </div>
        <textarea
            className="rm-input rm-journal-input"
            value={draft}
            rows={5}
            maxLength={1200}
            placeholder="إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك"
            onChange={(event) => { setDraft(event.target.value); setStatus(''); }}
            disabled={!owner}
        />
        <div className="rm-journal-row">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>احفظ</button>
            <span className="rm-card-meta">{`${draft.trim().length} حرف`}</span>
        </div>
        {status ? <span className="rm-status">{status}</span> : null}
        {past.length ? <div className="rm-journal-history">
            <button type="button" className="rm-link" onClick={() => setOpen(!open)} disabled={!owner}>
                {open ? 'اقفل السجل' : `آخر ${past.length} يوم`}
            </button>
            {open ? <div className="rm-journal-list">
                {past.map((item) => <div key={item.id} className="rm-journal-line">
                    <span className="rm-journal-date">{dayLabel(String(item.badge).slice(0, 10))}</span>
                    <span className="rm-journal-text">{String(item.title ?? '')}</span>
                </div>)}
            </div> : null}
        </div> : null}
    </div>;
}

/* ---------- weekly story image ---------- */

function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many;
}

function WeekStory({ lessons, gym, sessions, prayerlog, points, owner }: {
    lessons: { item: LiveItem }[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    points: Map<string, number>;
    owner: boolean;
}) {
    const [image, setImage] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const end = new Date();
    const start = shift(end, -6);
    const from = dayKey(start);
    const to = dayKey(end);
    const inside = (key: string) => key >= from && key <= to;
    const lessonsDone = lessons.filter(({ item }) => item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const activeDays = new Set<string>();
    lessons.forEach(({ item }) => { if (item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    gym.forEach((item) => { if (isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    sessions.forEach((item) => { if (isDay(item.badge) && minutesOf(item.detail) > 0 && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        if (FARD_KEYS.some((key) => String(item[key] ?? '') !== '')) activeDays.add(String(item.badge).slice(0, 10));
    });
    let mosque = 0;
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        mosque += FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
    });
    const gymSessions = gym.filter((item) => isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const minutes = sessions.reduce((sum, item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return sum;
        return sum + minutesOf(item.detail);
    }, 0);
    let earned = 0;
    points.forEach((value, key) => { if (inside(key)) earned += value; });
    const rows: { value: string; label: string }[] = [
        { value: String(lessonsDone), label: arabicCount(lessonsDone, 'درس إكسل', 'درسان إكسل', 'دروس إكسل', 'درس إكسل') },
        { value: String(activeDays.size), label: arabicCount(activeDays.size, 'يوم نشاط', 'يومان نشاط', 'أيام نشاط', 'يوم نشاط') },
        { value: String(mosque), label: arabicCount(mosque, 'صلاة في الجامع', 'صلاتان في الجامع', 'صلوات في الجامع', 'صلاة في الجامع') },
        { value: String(gymSessions), label: arabicCount(gymSessions, 'جلسة جيم', 'جلستان جيم', 'جلسات جيم', 'جلسة جيم') },
        { value: String(minutes), label: arabicCount(minutes, 'دقيقة مذاكرة', 'دقيقتان مذاكرة', 'دقائق مذاكرة', 'دقيقة مذاكرة') },
        { value: String(earned), label: arabicCount(earned, 'نقطة', 'نقطتان', 'نقاط', 'نقطة') },
    ];
    const range = `${dayLabel(from)} – ${dayLabel(to)}`;
    const draw = async () => {
        setBusy(true);
        setError('');
        try {
            const anyDoc = document as Document & { fonts?: { ready: Promise<unknown> } };
            if (anyDoc.fonts) await anyDoc.fonts.ready;
            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1920;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('no canvas');
            const ink = '#1B2124';
            const mint = '#35B98B';
            const mintDeep = '#12805F';
            const paper = '#F3F5F4';
            const slate = '#9FB0B3';
            ctx.fillStyle = ink;
            ctx.fillRect(0, 0, 1080, 1920);
            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.quadraticCurveTo(x + w, y, x + w, y + r);
                ctx.lineTo(x + w, y + h - r);
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                ctx.lineTo(x + r, y + h);
                ctx.quadraticCurveTo(x, y + h, x, y + h - r);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.closePath();
            };
            roundRect(96, 120, 140, 140, 36);
            ctx.fillStyle = mint;
            ctx.fill();
            ctx.fillStyle = ink;
            ctx.font = '600 62px "Plex Mono", "Plex Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('RM', 166, 216);
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            ctx.font = '500 46px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText(range, 984, 190);
            ctx.fillStyle = slate;
            ctx.font = '400 34px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText('آخر سبعة أيام', 984, 244);
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(96, 330);
            ctx.lineTo(984, 330);
            ctx.stroke();
            const columns = [984, 552];
            const rowTops = [470, 800, 1130];
            rows.forEach((row, index) => {
                const x = columns[index % 2];
                const y = rowTops[Math.floor(index / 2)];
                ctx.textAlign = 'right';
                ctx.fillStyle = index % 3 === 0 ? mint : mintDeep === mintDeep ? mint : mint;
                ctx.fillStyle = mint;
                ctx.font = '500 150px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText(row.value, x, y + 130);
                ctx.fillStyle = paper;
                ctx.font = '500 38px "Plex Figures", "Plex Arabic", sans-serif';
                ctx.fillText(row.label, x, y + 196);
            });
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.beginPath();
            ctx.moveTo(96, 1560);
            ctx.lineTo(984, 1560);
            ctx.stroke();
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            const signature = 'RABEA MAHMOUD';
            ctx.font = '500 52px "Plex Mono", "Plex Sans", monospace';
            if ('letterSpacing' in ctx) {
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '9px';
                ctx.fillText(signature, 990, 1686);
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
            } else {
                ctx.font = '500 38px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText('R A B E A   M A H M O U D', 984, 1686);
            }
            setImage(canvas.toDataURL('image/png'));
        } catch (err) {
            setError('مقدرتش أعمل الصورة على المتصفح ده');
        } finally {
            setBusy(false);
        }
    };
    return <div className="rm-card rm-story">
        <div className="rm-card-head">
            <span className="rm-card-title">صورة الأسبوع</span>
            <span className="rm-card-meta">{range}</span>
        </div>
        <p className="rm-story-note">الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.</p>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={draw} disabled={busy}>
                {busy ? 'بستعد...' : image ? 'اعملها تاني' : 'اعمل الصورة'}
            </button>
            {image ? <a className="rm-download" href={image} download={`rm-week-${to}.png`}>نزّل الصورة</a> : null}
        </div>
        {error ? <span className="rm-status">{error}</span> : null}
        {image ? <div className="rm-story-preview"><img src={image} alt="صورة الأسبوع" /></div> : null}
    </div>;
}


/* ---------- friday: surat al-kahf ---------- */


function KahfText() {
    let previous = 0;
    return <div className="rm-wird-text rm-kahf-text">
        {KAHF_AYAHS.map((ayah, index) => {
            const start = ayah.s !== previous;
            previous = ayah.s;
            return <React.Fragment key={`${ayah.a}-${index}`}>
                {start ? <span className="rm-wird-surah">{`سورة ${surahName(ayah.s)}`}</span> : null}
                {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
            </React.Fragment>;
        })}
    </div>;
}

function KahfCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const today = dayKey(new Date());
    const read = log.some((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [open, setOpen] = React.useState(false);
    const mark = () => {
        const target = edits('kahf');
        if (!target || read) return;
        target.add({ badge: today });
    };
    if (read) {
        return <div className="rm-card rm-kahf is-read">
            <div className="rm-card-head">
                <span className="rm-card-title">سورة الكهف</span>
                <span className="rm-card-meta">{`قرأتها · ${POINTS.kahf} نقط`}</span>
            </div>
        </div>;
    }
    return <div className="rm-card rm-kahf">
        <div className="rm-card-head">
            <span className="rm-card-title">سورة الكهف</span>
            <span className="rm-card-meta">{`${POINTS.kahf} نقط · الجمعة`}</span>
        </div>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={mark} disabled={!owner}>قرأتها</button>
            <button type="button" className="rm-link" onClick={() => setOpen(!open)}>
                {open ? 'اقفل السورة' : 'اقرأ السورة'}
            </button>
        </div>
        {open ? <KahfText /> : null}
    </div>;
}


/* ---------- azkar and the weekly family call ---------- */

function FamilyCard({ familylog, owner }: { familylog: LiveItem[]; owner: boolean }) {
    const today = dayKey(new Date());
    const weekStart = weekStartOf(new Date());
    const familyDone = familylog.some((item) => {
        const day = dayOf(item.badge);
        return !!day && day >= weekStart && day <= new Date();
    });
    const callFamily = () => {
        const target = edits('familylog');
        if (!target || familyDone) return;
        target.add({ badge: today, title: 'اتصل بأهلك' });
    };
    return <div className="rm-card rm-azkar">
        <div className="rm-list">
            {new Date().getDay() === 5 ? <div className={familyDone ? 'rm-row is-done' : 'rm-row'}>
                <button
                    type="button"
                    className={familyDone ? 'rm-chip is-done' : 'rm-chip'}
                    aria-pressed={familyDone}
                    disabled={!owner || familyDone}
                    onClick={callFamily}
                >{familyDone ? 'تم' : 'خلصت'}</button>
                <div className="rm-row-body">
                    <span className="rm-title">اتصل بأهلك</span>
                    <span className="rm-meta">{`مرة في الأسبوع · الجمعة · ${POINTS.family} نقط`}</span>
                </div>
            </div> : null}
        </div>
    </div>;
}

/* ---------- course queue ---------- */

const QUEUE_TRACKS = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

function QueueCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [track, setTrack] = React.useState('excel');
    const [draft, setDraft] = React.useState('');
    const list = React.useMemo(() => {
        return items
            .filter((item) => String(item.detail ?? '') === track)
            .map((item) => ({ item, order: Number(item.order) }))
            .sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0));
    }, [items, track]);
    const add = () => {
        const text = draft.trim();
        if (!text) return;
        const target = edits('queue');
        if (!target) return;
        const nextOrder = list.length ? Math.max(...list.map((entry) => (Number.isFinite(entry.order) ? entry.order : 0))) + 1 : 1;
        target.add({ title: text, detail: track, order: nextOrder });
        setDraft('');
    };
    const move = (index: number, direction: number) => {
        const target = edits('queue');
        if (!target) return;
        const other = list[index + direction];
        const current = list[index];
        if (!other || !current) return;
        const a = Number.isFinite(current.order) ? current.order : index + 1;
        const b = Number.isFinite(other.order) ? other.order : index + direction + 1;
        target.update(current.item.id, { order: b });
        target.update(other.item.id, { order: a });
    };
    const toggle = (entry: { item: LiveItem; order: number }) => {
        const target = edits('queue');
        if (!target) return;
        const done = entry.item.done === true;
        target.update(entry.item.id, { done: !done, badge: done ? null : dayKey(new Date()) });
    };
    const remove = (id: string) => {
        const target = edits('queue');
        if (target) target.remove(id);
    };
    return <div className="rm-card rm-queue">
        <div className="rm-track-chips">
            {QUEUE_TRACKS.map((row) => <button
                key={row.key}
                type="button"
                className={track === row.key ? 'rm-track-chip is-on' : 'rm-track-chip'}
                onClick={() => setTrack(row.key)}
            >{row.name}</button>)}
        </div>
        {list.length ? <div className="rm-list">
            {list.map((entry, index) => {
                const done = entry.item.done === true;
                return <div key={entry.item.id} className={done ? 'rm-row is-done rm-queue-row' : 'rm-row rm-queue-row'}>
                    <div className="rm-queue-actions">
                        <button type="button" className="rm-mini" onClick={() => move(index, -1)} disabled={!owner || index === 0} aria-label="فوق">↑</button>
                        <button type="button" className="rm-mini" onClick={() => move(index, 1)} disabled={!owner || index === list.length - 1} aria-label="تحت">↓</button>
                    </div>
                    <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} aria-pressed={done} disabled={!owner} onClick={() => toggle(entry)}>{done ? 'تم' : 'خلصت'}</button>
                    <div className="rm-row-body">
                        <span className="rm-title">{entry.item.title || ''}</span>
                    </div>
                    <button type="button" className="rm-mini rm-mini-del" onClick={() => remove(entry.item.id)} disabled={!owner} aria-label="امسح">×</button>
                </div>;
            })}
        </div> : <p className="rm-story-note">مفيش حاجة في الطابور هنا. ضيف اللي بعده.</p>}
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                placeholder="اللي بعده في المسار ده"
                onChange={(event) => setDraft(event.target.value)}
            />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
        </div>
    </div>;
}


/* ---------- weekly exam ---------- */

function WeeklyExam({ quiz, lessons, exam, owner }: { quiz: LiveItem[]; lessons: LiveItem[]; exam: LiveItem[]; owner: boolean }) {
    const weekKey = dayKey(weekStartOf(new Date()));
    const [picks, setPicks] = React.useState<Record<string, number>>({});
    const [submitted, setSubmitted] = React.useState(false);
    const weekAgo = shift(new Date(), -6);
    const recent = React.useMemo(() => {
        const ids = new Set(lessons
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        return quiz.filter((item) => ids.has(String(item.detail || '')));
    }, [quiz, lessons, weekAgo.getTime()]);
    const lessonCount = React.useMemo(() => new Set(recent.map((item) => String(item.detail))).size, [recent]);
    const questions = React.useMemo(() => {
        const score = (item: LiveItem) => {
            const text = `${item.id}${weekKey}`;
            let hash = 0;
            for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 1000003;
            return hash;
        };
        return [...recent].sort((a, b) => score(a) - score(b)).slice(0, 10);
    }, [recent, weekKey]);
    const record = exam.find((item) => String(item.title || '') === weekKey);
    const score = record ? firstNumber(record.detail) : 0;
    const total = record ? firstNumber(record.note) : 0;

    const submit = () => {
        const target = edits('exam');
        if (!target) return;
        const right = questions.filter((question) => picks[question.id] === question.answer).length;
        const props = { title: weekKey, detail: String(right), note: String(questions.length), badge: dayKey(new Date()) };
        if (record) target.update(record.id, props);
        else target.add(props);
        setSubmitted(true);
    };

    if (lessonCount < 4) {
        return <div className="rm-card">
            <p className="rm-story-note">{`الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${lessonCount}، والأسئلة لسه بتتكتب لبقية الدروس.`}</p>
        </div>;
    }
    return <div className="rm-card rm-exam">
        <div className="rm-card-head">
            <span className="rm-card-title">{record ? `نتيجتك: ${score} من ${total}` : `امتحان الأسبوع · ${questions.length} سؤال`}</span>
            <span className="rm-card-meta">{`${POINTS.exam} نقطة لو عديت`}</span>
        </div>
        {record && !submitted ? <p className="rm-story-note">{score >= Math.ceil(total * 0.7) ? 'عدّيت الأسبوع ده.' : 'لسه محتاج ٧ صح من ١٠. جرّب تاني.'}</p> : null}
        {!record || submitted ? <div className="rm-exam-body">
            {questions.map((question, index) => {
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{`${index + 1}. ${question.title || ''}`}</span>
                    <div className="rm-opts">
                        {opts.map((opt, optIndex) => {
                            const chosen = picks[question.id] === optIndex;
                            return <button
                                key={optIndex}
                                type="button"
                                className={chosen ? 'rm-opt is-right' : 'rm-opt'}
                                disabled={!owner}
                                onClick={() => setPicks({ ...picks, [question.id]: optIndex })}
                            >{opt}</button>;
                        })}
                    </div>
                </div>;
            })}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={submit} disabled={!owner || Object.keys(picks).length < questions.length}>سلّم الامتحان</button>
                <span className="rm-card-meta">{`${Object.keys(picks).length} من ${questions.length}`}</span>
            </div>
        </div> : null}
    </div>;
}

/* ---------- pages ---------- */

function SubHead({ title, meta }: { title: string; meta?: string }) {
    return <div className="rm-subhead">
        <span className="rm-subhead-title">{title}</span>
        {meta ? <span className="rm-subhead-meta">{meta}</span> : null}
    </div>;
}

const SECTIONS = [
    { to: '/religion', label: 'أذكاري' },
    { to: '/study', label: 'Study' },
    { to: '/english', label: 'English' },
    { to: '/gym', label: 'Gym' }
];

/* The hero at the top of النهاردة: a glossy black robot with a chrome helmet,
   hovering above a mint light. It is drawn here in SVG rather than pulled from
   a 3D scene: the Spline scene from the reference is 1.3 MB plus a 2.4 MB
   runtime that needs its whole wasm build served beside it, which would cost a
   phone more than the whole rest of this page. The rig leans toward the
   pointer, floats while it rests, and drops in once when the page opens. */
function HeroRobot({ full = false }: { full?: boolean } = {}) {
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const [is3d, setIs3d] = React.useState(false);

    /* The real scene: the Spline runtime and the scene file are served from this
       same site, so nothing is imported from another origin. It loads after the
       page is idle, so nothing waits on it. There is no drawn stand-in any more:
       the panel holds the greeting and the scene fades in over it. */
    React.useEffect(() => {
        if (typeof window === 'undefined') return;
        let alive = true;
        const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || './';
        const start = () => {
            const runtimeUrl = new URL(base + 'spline/runtime.standalone.webgl.js', window.location.href).href;
            const sceneUrl = new URL(base + 'spline/scene.splinecode', window.location.href).href;
            import(/* @vite-ignore */ runtimeUrl)
                .then(async (mod: { Application: new (canvas: HTMLCanvasElement) => { load: (url: string) => Promise<unknown> } }) => {
                    const canvas = canvasRef.current;
                    if (!alive || !canvas) return;
                    const app = new mod.Application(canvas);
                    await app.load(sceneUrl);
                    if (!alive) return;
                    window.dispatchEvent(new Event('resize'));
                    setIs3d(true);
                })
                .catch(() => {
                    /* anything unexpected leaves the drawn robot in place */
                });
        };
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(start, { timeout: 2500 }) : window.setTimeout(start, 900);
        return () => {
            alive = false;
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel) cancel(handle);
            else window.clearTimeout(handle);
        };
    }, []);


    return <section className={(is3d ? "rm-hero is-3d" : "rm-hero") + (full ? " rm-hero-full" : "")} aria-label="أهلاً">
        <p className="rm-hero-hi" dir="ltr">Hi Rabe3</p>
        <div className="rm-hero-stage">
            <div className="rm-hero-3d" aria-hidden="true">
                <canvas className="rm-hero-canvas" ref={canvasRef} />
            </div>
        </div>
    </section>;
}

/* One sticky bar for the whole site: the chips he needs on the left, the way
   home on the other side. The chips scroll sideways inside it, so a narrow
   phone never squeezes them or pushes the home control out of reach. */
function StickyBar({ children, label }: { children: React.ReactNode; label: string }) {
    return <div className="rm-sticky-bar">
        <nav className="rm-sticky-chips" aria-label={label}>{children}</nav>
        <NavLink to="/" end className="rm-home-chip">الرئيسية</NavLink>
    </div>;
}

/* The landing page: the greeting and the robot, then one card per section, so
   everything he keeps is one tap from the root. */
const HOME_CARDS = [
    { to: '/today', label: 'النهاردة', note: 'نقط اليوم، يومياتك، وسلسلتك' },
    { to: '/tracks', label: 'مساراتي', note: 'إكسل وإنجليزي وجيم، وهدف الشهر' },
    { to: '/study', label: 'Study', note: 'Marketing و University و Data Analysis و Programming' },
    { to: '/points', label: 'نقطي', note: 'إجمالي النقط، وأيام ورا بعض' },
    { to: '/religion', label: 'أذكاري', note: 'الفروض والسنن، الأذكار، وورد القرآن' },
    { to: '/english', label: 'English', note: '5 جمل + فويس نوت كل يوم' },
    { to: '/gym', label: 'Gym', note: 'تمرين النهاردة وسجل التمارين' }
];

function HomePage() {
    return <>
        <SectionNav sticky />
        <Header title="الرئيسية" fact="7 أقسام" intro="كل حاجة في مكان واحد. دوس على القسم اللي عايزه." />
        <div className="rm-home-grid">
            {HOME_CARDS.map((card) => <NavLink key={card.to} to={card.to} className="rm-home-card">
                <span className="rm-home-card-title">{card.label}</span>
                <span className="rm-home-card-note">{card.note}</span>
            </NavLink>)}
        </div>
    </>;
}

function SectionNav({ sticky = false }: { sticky?: boolean } = {}) {
    if (sticky) {
        return <StickyBar label="أقسام الموقع">
            <NavLink to="/time">Study Time</NavLink>
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to}>{section.label}</NavLink>)}
        </StickyBar>;
    }
    return <div className="rm-navs">
        <nav className="rm-jump rm-jump-top" aria-label="Study Time">
            <NavLink to="/time">Study Time</NavLink>
        </nav>
        <nav className="rm-jump" aria-label="أقسام النهاردة">
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to}>{section.label}</NavLink>)}
        </nav>
    </div>;
}

function TodayPage({ today, streak, owner, total, gym, sessions, cells, prayerlog, journal, allLessons, points, perDay, excel, english, studytime, queue, planLessons }: {
    today: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
    total: number;
    gym: LiveItem[];
    sessions: LiveItem[];
    cells: { key: string; level: number; future: boolean }[];
    prayerlog: LiveItem[];
    journal: LiveItem[];
    allLessons: { item: LiveItem }[];
    points: { earned: number; possible: number; total: number };
    perDay: Map<string, number>;
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    planLessons: { item: LiveItem }[];
}) {
    const earned = today.filter((item) => item.done === true).reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const possible = today.reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const countedEarned = useCountUp(earned);
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="النهاردة" fact={TODAY_LABEL.format(new Date())} intro="نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته." />
            <LoopMark className="rm-fig-spot" />
        </div>
        <PointsStrip earned={points.earned} possible={points.possible} />
        <AssistantCard excel={excel} english={english} gym={gym} studytime={studytime} queue={queue} streak={streak} points={points} planLessons={planLessons} />
        <JournalCard log={journal} owner={owner} />
        <StreakCard {...streak} />
        <Heatmap cells={cells} />
        <WeekStory lessons={allLessons} gym={gym} sessions={sessions} prayerlog={prayerlog} points={perDay} owner={owner} />
        {today.length ? <Group label={`${countedEarned} من ${possible} نقطة`} heading="مهام اليوم">
            <div className="rm-list rm-anim">
                {today.map((item) => <DoneRow key={item.id} collection="today" item={item} owner={owner} />)}
            </div>
        </Group> : null}
        <Caption>الإجمالي: {total} نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.</Caption>
    </>;
}

/* ---------- morning and evening adhkar ---------- */

type Dhikr = { id: string; text: string; count: number };
const ADHKAR = ADHKAR_DATA as { morning: Dhikr[]; evening: Dhikr[] };

function AdhkarCard({ items, log, owner, slot, slotKey, title, window }: { items: LiveItem[]; log: LiveItem[]; owner: boolean; slot: 'morning' | 'evening'; slotKey: string; title: string; window: string }) {
    const [shown, setShown] = React.useState(false);
    const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
    const [optimistic, setOptimistic] = React.useState<Record<string, number>>({});
    const ids = React.useRef<Record<string, string>>({});
    const pending = React.useRef<Record<string, number>>({});
    const timers = React.useRef<Record<string, number>>({});
    const today = dayKey(new Date());

    const stored = React.useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((item) => {
            if ((item.badge || '').slice(0, 10) !== today) return;
            const key = item.title || '';
            map[key] = firstNumber(item.detail);
            ids.current[key] = item.id;
        });
        return map;
    }, [items, today]);

    const countOf = (key: string) => (optimistic[key] !== undefined ? optimistic[key] : (stored[key] || 0));

    const write = (key: string, value: number) => {
        const target = edits('adhkar');
        if (!target) return;
        const id = ids.current[key];
        if (id) target.update(id, { detail: String(value), badge: today });
        else {
            const created = target.add({ title: key, badge: today, detail: String(value) });
            if (created) ids.current[key] = created;
        }
    };

    const flush = (key: string) => {
        const value = pending.current[key];
        if (value === undefined) return;
        delete pending.current[key];
        write(key, value);
    };

    React.useEffect(() => () => {
        Object.keys(pending.current).forEach((key) => {
            const value = pending.current[key];
            if (value === undefined) return;
            write(key, value);
        });
    }, []);

    const list = ADHKAR[slot];
    const doneCount = list.filter((dhikr) => countOf(`${slot}:${dhikr.id}`) >= dhikr.count).length;

    const logRecord = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const azkarDone = logRecord ? String(logRecord[slotKey] ?? '') === '1' : false;
    const toggleAzkar = () => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [slotKey]: azkarDone ? null : '1' };
        if (logRecord) target.update(logRecord.id, props);
        else target.add(props);
    };
    const doneFooter = <div className="rm-dh-done">
        <button
            type="button"
            className={azkarDone ? 'rm-chip is-done' : 'rm-chip'}
            aria-pressed={azkarDone}
            disabled={!owner}
            onClick={toggleAzkar}
        >{azkarDone ? 'تم' : 'خلصت'}</button>
        <span className="rm-dh-points">{`${POINTS.azkar} نقط`}</span>
    </div>;

    const tap = (dhikr: Dhikr) => {
        if (!owner) return;
        const key = `${slot}:${dhikr.id}`;
        const next = Math.min(dhikr.count, countOf(key) + 1);
        setOptimistic((prev) => ({ ...prev, [key]: next }));
        pending.current[key] = next;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        timers.current[key] = window.setTimeout(() => flush(key), 700);
    };

    const reset = (dhikr: Dhikr) => {
        const key = `${slot}:${dhikr.id}`;
        setOptimistic((prev) => ({ ...prev, [key]: 0 }));
        pending.current[key] = 0;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        flush(key);
    };

    if (!shown) {
        return <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{title}</span>
                <span className="rm-card-meta">{`${doneCount} من ${list.length}`}</span>
            </div>
            <p className="rm-dh-window">{window}</p>
            <div className="rm-add-row">
                <button type="button" className="rm-add" onClick={() => setShown(true)}>افتح الأذكار</button>
            </div>
            {doneFooter}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{`${doneCount} من ${list.length}`}</span>
        </div>
        <p className="rm-dh-window">{window}</p>
        <div className="rm-dhikr-list">
            {list.map((dhikr) => {
                const key = `${slot}:${dhikr.id}`;
                const count = countOf(key);
                const done = count >= dhikr.count;
                const long = dhikr.text.length > 230;
                const isOpen = expanded[key] === true;
                return <div className={done ? 'rm-dhikr is-done' : 'rm-dhikr'} key={key}>
                    <p className={long && !isOpen ? 'rm-dhikr-text is-clamped' : 'rm-dhikr-text'}>{dhikr.text}</p>
                    {long ? <button type="button" className="rm-dhikr-more" onClick={() => setExpanded((prev) => ({ ...prev, [key]: !isOpen }))}>
                        {isOpen ? 'اقفل' : 'اقرأ الباقي'}
                    </button> : null}
                    <div className="rm-dhikr-foot">
                        <button type="button" className={done ? 'rm-dhikr-btn is-done' : 'rm-dhikr-btn'} onClick={() => tap(dhikr)} disabled={!owner}>
                            {done ? 'تم' : dhikr.count > 1 ? `${count} من ${dhikr.count}` : 'قلتها'}
                        </button>
                        {count > 0 && owner ? <button type="button" className="rm-del" onClick={() => reset(dhikr)} aria-label="ابدأ من الأول">↺</button> : null}
                    </div>
                </div>;
            })}
        </div>
        <div className="rm-add-row">
            <button type="button" className="rm-add" onClick={() => setShown(false)}>اقفل الأذكار</button>
        </div>
        {doneFooter}
    </div>;
}

function ReligionPage({ owner, prayerlog, familylog, wird, wirdlog, kahflog, adhkar }: {
    owner: boolean;
    prayerlog: LiveItem[];
    familylog: LiveItem[];
    wird: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    adhkar: LiveItem[];
}) {
    const per = Math.min(10, Math.max(1, Math.round(Number(wird[0] ? wird[0].per : NaN) || 2)));
    const friday = new Date().getDay() === 5;
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="أذكاري" fact="5 فروض + السنن · الأذكار · الورد" intro="الفروض والسنن، الأذكار، وورد القرآن." />
            <SectionMark name="moon-stars" color="#2F8C77" className="rm-fig-spot" />
        </div>
        <SubHead title="الصلوات" meta="5 فروض + السنن" />
        <PrayersCard log={prayerlog} owner={owner} />
        <SubHead title="الأذكار" meta={`${POINTS.azkar} نقط لكل واحد`} />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="morning" slotKey="azkar-am" title="أذكار الصباح" window="من بعد الفجر لحد طلوع الشمس" />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="evening" slotKey="azkar-pm" title="أذكار المساء" window="من بعد العصر لحد غروب الشمس" />
        {friday ? <FamilyCard familylog={familylog} owner={owner} /> : null}
        <SubHead title="ورد القرآن" meta={`${per} صفحة في اليوم`} />
        <WirdCard wird={wird} log={wirdlog} owner={owner} />
        {friday ? <>
            <SubHead title="سورة الكهف" meta="الجمعة" />
            <KahfCard log={kahflog} owner={owner} />
        </> : null}
    </>;
}

const STUDY_VIEWS = [
    { to: '/study', label: 'Marketing', end: true },
    { to: '/study/university', label: 'University', end: false },
    { to: '/study/data-analysis', label: 'Data Analysis', end: false },
    { to: '/study/programming', label: 'Programming', end: false }
];

/* مساراتي is gone and its five places moved to /study/data-analysis. Anyone
   still holding the old link lands there instead of on a blank page. */
function RedirectTo({ to }: { to: string }) {
    React.useEffect(() => {
        window.location.hash = to;
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [to]);
    return null;
}

function StudyNav({ sticky = false }: { sticky?: boolean } = {}) {
    if (sticky) {
        return <StickyBar label="أقسام Study">
            {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end}>{view.label}</NavLink>)}
        </StickyBar>;
    }
    return <nav className="rm-jump rm-jump-sub rm-jump-four" aria-label="أقسام Study">
        {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end}>{view.label}</NavLink>)}
    </nav>;
}

function UniversityCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [title, setTitle] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم المادة الأول'); return; }
        const target = edits('university');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name });
        setTitle('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits('university');
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">لسه مفيش حاجة هنا</span>
            <p className="rm-empty">ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.</p>
            <div className="rm-add-row">
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="اسم المادة أو المحاضرة" />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
            </div>
            {status ? <span className="rm-status">{status}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">مواد الجامعة</span>
            <span className="rm-card-meta">{`${done} من ${items.length}`}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection="university" item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="ضيف مادة أو محاضرة" />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
        </div>
        {status ? <span className="rm-status">{status}</span> : null}
    </div>;
}

function UniversityPage({ owner, items }: { owner: boolean; items: LiveItem[] }) {
    const done = items.filter((item) => item.done === true).length;
    return <>
        <SectionNav />
        <StudyNav sticky />
        <div className="rm-spot-wrap">
            <Header title="University" fact={items.length ? `${done} من ${items.length}` : 'لسه فاضي'} intro="موادك ومحاضراتك وتسكات الجامعة." />
            <SectionMark name="graduation-cap" color="#7A62C4" className="rm-fig-spot rm-fig-low" />
        </div>
        <UniversityCard items={items} owner={owner} />
    </>;
}

function SubjectCard({ collection, items, owner, title, placeholder, emptyTitle, emptyText }: {
    collection: string;
    items: LiveItem[];
    owner: boolean;
    title: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
}) {
    const [name, setName] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const value = name.trim();
        if (!value) { setStatus('اكتب الاسم الأول'); return; }
        const target = edits(collection);
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: value });
        setName('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits(collection);
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">{emptyTitle}</span>
            <p className="rm-empty">{emptyText}</p>
            <div className="rm-add-row">
                <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
            </div>
            {status ? <span className="rm-status">{status}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{`${done} من ${items.length}`}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection={collection} item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
        </div>
        {status ? <span className="rm-status">{status}</span> : null}
    </div>;
}

function SubjectPage({ owner, items, collection, title, intro, placeholder, emptyTitle, emptyText, mark, markColor }: {
    owner: boolean;
    items: LiveItem[];
    collection: string;
    title: string;
    intro: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
    mark: SectionIconName;
    markColor: string;
}) {
    const done = items.filter((item) => item.done === true).length;
    return <>
        <SectionNav />
        <StudyNav sticky />
        <div className="rm-spot-wrap">
            <Header title={title} fact={items.length ? `${done} من ${items.length}` : 'لسه فاضي'} intro={intro} />
            <SectionMark name={mark} color={markColor} className="rm-fig-spot rm-fig-low" />
        </div>
        <SubjectCard collection={collection} items={items} owner={owner} title={title} placeholder={placeholder} emptyTitle={emptyTitle} emptyText={emptyText} />
    </>;
}

function EnglishPage({ owner, english, plan }: {
    owner: boolean;
    english: LiveItem[];
    plan: LiveItem[];
}) {
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const englishToday = english.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = englishToday.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    return <>
        <SectionNav sticky />
        <Header title="English" fact={sentences.length ? `${doneSentences} من ${sentences.length} جمل` : '5 جمل + فويس نوت'} intro="خمس جمل كل يوم، والفويس نوت بتاعك." />
        <SubHead title="الجمل والصوت" meta="5 جمل + فويس نوت كل يوم" />
        <div className="rm-list">
            <PlanRow
                kind="english"
                label="5 جمل إنجليزي"
                meta={sentences.length ? `${doneSentences} من ${sentences.length} جملة مسجلة` : 'لسه مفيش جمل مسجلة النهاردة'}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
        </div>
        <EnglishDay day={day} items={englishToday} owner={owner} />
    </>;
}

/* His five-day workout, exactly as the plan he sent: the same day names, the
   same exercise order, and the same numbers. Nothing here is filled in by the
   page; a weight that was never logged stays "مفيش سجل". */
type WorkoutExercise = { name: string; warmup: string; work: string; rest: string; last: string };
type WorkoutDay = { id: string; title: string; note: string; exercises: WorkoutExercise[] };

const WORKOUT_DAYS: WorkoutDay[] = [
    {
        id: 'day-1', title: 'اليوم الأول: ظهر وبايسبس', note: 'Day 1 / Back & Biceps',
        exercises: [
            { name: 'Cable y raises', warmup: '2', work: '3 × 8-12', rest: '2-3', last: '2 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Kelso shrugs', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'T bar machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'SA cable lat row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '5 بلاطات' },
            { name: 'Vertical shrugs', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Cable reverse curl', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-2', title: 'اليوم التاني: صدر ودراعات', note: 'Day 2 / Chest & Arms',
        exercises: [
            { name: 'Low incline DB press', warmup: '2', work: '2 × 5-10', rest: '2-3', last: '20 كجم' },
            { name: 'High incline smith press', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Flat chest press machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '20 كجم' },
            { name: 'Biceps bayesian curl', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '4 بلاطات' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'DB incline curl', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope overhead extension', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Decline fly machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 بلاطات' }
        ]
    },
    {
        id: 'day-3', title: 'اليوم التالت: رجل', note: 'Day 3 / Legs',
        exercises: [
            { name: 'Kelso shrugs', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'Cable lat pullover', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'Seated leg curl', warmup: '1', work: '3 × 6-10', rest: '2-3', last: '7 بلاطات' },
            { name: 'Leg press machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '60 كجم' },
            { name: 'Adductors machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 10-12', rest: '1.5-2', last: '30 كجم' },
            { name: 'Lateral raises machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-4', title: 'اليوم الرابع: علوي', note: 'Day 4 / Upper',
        exercises: [
            { name: 'T bar machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'Chest fly machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '11 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '2', work: '1 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Smith high incline press', warmup: '1', work: '1 × 6-10', rest: '2-3', last: '25 كجم' },
            { name: 'Close grip seated row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Lateral raises machine', warmup: '1', work: '3 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'DB preacher curl', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '8 بلاطات' }
        ]
    },
    {
        id: 'day-5', title: 'اليوم الخامس: رجل كامل', note: 'Day 5 / Full Legs',
        exercises: [
            { name: 'Seated leg curl', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '7 بلاطات' },
            { name: 'Hack squat machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Leg extension machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Adductors machine', warmup: '1', work: '2 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith hip thrust', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'DB wrist flexion', warmup: '1', work: '2 × 10-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 8-12', rest: '1.5-2', last: '30 كجم' }
        ]
    }
];

const WORKOUT_TOTAL = WORKOUT_DAYS.reduce((sum, day) => sum + day.exercises.length, 0);

/* One day of the plan: the day's name, then its exercises in order, each with
   the warm-up sets kept apart from the working sets. */
function WorkoutDayCard({ day }: { day: WorkoutDay }) {
    const [open, toggle] = usePlaceOpen(`gym-${day.id}`, day.id === 'day-1');
    return <div className="rm-day">
        <button type="button" className="rm-day-head" aria-expanded={open} aria-controls={`gym-${day.id}`} onClick={toggle}>
            <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="rm-day-titles">
                <span className="rm-day-title">{day.title}</span>
                <span className="rm-day-note" lang="en" dir="ltr">{day.note}</span>
            </span>
            <span className="rm-collapse-count">{day.exercises.length}</span>
        </button>
        <div className="rm-day-body" id={`gym-${day.id}`} hidden={!open}>
            {day.exercises.map((exercise, index) => <div key={exercise.name} className="rm-ex">
                <span className="rm-ex-name"><bdi>{index + 1}. {exercise.name}</bdi></span>
                <span className="rm-ex-tags">
                    <span className="rm-ex-tag">تسخين <bdi dir="ltr">{exercise.warmup}</bdi></span>
                    <span className="rm-ex-tag">شغل <bdi dir="ltr">{exercise.work}</bdi></span>
                    <span className="rm-ex-tag">راحة <bdi dir="ltr">{exercise.rest}</bdi> د</span>
                    <span className="rm-ex-tag rm-ex-tag-last">آخر وزن {exercise.last}</span>
                </span>
            </div>)}
        </div>
    </div>;
}

function GymPage({ owner, gym, plan }: {
    owner: boolean;
    gym: LiveItem[];
    plan: LiveItem[];
}) {
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="Gym" fact={gymToday ? 'يوم تمرين' : 'يوم راحة'} intro={gymToday ? 'تمرين النهاردة وسجل التمارين.' : undefined} />
            <SectionMark name="barbell" color="#D2703F" className="rm-fig-spot" />
        </div>
        {gymToday ? <>
            <SubHead title="تمرين النهاردة" meta="سجّل التمارين بالأرقام" />
            <div className="rm-list">
                <PlanRow
                    kind="gym"
                    label="الجيم النهاردة"
                    meta="عدّ التمرين لما تخلصه"
                    points={POINTS.gym}
                    existing={todayPlan.find((item) => item.badge === 'gym')}
                    owner={owner}
                />
            </div>
            <GymLog items={gym} owner={owner} />
        </> : <p className="rm-story-note">النهاردة يوم راحة، مفيش تمرين في الخطة.</p>}

        <SubHead title="جدول التمرين" meta={`${WORKOUT_DAYS.length} أيام · ${WORKOUT_TOTAL} تمرين`} />
        <Group label="الجدول كامل · 5 أيام" heading="جدول التمرين الكامل">
            <Caption>الأوزان دي آخر أوزان مسجّلة لمحمد، استخدمها كنقطة بداية وعدّلها على نفسك. بلاطة يعني بلاطة الاستاك في الجهاز. مفيش سجل يعني التمرين ده لسه ما اتسجلش فيه وزن.</Caption>
            <Caption>سيب في التانك تكرار واحد أو صفر (<bdi dir="ltr">RIR 0-1</bdi>)، والإيقاع ثانية لثانية.</Caption>
            <div className="rm-list rm-anim">
                {WORKOUT_DAYS.map((day) => <WorkoutDayCard key={day.id} day={day} />)}
            </div>
        </Group>
    </>;
}

const TRACK_PLACES = [
    { id: 'place-excel', label: 'Excel' },
    { id: 'place-pbi', label: 'Power BI' },
    { id: 'place-tableau', label: 'Tableau' },
    { id: 'place-sql', label: 'SQL' },
    { id: 'place-python', label: 'Python' },
];

/* One row of chips that jumps to each place inside داتا أناليسيس. Buttons, not
   hash links, because the page routes on the hash. */
function PlaceJumps({ sticky = false }: { sticky?: boolean } = {}) {
    const jump = (id: string) => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const chips = TRACK_PLACES.map((place) => <button key={place.id} type="button" onClick={() => jump(place.id)}>{place.label}</button>);
    if (sticky) return <StickyBar label="أماكن المسار">{chips}</StickyBar>;
    return <div className="rm-place-jumps" role="navigation" aria-label="أماكن المسار">{chips}</div>;
}

/* The five places of the data analysis track: Excel with its lessons, then
   Power BI, Tableau, SQL and Python. مساراتي was removed, so this page is the
   one place they live. */
/* Each place remembers whether its lessons are open, so the page comes back the
   way he left it. Kept in this browser, next to the lesson marks. */
function usePlaceOpen(key: string, fallback = true) {
    const storageKey = `rabea-place-${key}`;
    const [open, setOpen] = React.useState<boolean>(() => {
        try {
            const saved = window.localStorage.getItem(storageKey);
            return saved === null ? fallback : saved === '1';
        } catch (error) {
            return fallback;
        }
    });
    const toggle = React.useCallback(() => {
        setOpen((current) => {
            const next = !current;
            try {
                window.localStorage.setItem(storageKey, next ? '1' : '0');
            } catch (error) {
                /* the list still opens and closes without saving */
            }
            return next;
        });
    }, [storageKey]);
    return [open, toggle] as const;
}

function DataAnalysisPage({ excel, quiz, answers, owner }: {
    excel: ReturnType<typeof useExcel>;
    quiz: LiveItem[];
    answers: LiveItem[];
    owner: boolean;
}) {
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const [excelOpen, toggleExcel] = usePlaceOpen('excel');
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);

    return <>
        <SectionNav />
        <StudyNav />
        <div className="rm-spot-wrap">
            <Header title="Data Analysis" fact="5 أماكن" intro="خمس أماكن، وكل مكان له كورساته لوحده." />
            <SectionMark name="chart-line" color="#4B7BB5" className="rm-fig-spot" />
        </div>

        <PlaceJumps sticky />
        <Group label="المسار كله · 5 أماكن">
            <Paragraph>
                المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده: <bdi>Excel</bdi> ثم <bdi>Power BI</bdi> ثم <bdi>Tableau</bdi> (اختياري) ثم <bdi>SQL</bdi> ثم <bdi>Python</bdi>.
            </Paragraph>
            <Caption>Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.</Caption>
        </Group>

        <div id="place-excel" className="rm-anchor" />
        <Group label="1 · فيه كورس كامل" heading="Excel">
            <Paragraph>
                الحلقات والمدة من صفحة الكورس على <bdi>Tera Courses</bdi>، والترتيب زي بلاي ليست يوتيوب. <TextLink href="https://www.youtube.com/playlist?list=PLXlHqMRg9lAYiiutr-Ou0J1uU20T-5a4-">افتح البلاي ليست</TextLink>
            </Paragraph>
            <Caption>4 دروس في اليوم تخلص الكورس في 17 يوم. دوس "خلصت" على الدرس اللي خلصته.</Caption>
            <Caption>{`PDF الدروس: ${lessonsWithPdf} من ${excel.total} متسجلين، والباقي لسه ناقص.`}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={excelOpen}
                aria-controls="place-excel-lessons"
                onClick={toggleExcel}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{excel.total}</span>
            </button>
        </Group>
        <div id="place-excel-lessons" className="rm-place-lessons" hidden={!excelOpen}>
        {CHAPTERS.map((chapter, index) => {
            const items = excel.groups[index];
            const total = items.length || chapter.count;
            const pdfCount = items.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
            return <Group key={chapter.id} label={`${countDone(items)} من ${total} · ${chapter.minutes} دقيقة · PDF ${pdfCount} من ${total}`} heading={chapter.name}>
                <div className="rm-list rm-anim">
                    {items.map((item) => <DoneRow key={item.id} collection={chapter.id} item={item} owner={owner} pdfSlot>
                        <Quiz lessonId={item.id} questions={quizByLesson.get(item.id) || []} answers={answers} owner={owner} />
                    </DoneRow>)}
                </div>
            </Group>;
        })}
        </div>

        <div id="place-pbi" className="rm-anchor" />
        <Group label="2 · لسه ما بدأتش" heading="Power BI">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات Power BI</span>
                <p className="rm-empty">الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.</p>
            </div>
        </Group>

        <div id="place-tableau" className="rm-anchor" />
        <Group label="3 · اختياري" heading="Tableau">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات Tableau · اختياري</span>
                <p className="rm-empty">مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.</p>
            </div>
        </Group>

        <div id="place-sql" className="rm-anchor" />
        <Group label="4 · لسه ما بدأتش" heading="SQL">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات SQL</span>
                <p className="rm-empty">الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.</p>
            </div>
        </Group>

        <div id="place-python" className="rm-anchor" />
        <Group label="5 · لسه ما بدأتش" heading="Python">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات Python</span>
                <p className="rm-empty">الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.</p>
            </div>
        </Group>
    </>;
}

function TracksPage({ excel, english, gym, review, points, plan, sessions, quiz, answers, targets, resources, queue, exam, streak, owner }: {
    excel: ReturnType<typeof useExcel>;
    english: LiveItem[];
    gym: LiveItem[];
    review: LiveItem[];
    points: LiveItem[];
    plan: LiveItem[];
    sessions: LiveItem[];
    quiz: LiveItem[];
    answers: LiveItem[];
    targets: LiveItem[];
    resources: LiveItem[];
    queue: LiveItem[];
    project: LiveItem[];
    exam: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
}) {
    const englishDays = [...new Set(english.map((item) => (item.detail || '').slice(0, 10)).filter(isDay))].sort().reverse();
    const todayKey = dayKey(new Date());
    const days = englishDays.includes(todayKey) ? englishDays.slice(0, 3) : [todayKey, ...englishDays.slice(0, 2)];
    const weekStart = weekStartOf(new Date());
    const weekKey = dayKey(weekStart);
    const inWeek = (value?: string) => {
        const day = dayOf(value);
        return !!day && day >= weekStart && day <= new Date();
    };
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const lessonsThisWeek = excel.items.filter((item) => item.done === true && inWeek(item.badge)).length;
    const gymThisWeek = gym.filter((item) => inWeek(item.badge)).length;
    const activeThisWeek = [...useActiveDays(excel.items, gym, english, plan)].filter((key) => inWeek(key)).length;
    const pointsTotal = firstNumber(points.find((item) => item.id === 'p-total')?.detail);
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);
    const sessionStats = useSessionStats(sessions);
    const minutes = (track: string) => ({
        minutesToday: sessionStats.todayByTrack.get(track) || 0,
        minutesWeek: sessionStats.weekByTrack.get(track) || 0,
    });
    const targetValues: Record<string, number> = { excel: excel.done, english: englishDays.length, gym: gym.length };

    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="مساراتي" fact="3 مسارات" intro="فين واصل في كل مسار، وإيه اللي بعده." />
            <SectionMark name="path" color="#3F7CC4" className="rm-fig-spot" />
        </div>
        <Group label="من فوق لتحت">
            <div className="rm-tracks">
                <Track
                    main
                    name="Excel"
                    value={`${excel.done} من ${excel.total}`}
                    share={excel.done / excel.total}
                    note={excel.nextTitle ? `الجاي: الحلقة ${excel.nextNumber} — ${excel.nextTitle}` : `الجاي: الحلقة ${excel.nextNumber}`}
                    extra={<TrackTimer track="excel" sessions={sessions} owner={owner} {...minutes('excel')} />}
                />
                <Track
                    name="إنجليزي"
                    value={englishDays.length ? `${englishDays.length} يوم` : 'عادة يومية'}
                    note={englishDays.length ? `آخر يوم: ${dayLabel(englishDays[0])}` : 'الجاي: 5 جمل النهاردة'}
                    extra={<TrackTimer track="english" sessions={sessions} owner={owner} {...minutes('english')} />}
                />
                <Track
                    name="جيم"
                    value={gym.length ? `${gym.length} جلسة` : 'جلسة واحدة'}
                    note={gym.length ? `آخر جلسة: ${dayLabel(gym[0].badge)}` : 'الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى'}
                    extra={<TrackTimer track="gym" sessions={sessions} owner={owner} {...minutes('gym')} />}
                />
            </div>
        </Group>

        <Group label="هدف لكل مسار" heading="هدف الشهر">
            <Targets items={targets} values={targetValues} owner={owner} />
        </Group>

        <Group label="5 جمل + فويس نوت كل يوم" heading="English">
            {days.map((day) => <EnglishDay key={day} day={day} items={english.filter((item) => (item.detail || '').slice(0, 10) === day)} owner={owner} />)}
        </Group>

        <Group label="سجل التمرين" heading="Gym">
            <GymLog items={gym} owner={owner} />
        </Group>

        <Group label="اللي بعده إيه، بالترتيب" heading="طابور الكورسات">
            <QueueCard items={queue} owner={owner} />
        </Group>

        <Group label="من دروس آخر أسبوع" heading="امتحان أسبوعي">
            <WeeklyExam quiz={quiz} lessons={excel.ordered} exam={exam} owner={owner} />
        </Group>

        <Group label="لينكات وملفات كل مسار" heading="المكتبة">
            <Resources items={resources} owner={owner} />
        </Group>

        <Group label={`من ${dayLabel(weekKey)}`} heading="مراجعة الأسبوع">
            <WeeklyReview
                items={review}
                owner={owner}
                numbers={[
                    { label: 'دروس خلصت', value: String(lessonsThisWeek) },
                    { label: 'جلسات جيم', value: String(gymThisWeek) },
                    { label: 'أيام نشطة', value: String(activeThisWeek) },
                    { label: 'إجمالي النقط', value: String(pointsTotal) },
                ]}
            />
        </Group>
    </>;
}

/* Elzero's JavaScript course as a place of its own: the same header, the same
   Lessons strip and the same per-lesson mark as the Excel place, one row per
   video in playlist order. Nothing assumes which lesson he is on. */
function JavaScriptPlace({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [jsOpen, toggleJs] = usePlaceOpen('javascript');
    const minutes = items.reduce((sum, item) => {
        const raw = String(item.detail || '').split('·').pop() || '';
        const parts = raw.trim().split(':').map((part) => Number(part));
        if (parts.some((part) => Number.isNaN(part))) return sum;
        return sum + (parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0]);
    }, 0);
    const hours = Math.round(minutes / 60);
    return <>
        <div id="place-javascript" className="rm-anchor" />
        <Group label="Elzero Web School · Learn JavaScript in Arabic 2021" heading="JavaScript">
            <Paragraph>
                الكورس كامل بالترتيب، من الحلقة 1 لـ {items.length}. <TextLink href="https://www.youtube.com/playlist?list=PLDoPjvoNmBAx3kiplQR_oeDqLDBUDYwVv">افتح البلاي ليست</TextLink>
            </Paragraph>
            <Caption>{`${items.length} حلقة · ${hours} ساعة تقريبًا. كل حلقة لها لينك، وعلامة "خلصت" بتتحفظ في المتصفح.`}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={jsOpen}
                aria-controls="place-javascript-lessons"
                onClick={toggleJs}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{items.length}</span>
            </button>
        </Group>
        <div id="place-javascript-lessons" className="rm-place-lessons" hidden={!jsOpen}>
            <Group label={`من الحلقة 1 لـ ${items.length}`} heading="Elzero">
                <div className="rm-list rm-anim">
                    {items.map((item) => <DoneRow key={item.id} collection="js-elzero" item={item} owner={owner} pdfSlot>
                        <a className="rm-pdf" href={String(item.video || '')} target="_blank" rel="noreferrer">الفيديو</a>
                    </DoneRow>)}
                </div>
            </Group>
        </div>
    </>;
}

function ProgrammingPage({ owner, items, jsItems }: { owner: boolean; items: LiveItem[]; jsItems: LiveItem[] }) {
    const done = items.filter((item) => item.done === true).length;
    return <>
        <SectionNav />
        <StudyNav sticky />
        <div className="rm-spot-wrap">
            <Header title="Programming" fact={items.length ? `${done} من ${items.length}` : 'لسه فاضي'} intro="البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل." />
            <SectionMark name="code" color="#3E7A8C" className="rm-fig-spot rm-fig-low" />
        </div>
        <JavaScriptPlace items={jsItems} owner={owner} />
        <SubjectCard collection="programming" items={items} owner={owner} title="كورسات وتمارين" placeholder="ضيف كورس أو تمرين" emptyTitle="لسه مفيش حاجة هنا" emptyText="ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه." />
    </>;
}

/* Points per day over the last two weeks, drawn from the same per-day map the
   total is summed from: nothing here is counted twice. */
function PointsChart({ perDay }: { perDay: Map<string, number> }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 13; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            out.push({ key, label: String(date.getDate()), value: perDay.get(key) || 0 });
        }
        return out;
    }, [perDay]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day, index) => (index % 2 === 0 ? day.label : '')),
                    datasets: [{ name: 'نقط', values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => `${value} نقطة` }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const sum = days.reduce((carry, day) => carry + day.value, 0);
    return <Group label={`${sum} نقطة في 14 يوم`} heading="آخر أسبوعين">
        {sum > 0
            ? <div className="rm-chart" ref={host} />
            : <Paragraph>لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.</Paragraph>}
        {sum > 0 ? <Caption>كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.</Caption> : null}
    </Group>;
}

function PointsPage({ points, today, streak, earned, possible, total, perDay }: { points: LiveItem[]; today: LiveItem[]; streak: { current: number; longest: number }; earned: number; possible: number; total: number; perDay: Map<string, number> }) {
    const ledgerStreak = firstNumber(points.find((item) => item.id === 'p-streak')?.detail);
    const countedTotal = useCountUp(total);
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="نقطي" intro="إجمالي النقط، وأيام ورا بعض." />
            <SectionMark name="star" color="#C9922E" className="rm-fig-spot" />
        </div>
        <div className="rm-points">
            <div className="rm-points-item">
                <span className="rm-points-number">{countedTotal}</span>
                <span className="rm-points-label">إجمالي النقط</span>
            </div>
            <div className="rm-points-item">
                <span className="rm-points-number">{Math.max(streak.current, ledgerStreak)}</span>
                <span className="rm-points-label">أيام ورا بعض</span>
            </div>
        </div>
        <Group label="النهاردة">
            <Paragraph>
                نقط النهاردة: {earned} من {possible}.
            </Paragraph>
            <Caption>النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.</Caption>
        </Group>
        <PointsChart perDay={perDay} />
    </>;
}


function Dashboard() {
    useQuranText();
    const context = api.useFileContext ? api.useFileContext() : { ready: true, isOwnerUser: false };
    const owner = context.isOwnerUser === true;
    const here = useLocation();
    const path = (here && here.pathname ? here.pathname : '/') || '/';
    const atHome = path === '/';

    const excel = useExcel();
    const today = useItems('today');
    const english = useItems('english');
    const gym = useItems('gym');
    const review = useItems('review');
    const points = useItems('points');
    const plan = useItems('plan');
    const sessions = useItems('sessions');
    const quiz = useItems('quiz');
    const answers = useItems('answers');
    const targets = useItems('targets');
    const resources = useItems('resources');
    const prayerlog = useItems('prayerlog');
    const journal = useItems('journal');
    const kahflog = useItems('kahf');
    const familylog = useItems('familylog');
    const queue = useItems('queue');
    const exam = useItems('exam');
    const wird = useItems('wird');
    const wirdlog = useItems('wirdlog');
    const university = useItems('university');
    const marketing = useItems('marketing');
    const dataAnalysis = useItems('dataanalysis');
    const programming = useItems('programming');
    const jsElzero = useItems('js-elzero');
    const studytime = useItems('studytime');
    const adhkar = useItems('adhkar');

    const activeDays = React.useMemo(() => useActiveDays(excel.items, gym, english, plan, prayerlog), [excel.items, gym, english, plan, prayerlog]);
    const streak = React.useMemo(() => streakOf(activeDays), [activeDays]);
    const scores = useActivityScores(excel.items, gym, english, plan, sessions, prayerlog, wirdlog);
    const cells = useYearCells(scores);

    const planLessons = React.useMemo(() => {
        const collectionOf = new Map<string, string>();
        CHAPTERS.forEach((chapter, index) => {
            (excel.groups[index] || []).forEach((item) => collectionOf.set(item.id, chapter.id));
        });
        return excel.ordered
            .filter((item) => item.done !== true)
            .slice(0, 4)
            .map((item) => ({ item, collection: collectionOf.get(item.id) || CHAPTERS[0].id }));
    }, [excel.ordered, excel.groups]);

    const allLessons = React.useMemo(() => excel.ordered.map((item) => ({ item })), [excel.ordered]);
    const examPossible = React.useMemo(() => {
        const weekAgo = shift(new Date(), -6);
        const done = new Set(excel.ordered
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        if (done.size < 4) return false;
        const weekKey = dayKey(weekStartOf(new Date()));
        const passed = exam.some((item) => String(item.title || '') === weekKey
            && firstNumber(item.note) > 0
            && firstNumber(item.detail) >= Math.ceil(firstNumber(item.note) * 0.7));
        return !passed;
    }, [excel.ordered, exam]);
    const ledger = usePoints({ lessons: allLessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog: exam, examPossible, scheduledLessons: planLessons.length });
    const total = ledger.total;

    /* Rows that a tap adds, removes or reorders: auto-animate (MIT) eases them
       into place instead of snapping. Only lists marked rm-anim, and nothing
       moves at all when the phone asks for reduced motion. */
    React.useEffect(() => {
        if (calmMotion()) return;
        const attached = new WeakSet<Element>();
        const attach = () => {
            document.querySelectorAll('.rm-anim').forEach((element) => {
                if (attached.has(element)) return;
                attached.add(element);
                try {
import { Callout, Caption, Closing, FileCard, Group, Header, List, NavLink, Paragraph, Route, Routes, TextLink, useLocation } from '@instinct/files';
import { stack as hairlineStack, slow as hairlineSlow, rebuild as hairlineRebuild, sieve as hairlineSieve, rail as hairlineRail, branches as hairlineBranches } from './vendor/hairline.js';
import { autoAnimate } from './vendor/autoanimate.js';
import { Chart } from './vendor/frappe-charts.js';
import PULSE from './pulse.json';
import { SECTION_ICONS } from './icons';
import type { SectionIconName } from './icons';
import * as kit from '@instinct/files';
import ADHKAR_DATA from './adhkar.json';

/* The vendored drawing and animation libraries load as plain files next to this
   one; their licences sit beside them in src/vendor. */
const VivusCtor: any = typeof window !== 'undefined' ? (window as any).Vivus : null;
const lottiePlayer: any = typeof window !== 'undefined' ? (window as any).lottie : null;

type LiveItem = {
    id: string;
    title?: string;
    detail?: string;
    note?: string;
    done?: boolean;
    badge?: string;
    url?: string;
    start?: string;
    end?: string;
    pdf?: string;
    opts?: string[];
    answer?: number;
};

type Edits = {
    add: (props: Record<string, unknown>, after?: string) => string;
    update: (id: string, props: Record<string, unknown>) => void;
    remove: (id: string) => void;
};

type KitApi = {
    useLiveItems?: (collection: string) => LiveItem[];
    useFileContext?: () => { ready: boolean; isOwnerUser: boolean };
    liveListEdits?: (collection: string) => Edits;
};

const api = kit as unknown as KitApi;

function useItems(collection: string): LiveItem[] {
    const items = api.useLiveItems ? api.useLiveItems(collection) : null;
    return Array.isArray(items) ? items : [];
}

function edits(collection: string): Edits | null {
    return api.liveListEdits ? api.liveListEdits(collection) : null;
}

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

function dayKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function stamp(date: Date): string {
    return `${dayKey(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isDay(value?: string): boolean {
    return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10));
}

function dayOf(value?: string): Date | null {
    if (!isDay(value)) return null;
    const [y, m, d] = (value as string).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shift(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

const DAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const TIME_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const TODAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

function dayLabel(key: string): string {
    const day = dayOf(key);
    return day ? DAY_LABEL.format(day) : '';
}

function stampLabel(value?: string): string {
    const day = dayOf(value);
    if (!day) return '';
    const time = (value as string).slice(11, 16);
    if (!/^\d{2}:\d{2}$/.test(time)) return DAY_LABEL.format(day);
    const [h, m] = time.split(':').map(Number);
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    return `${DAY_LABEL.format(day)}، ${TIME_LABEL.format(at)}`;
}

function firstNumber(text?: string): number {
    if (!text) return 0;
    const latin = text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    const match = latin.match(/\d+/);
    return match ? Number(match[0]) : 0;
}

/* ---------- course map ---------- */

type Chapter = { id: string; name: string; count: number; minutes: number };

const CHAPTERS: Chapter[] = [
    { id: 'ex-basics', name: 'الأساسيات', count: 3, minutes: 33 },
    { id: 'ex-lookup', name: 'المعادلات الشرطية والبحث', count: 7, minutes: 70 },
    { id: 'ex-data', name: 'التنقية وترتيب البيانات', count: 7, minutes: 62 },
    { id: 'ex-pivot', name: 'الجداول الديناميكية', count: 4, minutes: 63 },
    { id: 'ex-charts', name: 'الرسوم والتنسيق', count: 10, minutes: 81 },
    { id: 'ex-dates', name: 'التواريخ والنصوص', count: 5, minutes: 44 },
    { id: 'ex-formulas', name: 'معادلات متقدمة والتحليل', count: 11, minutes: 117 },
    { id: 'ex-reports', name: 'التقارير والمشاريع', count: 4, minutes: 82 },
    { id: 'ex-tools', name: 'أدوات الجداول', count: 5, minutes: 43 },
    { id: 'ex-hacks', name: 'حيل واختصارات', count: 10, minutes: 95 },
    { id: 'ex-macros', name: 'الماكرو', count: 1, minutes: 10 },
];

const EXCEL_LESSONS = 67;
const LESSON_IDS = Array.from({ length: EXCEL_LESSONS }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);

function countDone(items: LiveItem[]): number {
    return items.filter((item) => item.done === true).length;
}

function firstOpen(items: LiveItem[]): LiveItem | undefined {
    return items.find((item) => item.done !== true);
}

function useExcel() {
    const groups = CHAPTERS.map((chapter) => useItems(chapter.id));
    const items = groups.flat();
    const ordered = React.useMemo(
        () => [...items].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))),
        [items],
    );
    const byId = new Map(items.map((item) => [item.id, item]));
    const nextId = LESSON_IDS.find((id) => byId.get(id)?.done !== true) ?? LESSON_IDS[0];
    const next = byId.get(nextId);
    return {
        groups,
        items,
        ordered,
        done: countDone(items),
        total: items.length || EXCEL_LESSONS,
        nextNumber: Number(nextId.slice(1)),
        nextTitle: next?.title ?? '',
    };
}

/* ---------- streak ---------- */

function useActiveDays(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[] = [], prayerlog: LiveItem[] = []): Set<string> {
    const days = new Set<string>();
    prayerlog.forEach((item) => {
        if (!isDay(item.badge)) return;
        const key = (item.badge as string).slice(0, 10);
        const prayed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some((name) => String(item[name] ?? '') !== '');
        if (prayed) days.add(key);
    });
    plan.forEach((item) => {
        if (item.done === true && isDay(item.detail)) days.add((item.detail as string).slice(0, 10));
    });
    lessons.forEach((item) => {
        if (item.done === true && isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    gym.forEach((item) => {
        if (isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    english.forEach((item) => {
        if (!isDay(item.detail)) return;
        const key = (item.detail as string).slice(0, 10);
        if (item.badge === 'voice' || item.badge === 'mistake') days.add(key);
        else if (item.done === true) days.add(key);
    });
    return days;
}

function streakOf(days: Set<string>) {
    const sorted = [...days].sort();
    let longest = 0;
    let run = 0;
    let previous: string | null = null;
    sorted.forEach((key) => {
        const day = dayOf(key);
        if (!day) return;
        run = previous && dayKey(shift(dayOf(previous) as Date, 1)) === key ? run + 1 : 1;
        longest = Math.max(longest, run);
        previous = key;
    });
    const today = new Date();
    const todayKey = dayKey(today);
    let cursor = days.has(todayKey) ? todayKey : dayKey(shift(today, -1));
    let current = 0;
    while (days.has(cursor)) {
        current += 1;
        const day = dayOf(cursor) as Date;
        cursor = dayKey(shift(day, -1));
    }
    return { current, longest, activeToday: days.has(todayKey) };
}

function weekStartOf(date: Date): Date {
    const back = (date.getDay() + 1) % 7;
    return shift(date, -back);
}

/* ---------- activity map, sessions, plan ---------- */

const TRACKS: { key: string; name: string }[] = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

const MAX_SESSION_MINUTES = 180;

function minutesOf(value?: string): number {
    return firstNumber(value);
}

function useActivityScores(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[], sessions: LiveItem[], prayerlog: LiveItem[] = [], wirdlog: LiveItem[] = []) {
    return React.useMemo(() => {
        const scores = new Map<string, number>();
        const bump = (key: string, amount: number) => scores.set(key, (scores.get(key) || 0) + amount);
        lessons.forEach((item) => {
            if (item.done === true && isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        gym.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 2);
        });
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice' || item.badge === 'mistake') bump(key, 1);
            else if (item.done === true) bump(key, 1);
        });
        plan.forEach((item) => {
            if (item.done === true && isDay(item.detail)) bump((item.detail as string).slice(0, 10), 1);
        });
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (isDay(item.badge) && minutes > 0) bump((item.badge as string).slice(0, 10), Math.max(1, Math.round(minutes / 30)));
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge) && prayerPoints(item) > 0) bump((item.badge as string).slice(0, 10), 1);
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        return scores;
    }, [lessons, gym, english, plan, sessions, prayerlog, wirdlog]);
}

function levelOf(score: number): number {
    if (score <= 0) return 0;
    if (score <= 2) return 1;
    if (score <= 4) return 2;
    if (score <= 7) return 3;
    return 4;
}

function useYearCells(scores: Map<string, number>) {
    return React.useMemo(() => {
        const now = new Date();
        const today = dayKey(now);
        const cells: { key: string; level: number; future: boolean }[] = [];
        let day = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        while (day <= end) {
            const key = dayKey(day);
            cells.push({ key, level: levelOf(scores.get(key) || 0), future: key > today });
            day = shift(day, 1);
        }
        return cells;
    }, [scores]);
}

function useSessionStats(sessions: LiveItem[]) {
    return React.useMemo(() => {
        const today = dayKey(new Date());
        const start = weekStartOf(new Date());
        const now = new Date();
        const todayByTrack = new Map<string, number>();
        const weekByTrack = new Map<string, number>();
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (!isDay(item.badge) || minutes <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const track = item.title || '';
            if (key === today) todayByTrack.set(track, (todayByTrack.get(track) || 0) + minutes);
            const date = dayOf(key);
            if (date && date >= start && date <= now) weekByTrack.set(track, (weekByTrack.get(track) || 0) + minutes);
        });
        return { todayByTrack, weekByTrack };
    }, [sessions]);
}

function runningSession(sessions: LiveItem[], track: string) {
    return sessions.find((item) => item.title === track && !!item.start && minutesOf(item.detail) === 0);
}

function elapsedMinutes(startIso?: string): number {
    if (!startIso) return 0;
    const started = new Date(startIso).getTime();
    if (!Number.isFinite(started)) return 0;
    return Math.max(0, Math.floor((Date.now() - started) / 60000));
}

/* He trains weekly; with no history yet, his day one was a Friday and the plan was to repeat it. */
function isTrainingDay(gym: LiveItem[], date: Date): boolean {
    const counts = new Map<number, number>();
    gym.forEach((item) => {
        const day = dayOf(item.badge);
        if (day) counts.set(day.getDay(), (counts.get(day.getDay()) || 0) + 1);
    });
    if (counts.size === 0) return date.getDay() === 5;
    let best = -1;
    let bestCount = 0;
    counts.forEach((count, weekday) => {
        if (count > bestCount) { best = weekday; bestCount = count; }
    });
    return date.getDay() === best;
}

/* ---------- motion ---------- */

const calmMotion = () => typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The number the page shows while a total changes: it counts to the real value
   and stops there, so what is on screen is always the recorded number. */
function useCountUp(target: number, ms = 400): number {
    const [shown, setShown] = React.useState(target);
    const shownRef = React.useRef(target);
    React.useEffect(() => {
        const put = (value: number) => {
            shownRef.current = value;
            setShown(value);
        };
        const from = shownRef.current;
        if (calmMotion() || from === target || ms <= 0) {
            put(target);
            return;
        }
        let frame = 0;
        const began = Date.now();
        const step = () => {
            const part = Math.min(1, (Date.now() - began) / ms);
            if (part >= 1) {
                put(target);
                return;
            }
            const eased = 1 - Math.pow(1 - part, 3);
            put(Math.round(from + (target - from) * eased));
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, ms]);
    return shown;
}

/* Each character carries its own key, so only the digits that change are redrawn
   and only they play the little roll. */
function Ticker({ text }: { text: string }) {
    return <>{[...text].map((letter, index) => <span className="rm-digit" key={`${index}-${letter}`}>{letter}</span>)}</>;
}

/* Isometric line figures from hairline (MIT), vendored into the page: they draw
   themselves into this element and loop while nobody is pointing at them. */
type FigureName = 'stack' | 'slow' | 'rebuild' | 'sieve' | 'rail' | 'branches';
const FIGURES: Record<FigureName, (el: HTMLElement, options?: { play?: boolean; intensity?: number; theme?: 'auto' | 'light' | 'dark' }) => { destroy: () => void }> = {
    stack: hairlineStack,
    slow: hairlineSlow,
    rebuild: hairlineRebuild,
    sieve: hairlineSieve,
    rail: hairlineRail,
    branches: hairlineBranches
};

function Figure({ name, className }: { name: FigureName; className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        const drawn = FIGURES[name](element, { play: true, intensity: 0.5, theme: 'light' });
        /* Vivus (MIT) traces the figure's own lines once, so it arrives drawn
           instead of appearing. The dashes it leaves are cleared the moment it
           lands, or the figure's own morphing would look cut off. */
        let tracer: { destroy?: () => void } | null = null;
        const svg = element.querySelector('svg');
        if (svg && VivusCtor && !calmMotion()) {
            try {
                tracer = new VivusCtor(svg, {
                    type: 'delayed',
                    duration: 90,
                    start: 'autoplay',
                    animTimingFunction: VivusCtor.EASE_OUT,
                    pathTimingFunction: VivusCtor.EASE_OUT
                }, () => {
                    svg.querySelectorAll('path, ellipse, circle, line, polygon').forEach((shape) => {
                        const node = shape as SVGElement;
                        node.style.strokeDasharray = '';
                        node.style.strokeDashoffset = '';
                        node.style.fillOpacity = '';
                    });
                });
            } catch (error) {
                tracer = null;
            }
        }
        return () => {
            try { tracer?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            drawn.destroy();
        };
    }, [name]);
    return <div className={className ? `rm-figure ${className}` : 'rm-figure'} ref={host} aria-hidden="true" />;
}

/* The one figure that is not a hairline drawing: a calm loop built as a Lottie
   asset in the same ink, played by the MIT lottie-web light runtime. */
function LoopMark({ className }: { className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element || !lottiePlayer) return;
        let animation: any = null;
        try {
            animation = lottiePlayer.loadAnimation({
                container: element,
                renderer: 'svg',
                loop: true,
                autoplay: !calmMotion(),
                animationData: PULSE
            });
            if (calmMotion()) {
                animation.addEventListener('DOMLoaded', () => animation.goToAndStop(0, true));
            }
        } catch (error) {
            animation = null;
        }
        return () => {
            try { animation?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, []);
    return <div className={className ? `rm-figure rm-loop ${className}` : 'rm-figure rm-loop'} ref={host} aria-hidden="true" />;
}

/* Section marks: Phosphor duotone icons (MIT), one accent colour each, so a
   page's header shows the thing the page is about. Decorative only. */
function SectionMark({ name, color, className }: { name: SectionIconName; color: string; className?: string }) {
    const icon = SECTION_ICONS[name];
    if (!icon) return null;
    return <span className={className ? `rm-figure rm-sect ${className}` : 'rm-figure rm-sect'} style={{ color }} aria-hidden="true">
        <svg viewBox={icon.viewBox} fill="currentColor" focusable="false" dangerouslySetInnerHTML={{ __html: icon.body }} />
    </span>;
}

/* One wrapper per page: it mounts fresh on every move, which is what lets the
   page slide in and the cards follow it one after another. */
function Page({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={className ? `rm-page ${className}` : 'rm-page'}>{children}</div>;
}

/* ---------- shared bits ---------- */

function TrackBar({ value }: { value: number }) {
    const width = Math.max(0, Math.min(100, Math.round(value * 100)));
    return <div className="rm-bar" aria-hidden="true"><span style={{ width: `${width}%` }} /></div>;
}

function Track({ name, value, note, share, main, extra }: { name: string; value: string; note: string; share?: number; main?: boolean; extra?: React.ReactNode }) {
    return <div className={main ? 'rm-track is-main' : 'rm-track'}>
        <div className="rm-track-head">
            <span className="rm-track-name">{name}</span>
            <span className="rm-track-value">{value}</span>
        </div>
        {typeof share === 'number' ? <TrackBar value={share} /> : null}
        <p className="rm-track-note">{note}</p>
        {extra}
    </div>;
}

/* One tappable control per row: records the moment, or takes it back. */
function PdfSlot({ item }: { item: LiveItem }) {
    const href = item.pdf || item.url || '';
    const has = /^https?:\/\//.test(href);
    if (has) {
        return <a className="rm-pdfslot is-set" href={href} target="_blank" rel="noreferrer" dir="rtl"><bdi>PDF</bdi><span>الدرس</span></a>;
    }
    return <span className="rm-pdfslot is-empty" dir="rtl"><bdi>PDF</bdi><span>الدرس</span><span className="rm-pdf-state">لسه ناقص</span></span>;
}

function DoneRow({ collection, item, owner, openLabel = 'خلصت', doneLabel = 'تم', hideDetail = false, points, pdfSlot = false, children }: { collection: string; item: LiveItem; owner: boolean; openLabel?: string; doneLabel?: string; hideDetail?: boolean; points?: number; pdfSlot?: boolean; children?: React.ReactNode }) {
    const done = item.done === true;
    const toggle = () => {
        const target = edits(collection);
        if (!target) return;
        if (done) target.update(item.id, { done: false, badge: null });
        else target.update(item.id, { done: true, badge: stamp(new Date()) });
    };
    const pdf = item.url && /^https?:\/\//.test(item.url) ? item.url : '';
    const meta: string[] = [];
    if (!hideDetail && item.detail) meta.push(item.detail);
    if (typeof points === 'number' && points > 0) meta.push(`${points} نقط`);
    if (done) {
        const when = stampLabel(item.badge);
        if (when) meta.push(`تم ${when}`);
    }
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button
            type="button"
            className={done ? 'rm-chip is-done' : 'rm-chip'}
            onClick={toggle}
            disabled={!owner}
            aria-pressed={done}
            aria-label={`${item.title || ''} — ${done ? 'إلغاء' : openLabel}`}
        >{done ? doneLabel : openLabel}</button>
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            <span className="rm-meta">
                {meta.join(' · ')}
                {pdf && !pdfSlot ? <>{meta.length ? ' · ' : ''}<a className="rm-pdf" href={pdf} target="_blank" rel="noreferrer">PDF</a></> : null}
            </span>
            {pdfSlot ? <PdfSlot item={item} /> : null}
            {children}
        </div>
    </div>;
}

/* ---------- streak card ---------- */

function StreakCard({ current, longest, activeToday }: { current: number; longest: number; activeToday: boolean }) {
    return <div className="rm-streak">
        <div className="rm-streak-main">
            <span className="rm-streak-num">{current}</span>
            <span className="rm-streak-label">يوم ورا بعض</span>
        </div>
        <div className="rm-streak-side">
            <span className="rm-streak-long">أطول سلسلة: {longest} يوم</span>
            <span className={activeToday ? 'rm-streak-today is-active' : 'rm-streak-today'}>
                {activeToday ? 'النهاردة محسوب' : 'لسه محتاج حاجة النهاردة'}
            </span>
        </div>
    </div>;
}

/* ---------- gym ---------- */

function parseSets(detail?: string) {
    const match = (detail || '').match(/(\d+)\s*[×x]\s*(\d+)\s*·\s*([\d.]+)/);
    return match ? { sets: match[1], reps: match[2], weight: match[3] } : { sets: '', reps: '', weight: '' };
}

function GymLog({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [exercise, setExercise] = React.useState('');
    const [sets, setSets] = React.useState('');
    const [reps, setReps] = React.useState('');
    const [weight, setWeight] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');

    const history = [...items].sort((a, b) => String(b.badge).localeCompare(String(a.badge)));
    const lastByExercise = new Map<string, LiveItem>();
    history.forEach((item) => {
        const name = (item.title || '').trim();
        if (name && !lastByExercise.has(name)) lastByExercise.set(name, item);
    });
    const known = [...lastByExercise.keys()].slice(0, 8);
    const current = exercise.trim() ? lastByExercise.get(exercise.trim()) : undefined;

    const fill = (item: LiveItem) => {
        setExercise(item.title || '');
        const parsed = parseSets(item.detail);
        setSets(parsed.sets);
        setReps(parsed.reps);
        setWeight(parsed.weight);
        setStatus('');
    };

    const save = () => {
        const name = exercise.trim();
        if (!name) { setStatus('اكتب اسم التمرين الأول'); return; }
        const parts: string[] = [];
        if (sets.trim() && reps.trim()) parts.push(`${sets.trim()}×${reps.trim()}`);
        if (weight.trim()) parts.push(`${weight.trim()} كجم`);
        const target = edits('gym');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({
            title: name,
            detail: parts.join(' · '),
            badge: dayKey(new Date()),
            note: note.trim(),
        });
        setNote('');
        setStatus('اتسجل');
    };

    const remove = (id: string) => {
        const target = edits('gym');
        if (target) target.remove(id);
    };

    return <>
        <div className="rm-form">
            <label className="rm-field rm-field-wide">
                <span className="rm-label">التمرين</span>
                <input className="rm-input" value={exercise} onChange={(event) => setExercise(event.target.value)} placeholder="اسم التمرين" />
            </label>
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">سِتات</span>
                    <input className="rm-input" inputMode="numeric" value={sets} onChange={(event) => setSets(event.target.value)} placeholder="3" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">عدّات</span>
                    <input className="rm-input" inputMode="numeric" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="10" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">وزن</span>
                    <input className="rm-input" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="40" />
                </label>
            </div>
            <label className="rm-field rm-field-wide">
                <span className="rm-label">ملاحظة</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="اختياري" />
            </label>
            {current
                ? <p className="rm-last">آخر مرة {exercise.trim()}: {current.detail || 'من غير أرقام'}{current.badge ? ` · ${dayLabel(current.badge)}` : ''}</p>
                : history[0]
                    ? <p className="rm-last">آخر مرة {history[0].title}: {history[0].detail || 'من غير أرقام'}{history[0].badge ? ` · ${dayLabel(history[0].badge)}` : ''}</p>
                    : null}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={save} disabled={!owner}>سجّل التمرين</button>
                {status ? <span className="rm-status">{status}</span> : null}
            </div>
        </div>

        {known.length > 0 ? <div className="rm-quick">
            {known.map((name) => {
                const last = lastByExercise.get(name) as LiveItem;
                return <button key={name} type="button" className="rm-quick-chip" onClick={() => fill(last)} disabled={!owner}>
                    <span className="rm-quick-name">{name}</span>
                    <span className="rm-quick-last">{last.detail || '—'}</span>
                </button>;
            })}
        </div> : <p className="rm-empty">أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.</p>}

        {history.length > 0 ? <div className="rm-hist rm-anim">
            {history.slice(0, 10).map((item) => <div key={item.id} className="rm-hist-row">
                <span className="rm-hist-date">{dayLabel(item.badge)}</span>
                <span className="rm-hist-body">
                    <span className="rm-title">{item.title}</span>
                    <span className="rm-meta">{item.detail}{item.note ? ` · ${item.note}` : ''}</span>
                </span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div> : null}
    </>;
}

/* ---------- english ---------- */

function EnglishDay({ day, items, owner }: { day: string; items: LiveItem[]; owner: boolean }) {
    const sentences = items.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const voice = items.filter((item) => item.badge === 'voice');
    const mistakes = items.filter((item) => item.badge === 'mistake');
    const [sentence, setSentence] = React.useState('');
    const [voiceText, setVoiceText] = React.useState('');
    const [mistakeText, setMistakeText] = React.useState('');

    const addSentence = () => {
        const text = sentence.trim();
        if (!text) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: text, detail: day, badge: 'sentence' });
        setSentence('');
    };
    const addNote = (kind: 'voice' | 'mistake', text: string, clear: () => void) => {
        const value = text.trim();
        if (!value) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: value, detail: day, badge: kind });
        clear();
    };
    const remove = (id: string) => {
        const target = edits('english');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{day === dayKey(new Date()) ? 'النهاردة' : dayLabel(day)}</span>
            <span className="rm-card-meta">{sentences.filter((item) => item.done === true).length} من {sentences.length} جملة اتقالت</span>
        </div>

        {sentences.length === 0 ? <p className="rm-empty">لسه مفيش جمل لليوم ده.</p> : <div className="rm-sent">
            {sentences.map((item) => <DoneRow key={item.id} collection="english" item={item} owner={owner} openLabel="قلتها" doneLabel="اتقالت" hideDetail />)}
        </div>}

        <div className="rm-add-row">
            <input className="rm-input" value={sentence} onChange={(event) => setSentence(event.target.value)} placeholder="ضيف جملة" />
            <button type="button" className="rm-add" onClick={addSentence} disabled={!owner}>ضيف</button>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">ملاحظة الفويس</span>
            {voice.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={voiceText} onChange={(event) => setVoiceText(event.target.value)} placeholder="إيه اللي اشتغل في الفويس؟" />
                <button type="button" className="rm-add" onClick={() => addNote('voice', voiceText, () => setVoiceText(''))} disabled={!owner}>حفظ</button>
            </div>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">غلطات اتصححت</span>
            {mistakes.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={mistakeText} onChange={(event) => setMistakeText(event.target.value)} placeholder="غلطة واتصلحت" />
                <button type="button" className="rm-add" onClick={() => addNote('mistake', mistakeText, () => setMistakeText(''))} disabled={!owner}>حفظ</button>
            </div>
        </div>
    </div>;
}

/* ---------- weekly review ---------- */

const REVIEW_FIELDS: { key: string; label: string; placeholder: string }[] = [
    { key: 'moved', label: 'اللي اتحرك', placeholder: 'إيه اللي خلص فعلًا الأسبوع ده؟' },
    { key: 'stalled', label: 'اللي وقف', placeholder: 'إيه اللي اتأخر أو وقف؟' },
    { key: 'plan', label: 'خطة الأسبوع الجاي', placeholder: 'أول حاجة هتعملها الأسبوع الجاي' },
];

function WeeklyReview({ items, numbers, owner }: { items: LiveItem[]; numbers: { label: string; value: string }[]; owner: boolean }) {
    const start = weekStartOf(new Date());
    const key = dayKey(start);
    const saved = (kind: string) => items.find((item) => item.detail === key && item.badge === kind);
    const [draft, setDraft] = React.useState<Record<string, string>>({});
    const [status, setStatus] = React.useState('');

    const valueOf = (kind: string) => (draft[kind] !== undefined ? draft[kind] : saved(kind)?.title || '');

    const save = () => {
        const target = edits('review');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        REVIEW_FIELDS.forEach((field) => {
            const text = valueOf(field.key).trim();
            const existing = saved(field.key);
            if (existing && existing.title === text) return;
            if (existing) target.update(existing.id, { title: text });
            else if (text) target.add({ title: text, detail: key, badge: field.key });
        });
        setStatus('اتحفظت');
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">مراجعة الأسبوع</span>
            <span className="rm-card-meta">من {dayLabel(key)}</span>
        </div>
        <div className="rm-numbers">
            {numbers.map((number) => <div key={number.label} className="rm-number">
                <span className="rm-number-value">{number.value}</span>
                <span className="rm-number-label">{number.label}</span>
            </div>)}
        </div>
        {REVIEW_FIELDS.map((field) => <label key={field.key} className="rm-field rm-field-wide">
            <span className="rm-label">{field.label}</span>
            <textarea
                className="rm-input rm-textarea"
                rows={2}
                value={valueOf(field.key)}
                placeholder={field.placeholder}
                onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
            />
        </label>)}
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>حفظ المراجعة</button>
            {status ? <span className="rm-status">{status}</span> : null}
        </div>
    </div>;
}

/* ---------- daily plan ---------- */

function PlanRow({ kind, label, meta, points, existing, owner }: { kind: string; label: string; meta?: string; points?: number; existing?: LiveItem; owner: boolean }) {
    const done = existing?.done === true;
    const toggle = () => {
        const target = edits('plan');
        if (!target) return;
        const day = dayKey(new Date());
        if (existing) target.update(existing.id, { done: !done, detail: day, badge: kind });
        else target.add({ title: label, detail: day, badge: kind, done: true });
    };
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} onClick={toggle} disabled={!owner} aria-pressed={done} aria-label={`${label} — ${done ? 'إلغاء' : 'خلصت'}`}>
            {done ? 'تم' : 'خلصت'}
        </button>
        <div className="rm-row-body">
            <span className="rm-title">{label}</span>
            {meta || points ? <span className="rm-meta">{[meta, typeof points === 'number' && points > 0 ? `${points} نقط` : ''].filter(Boolean).join(' · ')}</span> : null}
        </div>
    </div>;
}

function DailyPlan({ lessons, english, gym, plan, owner }: {
    lessons: { item: LiveItem; collection: string }[];
    english: LiveItem[];
    gym: LiveItem[];
    plan: LiveItem[];
    owner: boolean;
}) {
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === day && item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <div className="rm-list rm-anim">
            {lessons.map(({ item, collection }) => <DoneRow key={item.id} collection={collection} item={item} owner={owner} points={POINTS.lesson} pdfSlot />)}
            <PlanRow
                kind="english"
                label="5 جمل إنجليزي"
                meta={sentences.length ? `${doneSentences} من ${sentences.length} جملة مسجلة` : 'الكارت في صفحة English'}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
            {gymToday ? <PlanRow
                kind="gym"
                label="الجيم النهاردة"
                meta="سجّل التمارين بالأرقام في صفحة Gym"
                points={POINTS.gym}
                existing={todayPlan.find((item) => item.badge === 'gym')}
                owner={owner}
            /> : null}
        </div>
    </>;
}

/* ---------- heatmap ---------- */

function Heatmap({ cells }: { cells: { key: string; level: number; future: boolean }[] }) {
    const active = cells.filter((cell) => cell.level > 0).length;
    const scrollRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const node = scrollRef.current;
        if (!node) return;
        const jump = () => {
            const span = node.scrollWidth - node.clientWidth;
            const rtl = window.getComputedStyle(node).direction === 'rtl';
            node.scrollLeft = rtl ? -span : span;
        };
        jump();
        const first = window.setTimeout(jump, 80);
        const second = window.setTimeout(jump, 400);
        return () => {
            window.clearTimeout(first);
            window.clearTimeout(second);
        };
    }, [cells.length]);
    return <div className="rm-heat">
        <div className="rm-card-head">
            <span className="rm-card-title">السنة</span>
            <span className="rm-card-meta">{active} يوم فيه نشاط</span>
        </div>
        <div className="rm-heat-scroll" ref={scrollRef}>
            <div className="rm-heat-grid" role="img" aria-label={`${active} يوم فيه نشاط في ${new Date().getFullYear()}`}>
                {cells.map((cell) => <span key={cell.key} className={`rm-heat-cell l${cell.level}${cell.future ? ' future' : ''}`} title={cell.key} />)}
            </div>
        </div>
        <div className="rm-heat-legend">
            <span className="rm-card-meta">أقل</span>
            {[0, 1, 2, 3, 4].map((level) => <span key={level} className={`rm-heat-cell l${level}`} />)}
            <span className="rm-card-meta">أكتر</span>
        </div>
    </div>;
}

/* ---------- session timer ---------- */

function TrackTimer({ track, sessions, owner, minutesToday, minutesWeek }: { track: string; sessions: LiveItem[]; owner: boolean; minutesToday: number; minutesWeek: number }) {
    const running = runningSession(sessions, track);
    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 30000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);
    const [fix, setFix] = React.useState('');
    const elapsed = Math.min(MAX_SESSION_MINUTES, elapsedMinutes(running?.start));
    const today = dayKey(new Date());
    const capped = sessions.find((item) => item.title === track && (item.badge || '').slice(0, 10) === today && !item.start && minutesOf(item.detail) >= MAX_SESSION_MINUTES);

    const start = () => {
        const target = edits('sessions');
        if (!target) return;
        target.add({ title: track, badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('sessions');
        if (!target || !running) return;
        target.update(running.id, { detail: String(Math.max(1, elapsed)), start: null });
    };
    const correct = () => {
        const target = edits('sessions');
        if (!target || !capped) return;
        target.update(capped.id, { detail: String(Math.max(1, firstNumber(fix))) });
        setFix('');
    };

    return <div className="rm-timer">
        <button type="button" className={running ? 'rm-timer-btn is-running' : 'rm-timer-btn'} onClick={running ? stop : start} disabled={!owner}>
            {running ? `وقّف · ${elapsed} د` : 'ابدأ'}
        </button>
        <span className="rm-minutes">{`النهاردة ${minutesToday} د · الأسبوع ${minutesWeek} د`}</span>
        {capped ? <div className="rm-fix">
            <span className="rm-label">قفلتها متأخر؟ صحّح الدقايق</span>
            <div className="rm-add-row">
                <input className="rm-input" inputMode="numeric" value={fix} onChange={(event) => setFix(event.target.value)} placeholder="الدقايق الصح" />
                <button type="button" className="rm-add" onClick={correct} disabled={!owner || !fix.trim()}>حفظ</button>
            </div>
        </div> : null}
    </div>;
}

/* ---------- study time ---------- */

function unitText(count: number, one: string, two: string, few: string, many: string): string {
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return `${count} ${few}`;
    return `${count} ${many}`;
}

function fmtSpan(seconds: number): string {
    const total = Math.max(0, Math.round(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    const parts: string[] = [];
    if (hours > 0) parts.push(unitText(hours, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'));
    if (minutes > 0) parts.push(unitText(minutes, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة'));
    if (rest > 0 || parts.length === 0) parts.push(unitText(rest, 'ثانية', 'ثانيتين', 'ثواني', 'ثانية'));
    return parts.join(' و');
}

function sessionSeconds(item: LiveItem): number {
    const began = item.start ? new Date(item.start).getTime() : NaN;
    const ended = item.end ? new Date(item.end).getTime() : NaN;
    if (Number.isFinite(began) && Number.isFinite(ended) && ended > began) return Math.round((ended - began) / 1000);
    return firstNumber(item.detail);
}

function clockOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) ? TIME_LABEL.format(date) : '';
}

function hourMinuteOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (!Number.isFinite(date.getTime())) return '';
    const pad2 = (value: number) => String(value).padStart(2, '0');
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function clockParts(seconds: number): string[] {
    const safe = Math.max(0, Math.floor(seconds));
    const pad2 = (value: number) => String(value).padStart(2, '0');
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const rest = safe % 60;
    return hours > 0 ? [String(hours), pad2(minutes), pad2(rest)] : [pad2(minutes), pad2(rest)];
}

/* Hours per day for the last week, summed from the same sessions this page
   records. The chart stores nothing of its own. */
function HoursChart({ sessions }: { sessions: LiveItem[] }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const seconds = new Map<string, number>();
        sessions.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 6; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            const hours = Math.round(((seconds.get(key) || 0) / 3600) * 10) / 10;
            out.push({ key, label: String(date.getDate()), value: hours });
        }
        return out;
    }, [sessions]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day) => day.label),
                    datasets: [{ name: 'ساعات', values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => `${value} ساعة` }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const total = Math.round(days.reduce((carry, day) => carry + day.value, 0) * 10) / 10;
    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">ساعات آخر 7 أيام</span>
            <span className="rm-card-meta">{total > 0 ? `${total} ساعة` : 'لسه فاضي'}</span>
        </div>
        {total > 0
            ? <div className="rm-chart" ref={host} />
            : <p className="rm-empty">أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.</p>}
    </div>;
}

/* ---------- the in-page assistant ---------- */

/* It answers only from what this page already holds: the lesson he is on, his
   English days, the gym log, the study sessions and the points total. No key,
   no network, and it says plainly when it does not understand. */
type AssistantIntent = 'plan' | 'review' | 'next' | null;

function assistantIntent(text: string): AssistantIntent {
    const clean = text.trim().toLowerCase();
    if (!clean) return null;
    if (/خطط|خطة|خطه|يومي|أعمل إيه|اعمل ايه|مذاكر[ةه]|النهاردة/.test(clean)) return 'plan';
    if (/راجع|مراجعة|مراجعه|تقدمي|تقدم|حصيلة|إحصائ|احصائ|ساعات/.test(clean)) return 'review';
    if (/الجاي|جاي|بعد كده|بعدين|التالي|تالي|اللي بعد/.test(clean)) return 'next';
    return null;
}

function AssistantCard({ excel, english, gym, studytime, queue, streak, points, planLessons }: {
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    gym: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    streak: { current: number; longest: number };
    points: { earned: number; possible: number; total: number };
    planLessons: { item: LiveItem }[];
}) {
    const [draft, setDraft] = React.useState('');
    const [answer, setAnswer] = React.useState('');

    const today = dayKey(new Date());
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === today && item.badge !== 'voice' && item.badge !== 'mistake');
    const sentencesDone = sentences.filter((item) => item.done === true).length;
    const englishDays = new Set(english.filter((item) => isDay(item.detail)).map((item) => (item.detail as string).slice(0, 10))).size;
    const hours = React.useMemo(() => {
        const seconds = new Map<string, number>();
        studytime.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        let total = 0;
        for (let back = 6; back >= 0; back -= 1) total += seconds.get(dayKey(shift(new Date(), -back))) || 0;
        return Math.round((total / 3600) * 10) / 10;
    }, [studytime]);
    const queued = React.useMemo(() => {
        const next = new Map<string, string>();
        queue.filter((item) => item.done !== true).forEach((item) => {
            const track = String(item.detail ?? '');
            if (track && !next.has(track)) next.set(track, String(item.title ?? ''));
        });
        return [...next.entries()].slice(0, 3);
    }, [queue]);

    const planText = () => {
        const next = planLessons.slice(0, 3).map((entry) => Number(String(entry.item.id).slice(1))).filter((value) => Number.isFinite(value));
        const lines: string[] = [];
        lines.push(`خطة النهاردة: ابدأ بالحلقة ${excel.nextNumber}${excel.nextTitle ? ` — ${excel.nextTitle}` : ''}، وانت خلصت ${excel.done} من ${excel.total}.`);
        if (next.length > 1) lines.push(`وبعدها الحلقة ${next.slice(1).join(' والحلقة ')}.`);
        if (sentences.length === 0) lines.push('ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل.');
        else if (sentencesDone < sentences.length) lines.push(`فاضل ${sentences.length - sentencesDone} جملة إنجليزي من ${sentences.length}.`);
        else lines.push('وجمل الإنجليزي خلصت النهاردة.');
        if (isTrainingDay(gym, new Date())) lines.push('وعندك تمرين جيم النهاردة.');
        lines.push(hours > 0 ? `ساعات الأسبوع: ${hours} ساعة.` : 'ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر.');
        return lines.join(' ');
    };

    const reviewText = () => {
        const share = excel.total > 0 ? Math.round((excel.done / excel.total) * 100) : 0;
        return `راجع تقدمي: إكسل ${excel.done} من ${excel.total} حلقة (${share}%). إنجليزي ${englishDays} يوم مسجل. جيم ${gym.length} جلسة. آخر 7 أيام مذاكرة ${hours} ساعة. سلسلة ${streak.current} يوم، وأطول سلسلة ${streak.longest}. إجمالي ${points.total} نقطة، والنهاردة ${points.earned} من ${points.possible}.`;
    };

    const nextText = () => {
        const lines: string[] = [`إيه الجاي: الحلقة ${excel.nextNumber}${excel.nextTitle ? ` — ${excel.nextTitle}` : ''}.`];
        if (queued.length) lines.push(`وفي الطابور: ${queued.map(([track, title]) => `${title} (${track})`).join('، ')}.`);
        if (planLessons.length > 1) lines.push(`وبعدها الحلقة ${planLessons.slice(1, 3).map((entry) => Number(String(entry.item.id).slice(1))).join(' والحلقة ')}.`);
        if (hours === 0) lines.push('وأول حاجة تعملها: ابدأ مؤقت Study Time.');
        return lines.join(' ');
    };

    const reply = (intent: AssistantIntent) => {
        if (intent === 'plan') return planText();
        if (intent === 'review') return reviewText();
        if (intent === 'next') return nextText();
        return 'مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.';
    };

    const ask = (text: string) => {
        setAnswer(reply(assistantIntent(text)));
    };

    return <div className="rm-card rm-assistant">
        <div className="rm-card-head">
            <span className="rm-card-title">المساعد</span>
            <span className="rm-card-meta">من بيانات الصفحة</span>
        </div>
        <div className="rm-assist-actions">
            <button type="button" className="rm-track-chip" onClick={() => ask('خطط يومي')}>خطط يومي</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('راجع تقدمي')}>راجع تقدمي</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('إيه الجاي')}>إيه الجاي</button>
            <a className="rm-friday" href="https://wa.me/16508702892" target="_blank" rel="noopener noreferrer">اسأل فرايدي</a>
        </div>
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && draft.trim()) { ask(draft); setDraft(''); } }}
                placeholder="اكتب: خطط يومي / راجع تقدمي / إيه الجاي"
            />
            <button type="button" className="rm-add" onClick={() => { ask(draft); setDraft(''); }}>اسأل</button>
        </div>
        {answer ? <p className="rm-story-note">{answer}</p> : <p className="rm-story-note">دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.</p>}
    </div>;
}

function StudyTimePage({ owner, sessions }: { owner: boolean; sessions: LiveItem[] }) {
    const running = sessions.find((item) => !!item.start && !item.end);
    const finished = React.useMemo(() => sessions
        .filter((item) => !!item.start && !!item.end && sessionSeconds(item) > 0)
        .sort((a, b) => new Date(b.start as string).getTime() - new Date(a.start as string).getTime()), [sessions]);
    const today = dayKey(new Date());
    const todaySessions = finished.filter((item) => (item.badge || '').slice(0, 10) === today);
    const todaySeconds = todaySessions.reduce((sum, item) => sum + sessionSeconds(item), 0);

    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 1000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);

    const startedAt = running ? new Date(running.start as string).getTime() : 0;
    const elapsedSeconds = running && Number.isFinite(startedAt) ? Math.max(0, (Date.now() - startedAt) / 1000) : 0;

    const start = () => {
        const target = edits('studytime');
        if (!target || running) return;
        target.add({ title: 'study', badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('studytime');
        if (!target || !running) return;
        const began = new Date(running.start as string);
        const ended = new Date();
        const seconds = Math.max(1, Math.round((ended.getTime() - began.getTime()) / 1000));
        target.update(running.id, { end: ended.toISOString(), detail: String(seconds), badge: dayKey(began) });
    };
    const remove = (id: string) => {
        const target = edits('studytime');
        if (target) target.remove(id);
    };

    return <>
        <SectionNav sticky />
        <Header
            title="Study Time"
            fact={todaySeconds > 0 ? `${fmtSpan(todaySeconds)} النهاردة` : 'لسه مفيش وقت النهاردة'}
            intro="دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده."
        />

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{running ? 'شغال دلوقتي' : 'جاهز تبدأ؟'}</span>
                <span className="rm-card-meta">{running ? `بدأت ${clockOf(running.start)}` : 'الوقت هيبدأ من الصفر'}</span>
            </div>
            <div className={running ? 'rm-clock is-running' : 'rm-clock'} dir="ltr" aria-live="off">
                {clockParts(elapsedSeconds).map((part, index) => <React.Fragment key={index}>
                    {index > 0 ? <span className="rm-clock-sep">:</span> : null}
                    <span className="rm-clock-part"><Ticker text={part} /></span>
                </React.Fragment>)}
            </div>
            <button type="button" className={running ? 'rm-timer-big is-running' : 'rm-timer-big'} onClick={running ? stop : start} disabled={!owner}>
                {running ? 'وقّف' : 'ابدأ'}
            </button>
            {!owner ? <span className="rm-status">الحفظ بيتاح لما تفتح الصفحة بحسابك.</span> : null}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">الجلسات</span>
                <span className="rm-card-meta">{finished.length ? `${finished.length} جلسة` : 'لسه فاضي'}</span>
            </div>
            {finished.length === 0
                ? <p className="rm-empty">أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.</p>
                : <div className="rm-list">{finished.map((item, index) => <div className={index === finished.length - 1 ? 'rm-row-wrap is-last' : 'rm-row-wrap'} key={item.id}>
                    <div className="rm-session">
                        <span className="rm-session-range">
                            <bdi>{(item.badge || '').slice(0, 10) === today ? 'النهاردة' : dayLabel(item.badge)}</bdi>
                            <bdi className="rm-session-times" dir="ltr">{`${hourMinuteOf(item.start)} – ${hourMinuteOf(item.end)}`}</bdi>
                        </span>
                        <span className="rm-session-dur">{fmtSpan(sessionSeconds(item))}</span>
                    </div>
                    {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
                </div>)}</div>}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">مجموع النهاردة</span>
                <span className="rm-card-meta">{dayLabel(dayKey(new Date()))}</span>
            </div>
            <div className="rm-total-row">
                <div className="rm-total">
                    <span className="rm-total-value">{fmtSpan(todaySeconds)}</span>
                    <span className="rm-label">{todaySessions.length ? `${todaySessions.length} جلسة` : 'مفيش جلسات'}</span>
                </div>
                <Figure name="slow" className="rm-fig-total" />
            </div>
        </div>

        <HoursChart sessions={finished} />
    </>;
}

/* ---------- lesson quiz ---------- */

function Quiz({ lessonId, questions, answers, owner }: { lessonId: string; questions: LiveItem[]; answers: LiveItem[]; owner: boolean }) {
    const [open, setOpen] = React.useState(false);
    const mine = React.useMemo(() => {
        const map = new Map<string, LiveItem>();
        answers.forEach((item) => map.set(item.title || '', item));
        return map;
    }, [answers]);
    if (questions.length === 0) return <span className="rm-quiz-state">الأسئلة لسه</span>;

    const wrong = questions.filter((question) => mine.get(question.id)?.badge === 'wrong').length;
    const pick = (question: LiveItem, index: number) => {
        const target = edits('answers');
        if (!target) return;
        const right = typeof question.answer === 'number' && question.answer === index;
        const existing = mine.get(question.id);
        const props = { title: question.id, detail: String(index), badge: right ? 'right' : 'wrong', note: dayKey(new Date()) };
        if (existing) target.update(existing.id, props);
        else target.add(props);
    };

    return <div className="rm-quiz">
        <button type="button" className="rm-quiz-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
            {`كويز · ${questions.length} سؤال${wrong ? ` · غلطت في ${wrong}` : ''}`}
        </button>
        {open ? <div className="rm-quiz-body">
            {questions.map((question) => {
                const picked = mine.get(question.id);
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{question.title}</span>
                    <div className="rm-opts">
                        {opts.map((opt, index) => {
                            const chosen = !!picked && firstNumber(picked.detail) === index;
                            const right = typeof question.answer === 'number' && question.answer === index;
                            const cls = picked ? (right ? 'rm-opt is-right' : chosen ? 'rm-opt is-wrong' : 'rm-opt') : 'rm-opt';
                            return <button key={index} type="button" className={cls} disabled={!owner} onClick={() => pick(question, index)}>{opt}</button>;
                        })}
                    </div>
                    {picked ? <span className="rm-quiz-state">{picked.badge === 'right' ? 'صح' : 'غلط — الصح متعلّم'}</span> : null}
                </div>;
            })}
            <span className="rm-card-meta">{`درس ${lessonId}`}</span>
        </div> : null}
    </div>;
}

/* ---------- monthly target ---------- */

const DEFAULT_TARGETS: { key: string; label: string; target: number; days: number }[] = [
    { key: 'excel', label: 'دروس إكسل', target: 67, days: 17 },
    { key: 'english', label: 'أيام إنجليزي', target: 30, days: 30 },
    { key: 'gym', label: 'جلسات جيم', target: 12, days: 30 },
];

function Targets({ items, values, owner }: { items: LiveItem[]; values: Record<string, number>; owner: boolean }) {
    const [editing, setEditing] = React.useState('');
    const [draft, setDraft] = React.useState<{ target: string; deadline: string }>({ target: '', deadline: '' });
    const recordOf = (key: string) => items.find((item) => item.title === key);

    const save = (key: string, fallback: { target: number; days: number }) => {
        const target = edits('targets');
        if (!target) return;
        const value = firstNumber(draft.target) || fallback.target;
        const deadline = isDay(draft.deadline) ? draft.deadline : dayKey(shift(new Date(), fallback.days));
        const existing = recordOf(key);
        const props = { title: key, detail: String(value), badge: deadline };
        if (existing) target.update(existing.id, props);
        else target.add(props);
        setEditing('');
    };

    return <div className="rm-targets">
        {DEFAULT_TARGETS.map((row) => {
            const record = recordOf(row.key);
            const target = record ? firstNumber(record.detail) || row.target : row.target;
            const deadline = record && isDay(record.badge) ? (record.badge as string) : dayKey(shift(new Date(), row.days));
            const done = values[row.key] || 0;
            const share = target > 0 ? Math.min(1, done / target) : 0;
            const deadlineDay = dayOf(deadline);
            const left = deadlineDay ? Math.max(0, Math.round((deadlineDay.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)) : 0;
            return <div key={row.key} className="rm-target">
                <div className="rm-track-head">
                    <span className="rm-track-name">{row.label}</span>
                    <span className="rm-track-value">{`${done} من ${target}`}</span>
                </div>
                <div className="rm-bar"><span style={{ width: `${Math.round(share * 100)}%` }} /></div>
                <div className="rm-target-foot">
                    <span className="rm-card-meta">{`${left} يوم فاضل · لحد ${dayLabel(deadline)}`}</span>
                    <button type="button" className="rm-link-btn" onClick={() => {
                        setEditing(editing === row.key ? '' : row.key);
                        setDraft({ target: String(target), deadline });
                    }}>{editing === row.key ? 'إلغاء' : 'عدّل'}</button>
                </div>
                {editing === row.key ? <div className="rm-target-edit">
                    <label className="rm-field">
                        <span className="rm-label">الهدف</span>
                        <input className="rm-input" inputMode="numeric" value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} />
                    </label>
                    <label className="rm-field">
                        <span className="rm-label">آخر ميعاد</span>
                        <input className="rm-input" type="date" value={draft.deadline} onChange={(event) => setDraft({ ...draft, deadline: event.target.value })} />
                    </label>
                    <button type="button" className="rm-save" onClick={() => save(row.key, row)} disabled={!owner}>حفظ الهدف</button>
                </div> : null}
            </div>;
        })}
    </div>;
}

/* ---------- resources ---------- */

function Resources({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [track, setTrack] = React.useState('excel');
    const [title, setTitle] = React.useState('');
    const [url, setUrl] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');
    const mine = items.filter((item) => (item.detail || 'excel') === track);

    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم الحاجة الأول'); return; }
        const target = edits('resources');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name, detail: track, url: url.trim(), note: note.trim() });
        setTitle('');
        setUrl('');
        setNote('');
        setStatus('اتحفظ');
    };
    const remove = (id: string) => {
        const target = edits('resources');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <label className="rm-field">
            <span className="rm-label">المسار</span>
            <select className="rm-input" value={track} onChange={(event) => setTrack(event.target.value)}>
                {TRACKS.map((row) => <option key={row.key} value={row.key}>{row.name}</option>)}
            </select>
        </label>

        {mine.length === 0 ? <p className="rm-empty">مفيش حاجة محفوظة هنا لسه.</p> : <div className="rm-res">
            {mine.map((item) => <div key={item.id} className="rm-res-row">
                <div className="rm-row-body">
                    {item.url && /^https?:\/\//.test(item.url)
                        ? <a className="rm-res-title" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                        : <span className="rm-res-title">{item.title}</span>}
                    {item.note ? <span className="rm-meta">{item.note}</span> : null}
                </div>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div>}

        <div className="rm-form">
            <label className="rm-field">
                <span className="rm-label">الاسم</span>
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="كورس، ملف PDF، لينك" />
            </label>
            <label className="rm-field">
                <span className="rm-label">لينك (اختياري)</span>
                <input className="rm-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" inputMode="url" />
            </label>
            <label className="rm-field">
                <span className="rm-label">ملاحظة (اختياري)</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="ليه محفوظ" />
            </label>
            <div className="rm-actions">
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف للمكتبة</button>
                {status ? <span className="rm-status">{status}</span> : null}
            </div>
        </div>
    </div>;
}


/* ---------- points ---------- */

const POINTS = {
    mosque: 5,
    home: 3,
    sunnah: 1,
    witr: 1,
    wird: 5,
    lesson: 5,
    englishSentences: 3,
    englishVoice: 5,
    jsSession: 5,
    gym: 10,
    kahf: 5,
    azkar: 2,
    family: 3,
    exam: 10,
};

const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const SUNNAH_KEYS = ['s-fajr', 's-dhuhr-before', 's-dhuhr-after', 's-maghrib', 's-isha'];
const AZKAR_KEYS = ['azkar-am', 'azkar-pm'];

function prayerPoints(record?: LiveItem): number {
    if (!record) return 0;
    let total = 0;
    FARD_KEYS.forEach((key) => {
        const state = String(record[key] ?? '');
        if (state === 'mosque') total += POINTS.mosque;
        else if (state === 'home') total += POINTS.home;
    });
    SUNNAH_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.sunnah;
    });
    if (String(record.witr ?? '') === '1') total += POINTS.witr;
    AZKAR_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.azkar;
    });
    return total;
}

function usePoints(input: {
    lessons: { item: LiveItem }[];
    english: LiveItem[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    familylog: LiveItem[];
    examlog: LiveItem[];
    examPossible: boolean;
    scheduledLessons: number;
}) {
    const { lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons } = input;
    return React.useMemo(() => {
        const perDay = new Map<string, number>();
        const add = (key: string, amount: number) => {
            if (!key || amount <= 0) return;
            perDay.set(key, (perDay.get(key) || 0) + amount);
        };
        lessons.forEach(({ item }) => {
            if (item.done === true && isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.lesson);
        });
        const gymDays = new Set<string>();
        gym.forEach((item) => {
            if (isDay(item.badge)) gymDays.add((item.badge as string).slice(0, 10));
        });
        gymDays.forEach((key) => add(key, POINTS.gym));
        const voiceDays = new Set<string>();
        const sentences = new Map<string, { total: number; done: number }>();
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice') {
                voiceDays.add(key);
                return;
            }
            if (item.badge === 'mistake') return;
            const row = sentences.get(key) || { total: 0, done: 0 };
            row.total += 1;
            if (item.done === true) row.done += 1;
            sentences.set(key, row);
        });
        const sessionDays = new Map<string, Set<string>>();
        sessions.forEach((item) => {
            if (!isDay(item.badge) || minutesOf(item.detail) <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const titles = sessionDays.get(key) || new Set<string>();
            titles.add(item.title || '');
            sessionDays.set(key, titles);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('english')) voiceDays.add(key);
        });
        voiceDays.forEach((key) => add(key, POINTS.englishVoice));
        sentences.forEach((row, key) => {
            if (row.total >= 5 && row.done >= row.total) add(key, POINTS.englishSentences);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('javascript')) add(key, POINTS.jsSession);
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), prayerPoints(item));
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.wird);
        });
        kahflog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.kahf);
        });
        familylog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.family);
        });
        examlog.forEach((item) => {
            const score = firstNumber(item.detail);
            const total = firstNumber(item.note);
            if (isDay(item.badge) && total > 0 && score >= Math.ceil(total * 0.7)) {
                add((item.badge as string).slice(0, 10), POINTS.exam);
            }
        });
        const total = [...perDay.values()].reduce((sum, value) => sum + value, 0);
        const today = dayKey(new Date());
        const earned = perDay.get(today) || 0;
        const possible = POINTS.mosque * FARD_KEYS.length + POINTS.sunnah * SUNNAH_KEYS.length + POINTS.witr + POINTS.wird
            + scheduledLessons * POINTS.lesson + POINTS.englishSentences + POINTS.englishVoice + POINTS.jsSession
            + (isTrainingDay(gym, new Date()) ? POINTS.gym : 0)
            + (new Date().getDay() === 5 ? POINTS.kahf + POINTS.family : 0)
            + POINTS.azkar * AZKAR_KEYS.length
            + (examPossible ? POINTS.exam : 0);
        return { total, earned, possible, perDay };
    }, [lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons]);
}

function PointsStrip({ earned, possible }: { earned: number; possible: number }) {
    const counted = useCountUp(earned);
    const share = possible > 0 ? Math.min(100, Math.round((earned / possible) * 100)) : 0;
    return <div className="rm-points-strip">
        <div className="rm-points-strip-head">
            <span className="rm-points-strip-label">نقط النهاردة</span>
            <span className="rm-points-strip-value">{earned > possible ? `${counted} نقط · خطة اليوم ${possible}` : `${counted} من ${possible}`}</span>
        </div>
        <span className="rm-points-bar" role="img" aria-label={`${earned} من ${possible} نقط`}>
            <span className="rm-points-fill" style={{ width: `${share}%` }} />
        </span>
        <Figure name="stack" className="rm-fig-points" />
    </div>;
}

/* ---------- prayer times (Tanta, Egyptian General Authority of Survey) ---------- */

const PRAYER_LAT = 30.7865;
const PRAYER_LNG = 31.0004;
const PRAYER_TZ = 'Africa/Cairo';

const dsin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const dcos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const dtan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const darcsin = (x: number) => (Math.asin(x) * 180) / Math.PI;
const darccos = (x: number) => (Math.acos(x) * 180) / Math.PI;
const darctan2 = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (a: number) => ((a % 24) + 24) % 24;

function julianDay(year: number, month: number, day: number) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function prayerTimesFor(civil: { year: number; month: number; day: number }) {
    try {
        const baseJd = julianDay(civil.year, civil.month, civil.day) - PRAYER_LNG / (15 * 24);
        const sunAt = (dayFraction: number) => {
            const D = baseJd + dayFraction - 2451545.0;
            const g = fixAngle(357.529 + 0.98560028 * D);
            const q = fixAngle(280.459 + 0.98564736 * D);
            const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
            const e = 23.439 - 0.00000036 * D;
            const RA = fixHour(darctan2(dcos(e) * dsin(L), dcos(L)) / 15);
            const eqt = q / 15 - RA;
            const decl = darcsin(dsin(e) * dsin(L));
            return { decl, eqt };
        };
        const hourAngle = (angle: number, decl: number) => {
            const value = (-dsin(angle) - dsin(decl) * dsin(PRAYER_LAT)) / (dcos(decl) * dcos(PRAYER_LAT));
            if (!Number.isFinite(value) || value < -1 || value > 1) return null;
            return darccos(value) / 15;
        };
        const start = sunAt(0);
        let noonUT = 12 - PRAYER_LNG / 15 - start.eqt;
        const solve = (angle: number, direction: number) => {
            let estimate = noonUT + direction * (hourAngle(angle, start.decl) || 0);
            for (let pass = 0; pass < 2; pass += 1) {
                const sun = sunAt(estimate / 24);
                const noon = 12 - PRAYER_LNG / 15 - sun.eqt;
                const span = hourAngle(angle, sun.decl);
                if (span === null) return null;
                noonUT = noon;
                estimate = noon + direction * span;
            }
            return estimate;
        };
        const fajr = solve(19.5, -1);
        const rise = solve(0.833, -1);
        const asrAngle = -darctan2(1, 1 + dtan(Math.abs(PRAYER_LAT - start.decl)));
        const asr = solve(asrAngle, 1);
        const isha = solve(17.5, 1);
        const sunset = solve(0.833, 1);
        if (fajr === null || rise === null || asr === null || isha === null || sunset === null) return null;
        const base = Date.UTC(civil.year, civil.month - 1, civil.day);
        const at = (hours: number) => new Date(base + Math.round(hours * 3600000));
        return {
            fajr: at(fajr),
            sunrise: at(rise),
            dhuhr: at(noonUT + 1 / 60),
            asr: at(asr),
            /* The published Egyptian table adds one minute of ihtiyat to maghrib; match it. */
            maghrib: at(sunset + 1 / 60),
            isha: at(isha),
        };
    } catch (error) {
        return null;
    }
}

const PRAYER_CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: PRAYER_TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const CAIRO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: PRAYER_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

function cairoCivilToday() {
    const parts = CAIRO_DAY.format(new Date()).split('-');
    return { year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]) };
}

function usePrayerTimes() {
    const civil = cairoCivilToday();
    const key = `${civil.year}-${civil.month}-${civil.day}`;
    const [tick, setTick] = React.useState(0);
    React.useEffect(() => {
        const timer = window.setInterval(() => setTick((value) => value + 1), 60000);
        return () => window.clearInterval(timer);
    }, []);
    return React.useMemo(() => {
        void tick;
        const times = prayerTimesFor(civil);
        if (!times) return null;
        const label: Record<string, string> = {};
        Object.keys(times).forEach((name) => {
            label[name] = PRAYER_CLOCK.format((times as Record<string, Date>)[name]);
        });
        return { times, label };
    }, [key, tick]);
}

/* ---------- prayers block ---------- */

const PRAYER_SEGMENTS = [
    { key: '', label: 'لسه' },
    { key: 'home', label: 'البيت' },
    { key: 'mosque', label: 'الجامع' },
];

const PRAYER_ROWS: { key: string; name: string; sunnah: { key: string; label: string; prefix: string }[] }[] = [
    { key: 'fajr', name: 'الفجر', sunnah: [{ key: 's-fajr', label: 'ركعتان قبل', prefix: 'السنة: ' }] },
    { key: 'dhuhr', name: 'الظهر', sunnah: [{ key: 's-dhuhr-before', label: 'أربع قبل', prefix: 'السنة: ' }, { key: 's-dhuhr-after', label: 'ركعتان بعد', prefix: '' }] },
    { key: 'asr', name: 'العصر', sunnah: [] },
    { key: 'maghrib', name: 'المغرب', sunnah: [{ key: 's-maghrib', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
    { key: 'isha', name: 'العشاء', sunnah: [{ key: 's-isha', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
];

function PrayersCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const times = usePrayerTimes();
    const today = dayKey(new Date());
    const record = log.find((item) => (item.badge || '').slice(0, 10) === today);
    const read = (key: string) => (record ? String(record[key] ?? '') : '');
    const write = (key: string, value: string) => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [key]: value || null };
        if (record) target.update(record.id, props);
        else target.add(props);
    };
    const weekStart = weekStartOf(new Date());
    const nowDate = new Date();
    let todayMosque = 0;
    let weekMosque = 0;
    log.forEach((item) => {
        const day = dayOf(item.badge);
        if (!day) return;
        const count = FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
        if (dayKey(day) === today) todayMosque += count;
        if (day >= weekStart && day <= nowDate) weekMosque += count;
    });
    const now = Date.now();
    const nextKey = PRAYER_ROWS.map((row) => row.key).find((key) => {
        const at = times ? times.times[key] : null;
        return at instanceof Date && at.getTime() > now;
    });
    const done = PRAYER_ROWS.filter((row) => read(row.key)).length;
    return <div className="rm-card rm-prayers">
        <div className="rm-card-head">
            <span className="rm-card-title">مواقيت النهاردة</span>
            <span className="rm-card-meta">طنطا · {done} من 5</span>
        </div>
        <div className="rm-prayer-list">
            {PRAYER_ROWS.map((row) => {
                const state = read(row.key);
                const isNext = nextKey === row.key;
                const worth = state === 'home' ? POINTS.home : POINTS.mosque;
                return <div key={row.key} className={isNext ? 'rm-prayer is-next' : 'rm-prayer'}>
                    <div className="rm-prayer-main">
                        <div className="rm-prayer-name">
                            <span className="rm-title">{row.name}</span>
                            {isNext ? <span className="rm-next">الجاية</span> : null}
                        </div>
                        <span className="rm-prayer-time">{times ? times.label[row.key] : ''}</span>
                        <span className="rm-prayer-worth">{worth} نقط</span>
                        <div className="rm-seg" role="group" aria-label={row.name}>
                            {PRAYER_SEGMENTS.map((segment) => <button
                                key={segment.key || 'none'}
                                type="button"
                                className={state === segment.key ? `rm-seg-btn is-on is-${segment.key || 'none'}` : 'rm-seg-btn'}
                                aria-pressed={state === segment.key}
                                disabled={!owner}
                                onClick={() => write(row.key, state === segment.key ? '' : segment.key)}
                            >{segment.label}</button>)}
                        </div>
                    </div>
                    {row.sunnah.length ? <div className="rm-sunnah">
                        {row.sunnah.map((sunnah) => <button
                            key={sunnah.key}
                            type="button"
                            className={read(sunnah.key) === '1' ? 'rm-sun is-on' : 'rm-sun'}
                            aria-pressed={read(sunnah.key) === '1'}
                            disabled={!owner}
                            onClick={() => write(sunnah.key, read(sunnah.key) === '1' ? '' : '1')}
                        >{sunnah.prefix}{sunnah.label}<span className="rm-sun-worth">+{POINTS.sunnah}</span></button>)}
                    </div> : null}
                </div>;
            })}
            <div className="rm-prayer rm-witr">
                <div className="rm-prayer-main">
                    <div className="rm-prayer-name">
                        <span className="rm-title">الوتر</span>
                        <span className="rm-meta">بعد العشاء</span>
                    </div>
                    <span className="rm-prayer-time" />
                    <span className="rm-prayer-worth">{POINTS.witr} نقط</span>
                    <button
                        type="button"
                        className={read('witr') === '1' ? 'rm-sun is-on' : 'rm-sun'}
                        aria-pressed={read('witr') === '1'}
                        disabled={!owner}
                        onClick={() => write('witr', read('witr') === '1' ? '' : '1')}
                    >{read('witr') === '1' ? 'تم' : 'صلّيتها'}</button>
                </div>
            </div>
        </div>
        <div className="rm-prayer-foot">في الجامع: النهاردة {todayMosque} · الأسبوع {weekMosque}</div>
    </div>;
}

/* ---------- quran wird ---------- */

type QuranAyah = { s: number; a: number; t: string; b?: number };

/* The whole mushaf is 1.5 MB, and the page shows two pages a day. It is a
   separate chunk fetched once the page is idle, so it never delays the page. */
let QURAN_PAGES: QuranAyah[][] = [];
let QURAN_SURAHS: string[] = [];
let WIRD_PAGES = 604;
let KAHF_AYAHS: QuranAyah[] = [];
let quranLoading: Promise<unknown> | null = null;
const quranListeners = new Set<() => void>();

function loadQuran() {
    if (quranLoading) return quranLoading;
    quranLoading = import('./quran.json').then((mod) => {
        const data = ((mod as { default?: unknown }).default || mod) as { pages: QuranAyah[][]; surahs: string[] };
        QURAN_PAGES = data.pages || [];
        QURAN_SURAHS = data.surahs || [];
        WIRD_PAGES = QURAN_PAGES.length || 604;
        KAHF_AYAHS = QURAN_PAGES.flat().filter((ayah) => ayah.s === 18);
        quranListeners.forEach((notify) => notify());
    }).catch(() => {});
    return quranLoading;
}

function useQuranText() {
    const [, bump] = React.useState(0);
    React.useEffect(() => {
        const notify = () => bump((n) => n + 1);
        quranListeners.add(notify);
        /* A timer as well as an idle slot: a backgrounded tab never gets idle
           time, and the Quran text is needed the moment he opens that section. */
        const timer = window.setTimeout(() => { loadQuran(); }, 1200);
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(() => { loadQuran(); }, { timeout: 2500 }) : 0;
        return () => {
            quranListeners.delete(notify);
            window.clearTimeout(timer);
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel && handle) cancel(handle);
        };
    }, []);
}
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function arabicNumber(value: number) {
    return String(value).split('').map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit).join('');
}

function surahName(number: number) {
    return QURAN_SURAHS[number - 1] || '';
}

function WirdPageView({ page }: { page: number }) {
    const ayahs = QURAN_PAGES[page - 1] || [];
    const ranges: { s: number; from: number; to: number }[] = [];
    ayahs.forEach((ayah) => {
        const last = ranges[ranges.length - 1];
        if (last && last.s === ayah.s) last.to = ayah.a;
        else ranges.push({ s: ayah.s, from: ayah.a, to: ayah.a });
    });
    let previous = 0;
    return <div className="rm-wird-page">
        <div className="rm-wird-head">
            <span className="rm-wird-num">صفحة {page}</span>
            <span className="rm-card-meta">{ranges.map((range) => range.from === range.to
                ? `${surahName(range.s)} ${arabicNumber(range.from)}`
                : `${surahName(range.s)} ${arabicNumber(range.from)}–${arabicNumber(range.to)}`).join(' · ')}</span>
        </div>
        <div className="rm-wird-text">
            {ayahs.map((ayah, index) => {
                const start = ayah.s !== previous;
                previous = ayah.s;
                return <React.Fragment key={`${ayah.s}-${ayah.a}-${index}`}>
                    {start ? <span className="rm-wird-surah">{`سورة ${surahName(ayah.s)}`}</span> : null}
                    {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                    <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
                </React.Fragment>;
            })}
        </div>
    </div>;
}

function WirdCard({ wird, log, owner }: { wird: LiveItem[]; log: LiveItem[]; owner: boolean }) {
    const record = wird[0];
    const rawPage = Number(record ? record.page : NaN);
    const rawPer = Number(record ? record.per : NaN);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.min(WIRD_PAGES, Math.round(rawPage)) : 1;
    const per = Number.isFinite(rawPer) && rawPer >= 1 ? Math.min(10, Math.round(rawPer)) : 2;
    const today = dayKey(new Date());
    const doneToday = (record ? String(record.badge ?? '') : '').slice(0, 10) === today;
    const daysLeft = Math.max(0, Math.ceil((WIRD_PAGES - page + 1) / per));
    const [editing, setEditing] = React.useState(false);
    const [draftPage, setDraftPage] = React.useState(String(page));
    const [draftPer, setDraftPer] = React.useState(String(per));
    const save = (props: Record<string, unknown>) => {
        const target = edits('wird');
        if (!target) return;
        if (record) target.update(record.id, props);
        else target.add({ page, per, ...props });
    };
    const finish = () => {
        if (doneToday) return;
        const next = Math.min(WIRD_PAGES, page + per);
        save({ page: next, per, badge: today });
        const target = edits('wirdlog');
        if (!target) return;
        const existing = log.find((item) => (String(item.badge ?? '')).slice(0, 10) === today);
        if (existing) target.update(existing.id, { badge: today, page, per });
        else target.add({ badge: today, page, per });
    };
    const pages: number[] = [];
    for (let index = 0; index < per; index += 1) {
        const value = page + index;
        if (value <= WIRD_PAGES) pages.push(value);
    }
    return <div className="rm-card rm-wird">
        <div className="rm-card-head">
            <span className="rm-card-title">{`صفحة ${page} من ${WIRD_PAGES}`}</span>
            <span className="rm-card-meta">{`باقي ${daysLeft} يوم · ${POINTS.wird} نقط`}</span>
        </div>
        {pages.map((value, index) => <React.Fragment key={value}>
            {index > 0 ? <div className="rm-wird-break">{`نهاية صفحة ${value - 1}`}</div> : null}
            <WirdPageView page={value} />
        </React.Fragment>)}
        <div className="rm-actions">
            <button type="button" className={doneToday ? 'rm-save is-done' : 'rm-save'} onClick={finish} disabled={!owner || doneToday}>
                {doneToday ? 'خلصت الورد النهاردة' : 'خلصت الورد'}
            </button>
            <button type="button" className="rm-link" onClick={() => setEditing(!editing)} disabled={!owner}>
                {editing ? 'إلغاء' : 'تعديل الورد'}
            </button>
        </div>
        {editing ? <div className="rm-form">
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">صفحات في اليوم</span>
                    <input className="rm-input" inputMode="numeric" value={draftPer} onChange={(event) => setDraftPer(event.target.value)} />
                </label>
                <label className="rm-field">
                    <span className="rm-label">ابدأ من صفحة</span>
                    <input className="rm-input" inputMode="numeric" value={draftPage} onChange={(event) => setDraftPage(event.target.value)} />
                </label>
            </div>
            <div className="rm-actions">
                <button
                    type="button"
                    className="rm-save"
                    disabled={!owner}
                    onClick={() => {
                        const nextPer = Math.min(10, Math.max(1, Math.round(Number(draftPer) || 2)));
                        const nextPage = Math.min(WIRD_PAGES, Math.max(1, Math.round(Number(draftPage) || 1)));
                        save({ per: nextPer, page: nextPage });
                        setEditing(false);
                    }}
                >حفظ</button>
            </div>
        </div> : null}
    </div>;
}


/* ---------- one line journal ---------- */

function JournalCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const today = dayKey(new Date());
    const record = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [draft, setDraft] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
        setDraft(record ? String(record.title ?? '') : '');
    }, [record ? record.id : '', record ? String(record.title ?? '') : '']);
    const past = log
        .filter((item) => isDay(item.badge) && String(item.title ?? '').trim() !== '')
        .sort((a, b) => String(b.badge).localeCompare(String(a.badge)))
        .slice(0, 30);
    const save = () => {
        const text = draft.trim();
        if (!text) {
            setStatus('اكتب حاجة الأول');
            return;
        }
        const target = edits('journal');
        if (!target) {
            setStatus('الحفظ مش متاح هنا');
            return;
        }
        if (record) target.update(record.id, { title: text });
        else target.add({ badge: today, title: text });
        setStatus('اتحفظ');
    };
    return <div className="rm-card rm-journal">
        <div className="rm-card-head">
            <span className="rm-card-title">يوميات النهاردة</span>
            <span className="rm-card-meta">{record ? 'متحفظ · تعديله النهاردة بس' : 'اكتب اللي تحبه، كام سطر'}</span>
        </div>
        <textarea
            className="rm-input rm-journal-input"
            value={draft}
            rows={5}
            maxLength={1200}
            placeholder="إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك"
            onChange={(event) => { setDraft(event.target.value); setStatus(''); }}
            disabled={!owner}
        />
        <div className="rm-journal-row">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>احفظ</button>
            <span className="rm-card-meta">{`${draft.trim().length} حرف`}</span>
        </div>
        {status ? <span className="rm-status">{status}</span> : null}
        {past.length ? <div className="rm-journal-history">
            <button type="button" className="rm-link" onClick={() => setOpen(!open)} disabled={!owner}>
                {open ? 'اقفل السجل' : `آخر ${past.length} يوم`}
            </button>
            {open ? <div className="rm-journal-list">
                {past.map((item) => <div key={item.id} className="rm-journal-line">
                    <span className="rm-journal-date">{dayLabel(String(item.badge).slice(0, 10))}</span>
                    <span className="rm-journal-text">{String(item.title ?? '')}</span>
                </div>)}
            </div> : null}
        </div> : null}
    </div>;
}

/* ---------- weekly story image ---------- */

function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many;
}

function WeekStory({ lessons, gym, sessions, prayerlog, points, owner }: {
    lessons: { item: LiveItem }[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    points: Map<string, number>;
    owner: boolean;
}) {
    const [image, setImage] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const end = new Date();
    const start = shift(end, -6);
    const from = dayKey(start);
    const to = dayKey(end);
    const inside = (key: string) => key >= from && key <= to;
    const lessonsDone = lessons.filter(({ item }) => item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const activeDays = new Set<string>();
    lessons.forEach(({ item }) => { if (item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    gym.forEach((item) => { if (isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    sessions.forEach((item) => { if (isDay(item.badge) && minutesOf(item.detail) > 0 && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        if (FARD_KEYS.some((key) => String(item[key] ?? '') !== '')) activeDays.add(String(item.badge).slice(0, 10));
    });
    let mosque = 0;
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        mosque += FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
    });
    const gymSessions = gym.filter((item) => isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const minutes = sessions.reduce((sum, item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return sum;
        return sum + minutesOf(item.detail);
    }, 0);
    let earned = 0;
    points.forEach((value, key) => { if (inside(key)) earned += value; });
    const rows: { value: string; label: string }[] = [
        { value: String(lessonsDone), label: arabicCount(lessonsDone, 'درس إكسل', 'درسان إكسل', 'دروس إكسل', 'درس إكسل') },
        { value: String(activeDays.size), label: arabicCount(activeDays.size, 'يوم نشاط', 'يومان نشاط', 'أيام نشاط', 'يوم نشاط') },
        { value: String(mosque), label: arabicCount(mosque, 'صلاة في الجامع', 'صلاتان في الجامع', 'صلوات في الجامع', 'صلاة في الجامع') },
        { value: String(gymSessions), label: arabicCount(gymSessions, 'جلسة جيم', 'جلستان جيم', 'جلسات جيم', 'جلسة جيم') },
        { value: String(minutes), label: arabicCount(minutes, 'دقيقة مذاكرة', 'دقيقتان مذاكرة', 'دقائق مذاكرة', 'دقيقة مذاكرة') },
        { value: String(earned), label: arabicCount(earned, 'نقطة', 'نقطتان', 'نقاط', 'نقطة') },
    ];
    const range = `${dayLabel(from)} – ${dayLabel(to)}`;
    const draw = async () => {
        setBusy(true);
        setError('');
        try {
            const anyDoc = document as Document & { fonts?: { ready: Promise<unknown> } };
            if (anyDoc.fonts) await anyDoc.fonts.ready;
            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1920;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('no canvas');
            const ink = '#1B2124';
            const mint = '#35B98B';
            const mintDeep = '#12805F';
            const paper = '#F3F5F4';
            const slate = '#9FB0B3';
            ctx.fillStyle = ink;
            ctx.fillRect(0, 0, 1080, 1920);
            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.quadraticCurveTo(x + w, y, x + w, y + r);
                ctx.lineTo(x + w, y + h - r);
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                ctx.lineTo(x + r, y + h);
                ctx.quadraticCurveTo(x, y + h, x, y + h - r);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.closePath();
            };
            roundRect(96, 120, 140, 140, 36);
            ctx.fillStyle = mint;
            ctx.fill();
            ctx.fillStyle = ink;
            ctx.font = '600 62px "Plex Mono", "Plex Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('RM', 166, 216);
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            ctx.font = '500 46px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText(range, 984, 190);
            ctx.fillStyle = slate;
            ctx.font = '400 34px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText('آخر سبعة أيام', 984, 244);
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(96, 330);
            ctx.lineTo(984, 330);
            ctx.stroke();
            const columns = [984, 552];
            const rowTops = [470, 800, 1130];
            rows.forEach((row, index) => {
                const x = columns[index % 2];
                const y = rowTops[Math.floor(index / 2)];
                ctx.textAlign = 'right';
                ctx.fillStyle = index % 3 === 0 ? mint : mintDeep === mintDeep ? mint : mint;
                ctx.fillStyle = mint;
                ctx.font = '500 150px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText(row.value, x, y + 130);
                ctx.fillStyle = paper;
                ctx.font = '500 38px "Plex Figures", "Plex Arabic", sans-serif';
                ctx.fillText(row.label, x, y + 196);
            });
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.beginPath();
            ctx.moveTo(96, 1560);
            ctx.lineTo(984, 1560);
            ctx.stroke();
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            const signature = 'RABEA MAHMOUD';
            ctx.font = '500 52px "Plex Mono", "Plex Sans", monospace';
            if ('letterSpacing' in ctx) {
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '9px';
                ctx.fillText(signature, 990, 1686);
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
            } else {
                ctx.font = '500 38px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText('R A B E A   M A H M O U D', 984, 1686);
            }
            setImage(canvas.toDataURL('image/png'));
        } catch (err) {
            setError('مقدرتش أعمل الصورة على المتصفح ده');
        } finally {
            setBusy(false);
        }
    };
    return <div className="rm-card rm-story">
        <div className="rm-card-head">
            <span className="rm-card-title">صورة الأسبوع</span>
            <span className="rm-card-meta">{range}</span>
        </div>
        <p className="rm-story-note">الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.</p>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={draw} disabled={busy}>
                {busy ? 'بستعد...' : image ? 'اعملها تاني' : 'اعمل الصورة'}
            </button>
            {image ? <a className="rm-download" href={image} download={`rm-week-${to}.png`}>نزّل الصورة</a> : null}
        </div>
        {error ? <span className="rm-status">{error}</span> : null}
        {image ? <div className="rm-story-preview"><img src={image} alt="صورة الأسبوع" /></div> : null}
    </div>;
}


/* ---------- friday: surat al-kahf ---------- */


function KahfText() {
    let previous = 0;
    return <div className="rm-wird-text rm-kahf-text">
        {KAHF_AYAHS.map((ayah, index) => {
            const start = ayah.s !== previous;
            previous = ayah.s;
            return <React.Fragment key={`${ayah.a}-${index}`}>
                {start ? <span className="rm-wird-surah">{`سورة ${surahName(ayah.s)}`}</span> : null}
                {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
            </React.Fragment>;
        })}
    </div>;
}

function KahfCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const today = dayKey(new Date());
    const read = log.some((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [open, setOpen] = React.useState(false);
    const mark = () => {
        const target = edits('kahf');
        if (!target || read) return;
        target.add({ badge: today });
    };
    if (read) {
        return <div className="rm-card rm-kahf is-read">
            <div className="rm-card-head">
                <span className="rm-card-title">سورة الكهف</span>
                <span className="rm-card-meta">{`قرأتها · ${POINTS.kahf} نقط`}</span>
            </div>
        </div>;
    }
    return <div className="rm-card rm-kahf">
        <div className="rm-card-head">
            <span className="rm-card-title">سورة الكهف</span>
            <span className="rm-card-meta">{`${POINTS.kahf} نقط · الجمعة`}</span>
        </div>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={mark} disabled={!owner}>قرأتها</button>
            <button type="button" className="rm-link" onClick={() => setOpen(!open)}>
                {open ? 'اقفل السورة' : 'اقرأ السورة'}
            </button>
        </div>
        {open ? <KahfText /> : null}
    </div>;
}


/* ---------- azkar and the weekly family call ---------- */

function FamilyCard({ familylog, owner }: { familylog: LiveItem[]; owner: boolean }) {
    const today = dayKey(new Date());
    const weekStart = weekStartOf(new Date());
    const familyDone = familylog.some((item) => {
        const day = dayOf(item.badge);
        return !!day && day >= weekStart && day <= new Date();
    });
    const callFamily = () => {
        const target = edits('familylog');
        if (!target || familyDone) return;
        target.add({ badge: today, title: 'اتصل بأهلك' });
    };
    return <div className="rm-card rm-azkar">
        <div className="rm-list">
            {new Date().getDay() === 5 ? <div className={familyDone ? 'rm-row is-done' : 'rm-row'}>
                <button
                    type="button"
                    className={familyDone ? 'rm-chip is-done' : 'rm-chip'}
                    aria-pressed={familyDone}
                    disabled={!owner || familyDone}
                    onClick={callFamily}
                >{familyDone ? 'تم' : 'خلصت'}</button>
                <div className="rm-row-body">
                    <span className="rm-title">اتصل بأهلك</span>
                    <span className="rm-meta">{`مرة في الأسبوع · الجمعة · ${POINTS.family} نقط`}</span>
                </div>
            </div> : null}
        </div>
    </div>;
}

/* ---------- course queue ---------- */

const QUEUE_TRACKS = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

function QueueCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [track, setTrack] = React.useState('excel');
    const [draft, setDraft] = React.useState('');
    const list = React.useMemo(() => {
        return items
            .filter((item) => String(item.detail ?? '') === track)
            .map((item) => ({ item, order: Number(item.order) }))
            .sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0));
    }, [items, track]);
    const add = () => {
        const text = draft.trim();
        if (!text) return;
        const target = edits('queue');
        if (!target) return;
        const nextOrder = list.length ? Math.max(...list.map((entry) => (Number.isFinite(entry.order) ? entry.order : 0))) + 1 : 1;
        target.add({ title: text, detail: track, order: nextOrder });
        setDraft('');
    };
    const move = (index: number, direction: number) => {
        const target = edits('queue');
        if (!target) return;
        const other = list[index + direction];
        const current = list[index];
        if (!other || !current) return;
        const a = Number.isFinite(current.order) ? current.order : index + 1;
        const b = Number.isFinite(other.order) ? other.order : index + direction + 1;
        target.update(current.item.id, { order: b });
        target.update(other.item.id, { order: a });
    };
    const toggle = (entry: { item: LiveItem; order: number }) => {
        const target = edits('queue');
        if (!target) return;
        const done = entry.item.done === true;
        target.update(entry.item.id, { done: !done, badge: done ? null : dayKey(new Date()) });
    };
    const remove = (id: string) => {
        const target = edits('queue');
        if (target) target.remove(id);
    };
    return <div className="rm-card rm-queue">
        <div className="rm-track-chips">
            {QUEUE_TRACKS.map((row) => <button
                key={row.key}
                type="button"
                className={track === row.key ? 'rm-track-chip is-on' : 'rm-track-chip'}
                onClick={() => setTrack(row.key)}
            >{row.name}</button>)}
        </div>
        {list.length ? <div className="rm-list">
            {list.map((entry, index) => {
                const done = entry.item.done === true;
                return <div key={entry.item.id} className={done ? 'rm-row is-done rm-queue-row' : 'rm-row rm-queue-row'}>
                    <div className="rm-queue-actions">
                        <button type="button" className="rm-mini" onClick={() => move(index, -1)} disabled={!owner || index === 0} aria-label="فوق">↑</button>
                        <button type="button" className="rm-mini" onClick={() => move(index, 1)} disabled={!owner || index === list.length - 1} aria-label="تحت">↓</button>
                    </div>
                    <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} aria-pressed={done} disabled={!owner} onClick={() => toggle(entry)}>{done ? 'تم' : 'خلصت'}</button>
                    <div className="rm-row-body">
                        <span className="rm-title">{entry.item.title || ''}</span>
                    </div>
                    <button type="button" className="rm-mini rm-mini-del" onClick={() => remove(entry.item.id)} disabled={!owner} aria-label="امسح">×</button>
                </div>;
            })}
        </div> : <p className="rm-story-note">مفيش حاجة في الطابور هنا. ضيف اللي بعده.</p>}
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                placeholder="اللي بعده في المسار ده"
                onChange={(event) => setDraft(event.target.value)}
            />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
        </div>
    </div>;
}


/* ---------- weekly exam ---------- */

function WeeklyExam({ quiz, lessons, exam, owner }: { quiz: LiveItem[]; lessons: LiveItem[]; exam: LiveItem[]; owner: boolean }) {
    const weekKey = dayKey(weekStartOf(new Date()));
    const [picks, setPicks] = React.useState<Record<string, number>>({});
    const [submitted, setSubmitted] = React.useState(false);
    const weekAgo = shift(new Date(), -6);
    const recent = React.useMemo(() => {
        const ids = new Set(lessons
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        return quiz.filter((item) => ids.has(String(item.detail || '')));
    }, [quiz, lessons, weekAgo.getTime()]);
    const lessonCount = React.useMemo(() => new Set(recent.map((item) => String(item.detail))).size, [recent]);
    const questions = React.useMemo(() => {
        const score = (item: LiveItem) => {
            const text = `${item.id}${weekKey}`;
            let hash = 0;
            for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 1000003;
            return hash;
        };
        return [...recent].sort((a, b) => score(a) - score(b)).slice(0, 10);
    }, [recent, weekKey]);
    const record = exam.find((item) => String(item.title || '') === weekKey);
    const score = record ? firstNumber(record.detail) : 0;
    const total = record ? firstNumber(record.note) : 0;

    const submit = () => {
        const target = edits('exam');
        if (!target) return;
        const right = questions.filter((question) => picks[question.id] === question.answer).length;
        const props = { title: weekKey, detail: String(right), note: String(questions.length), badge: dayKey(new Date()) };
        if (record) target.update(record.id, props);
        else target.add(props);
        setSubmitted(true);
    };

    if (lessonCount < 4) {
        return <div className="rm-card">
            <p className="rm-story-note">{`الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${lessonCount}، والأسئلة لسه بتتكتب لبقية الدروس.`}</p>
        </div>;
    }
    return <div className="rm-card rm-exam">
        <div className="rm-card-head">
            <span className="rm-card-title">{record ? `نتيجتك: ${score} من ${total}` : `امتحان الأسبوع · ${questions.length} سؤال`}</span>
            <span className="rm-card-meta">{`${POINTS.exam} نقطة لو عديت`}</span>
        </div>
        {record && !submitted ? <p className="rm-story-note">{score >= Math.ceil(total * 0.7) ? 'عدّيت الأسبوع ده.' : 'لسه محتاج ٧ صح من ١٠. جرّب تاني.'}</p> : null}
        {!record || submitted ? <div className="rm-exam-body">
            {questions.map((question, index) => {
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{`${index + 1}. ${question.title || ''}`}</span>
                    <div className="rm-opts">
                        {opts.map((opt, optIndex) => {
                            const chosen = picks[question.id] === optIndex;
                            return <button
                                key={optIndex}
                                type="button"
                                className={chosen ? 'rm-opt is-right' : 'rm-opt'}
                                disabled={!owner}
                                onClick={() => setPicks({ ...picks, [question.id]: optIndex })}
                            >{opt}</button>;
                        })}
                    </div>
                </div>;
            })}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={submit} disabled={!owner || Object.keys(picks).length < questions.length}>سلّم الامتحان</button>
                <span className="rm-card-meta">{`${Object.keys(picks).length} من ${questions.length}`}</span>
            </div>
        </div> : null}
    </div>;
}

/* ---------- pages ---------- */

function SubHead({ title, meta }: { title: string; meta?: string }) {
    return <div className="rm-subhead">
        <span className="rm-subhead-title">{title}</span>
        {meta ? <span className="rm-subhead-meta">{meta}</span> : null}
    </div>;
}

const SECTIONS = [
    { to: '/religion', label: 'أذكاري' },
    { to: '/study', label: 'Study' },
    { to: '/english', label: 'English' },
    { to: '/gym', label: 'Gym' }
];

/* The hero at the top of النهاردة: a glossy black robot with a chrome helmet,
   hovering above a mint light. It is drawn here in SVG rather than pulled from
   a 3D scene: the Spline scene from the reference is 1.3 MB plus a 2.4 MB
   runtime that needs its whole wasm build served beside it, which would cost a
   phone more than the whole rest of this page. The rig leans toward the
   pointer, floats while it rests, and drops in once when the page opens. */
function HeroRobot({ full = false }: { full?: boolean } = {}) {
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const [is3d, setIs3d] = React.useState(false);

    /* The real scene: the Spline runtime and the scene file are served from this
       same site, so nothing is imported from another origin. It loads after the
       page is idle, so nothing waits on it. There is no drawn stand-in any more:
       the panel holds the greeting and the scene fades in over it. */
    React.useEffect(() => {
        if (typeof window === 'undefined') return;
        let alive = true;
        const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || './';
        const start = () => {
            const runtimeUrl = new URL(base + 'spline/runtime.standalone.webgl.js', window.location.href).href;
            const sceneUrl = new URL(base + 'spline/scene.splinecode', window.location.href).href;
            import(/* @vite-ignore */ runtimeUrl)
                .then(async (mod: { Application: new (canvas: HTMLCanvasElement) => { load: (url: string) => Promise<unknown> } }) => {
                    const canvas = canvasRef.current;
                    if (!alive || !canvas) return;
                    const app = new mod.Application(canvas);
                    await app.load(sceneUrl);
                    if (!alive) return;
                    window.dispatchEvent(new Event('resize'));
                    setIs3d(true);
                })
                .catch(() => {
                    /* anything unexpected leaves the drawn robot in place */
                });
        };
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(start, { timeout: 2500 }) : window.setTimeout(start, 900);
        return () => {
            alive = false;
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel) cancel(handle);
            else window.clearTimeout(handle);
        };
    }, []);


    return <section className={(is3d ? "rm-hero is-3d" : "rm-hero") + (full ? " rm-hero-full" : "")} aria-label="أهلاً">
        <p className="rm-hero-hi" dir="ltr">Hi Rabe3</p>
        <div className="rm-hero-stage">
            <div className="rm-hero-3d" aria-hidden="true">
                <canvas className="rm-hero-canvas" ref={canvasRef} />
            </div>
        </div>
    </section>;
}

/* One sticky bar for the whole site: the chips he needs on the left, the way
   home on the other side. The chips scroll sideways inside it, so a narrow
   phone never squeezes them or pushes the home control out of reach. */
function StickyBar({ children, label }: { children: React.ReactNode; label: string }) {
    return <div className="rm-sticky-bar">
        <nav className="rm-sticky-chips" aria-label={label}>{children}</nav>
        <NavLink to="/" end className="rm-home-chip">الرئيسية</NavLink>
    </div>;
}

/* The landing page: the greeting and the robot, then one card per section, so
   everything he keeps is one tap from the root. */
const HOME_CARDS = [
    { to: '/today', label: 'النهاردة', note: 'نقط اليوم، يومياتك، وسلسلتك' },
    { to: '/tracks', label: 'مساراتي', note: 'إكسل وإنجليزي وجيم، وهدف الشهر' },
    { to: '/study', label: 'Study', note: 'Marketing و University و Data Analysis و Programming' },
    { to: '/points', label: 'نقطي', note: 'إجمالي النقط، وأيام ورا بعض' },
    { to: '/religion', label: 'أذكاري', note: 'الفروض والسنن، الأذكار، وورد القرآن' },
    { to: '/english', label: 'English', note: '5 جمل + فويس نوت كل يوم' },
    { to: '/gym', label: 'Gym', note: 'تمرين النهاردة وسجل التمارين' }
];

function HomePage() {
    return <>
        <SectionNav sticky />
        <Header title="الرئيسية" fact="7 أقسام" intro="كل حاجة في مكان واحد. دوس على القسم اللي عايزه." />
        <div className="rm-home-grid">
            {HOME_CARDS.map((card) => <NavLink key={card.to} to={card.to} className="rm-home-card">
                <span className="rm-home-card-title">{card.label}</span>
                <span className="rm-home-card-note">{card.note}</span>
            </NavLink>)}
        </div>
    </>;
}

function SectionNav({ sticky = false }: { sticky?: boolean } = {}) {
    if (sticky) {
        return <StickyBar label="أقسام الموقع">
            <NavLink to="/time">Study Time</NavLink>
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to}>{section.label}</NavLink>)}
        </StickyBar>;
    }
    return <div className="rm-navs">
        <nav className="rm-jump rm-jump-top" aria-label="Study Time">
            <NavLink to="/time">Study Time</NavLink>
        </nav>
        <nav className="rm-jump" aria-label="أقسام النهاردة">
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to}>{section.label}</NavLink>)}
        </nav>
    </div>;
}

function TodayPage({ today, streak, owner, total, gym, sessions, cells, prayerlog, journal, allLessons, points, perDay, excel, english, studytime, queue, planLessons }: {
    today: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
    total: number;
    gym: LiveItem[];
    sessions: LiveItem[];
    cells: { key: string; level: number; future: boolean }[];
    prayerlog: LiveItem[];
    journal: LiveItem[];
    allLessons: { item: LiveItem }[];
    points: { earned: number; possible: number; total: number };
    perDay: Map<string, number>;
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    planLessons: { item: LiveItem }[];
}) {
    const earned = today.filter((item) => item.done === true).reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const possible = today.reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const countedEarned = useCountUp(earned);
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="النهاردة" fact={TODAY_LABEL.format(new Date())} intro="نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته." />
            <LoopMark className="rm-fig-spot" />
        </div>
        <PointsStrip earned={points.earned} possible={points.possible} />
        <AssistantCard excel={excel} english={english} gym={gym} studytime={studytime} queue={queue} streak={streak} points={points} planLessons={planLessons} />
        <JournalCard log={journal} owner={owner} />
        <StreakCard {...streak} />
        <Heatmap cells={cells} />
        <WeekStory lessons={allLessons} gym={gym} sessions={sessions} prayerlog={prayerlog} points={perDay} owner={owner} />
        {today.length ? <Group label={`${countedEarned} من ${possible} نقطة`} heading="مهام اليوم">
            <div className="rm-list rm-anim">
                {today.map((item) => <DoneRow key={item.id} collection="today" item={item} owner={owner} />)}
            </div>
        </Group> : null}
        <Caption>الإجمالي: {total} نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.</Caption>
    </>;
}

/* ---------- morning and evening adhkar ---------- */

type Dhikr = { id: string; text: string; count: number };
const ADHKAR = ADHKAR_DATA as { morning: Dhikr[]; evening: Dhikr[] };

function AdhkarCard({ items, log, owner, slot, slotKey, title, window }: { items: LiveItem[]; log: LiveItem[]; owner: boolean; slot: 'morning' | 'evening'; slotKey: string; title: string; window: string }) {
    const [shown, setShown] = React.useState(false);
    const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
    const [optimistic, setOptimistic] = React.useState<Record<string, number>>({});
    const ids = React.useRef<Record<string, string>>({});
    const pending = React.useRef<Record<string, number>>({});
    const timers = React.useRef<Record<string, number>>({});
    const today = dayKey(new Date());

    const stored = React.useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((item) => {
            if ((item.badge || '').slice(0, 10) !== today) return;
            const key = item.title || '';
            map[key] = firstNumber(item.detail);
            ids.current[key] = item.id;
        });
        return map;
    }, [items, today]);

    const countOf = (key: string) => (optimistic[key] !== undefined ? optimistic[key] : (stored[key] || 0));

    const write = (key: string, value: number) => {
        const target = edits('adhkar');
        if (!target) return;
        const id = ids.current[key];
        if (id) target.update(id, { detail: String(value), badge: today });
        else {
            const created = target.add({ title: key, badge: today, detail: String(value) });
            if (created) ids.current[key] = created;
        }
    };

    const flush = (key: string) => {
        const value = pending.current[key];
        if (value === undefined) return;
        delete pending.current[key];
        write(key, value);
    };

    React.useEffect(() => () => {
        Object.keys(pending.current).forEach((key) => {
            const value = pending.current[key];
            if (value === undefined) return;
            write(key, value);
        });
    }, []);

    const list = ADHKAR[slot];
    const doneCount = list.filter((dhikr) => countOf(`${slot}:${dhikr.id}`) >= dhikr.count).length;

    const logRecord = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const azkarDone = logRecord ? String(logRecord[slotKey] ?? '') === '1' : false;
    const toggleAzkar = () => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [slotKey]: azkarDone ? null : '1' };
        if (logRecord) target.update(logRecord.id, props);
        else target.add(props);
    };
    const doneFooter = <div className="rm-dh-done">
        <button
            type="button"
            className={azkarDone ? 'rm-chip is-done' : 'rm-chip'}
            aria-pressed={azkarDone}
            disabled={!owner}
            onClick={toggleAzkar}
        >{azkarDone ? 'تم' : 'خلصت'}</button>
        <span className="rm-dh-points">{`${POINTS.azkar} نقط`}</span>
    </div>;

    const tap = (dhikr: Dhikr) => {
        if (!owner) return;
        const key = `${slot}:${dhikr.id}`;
        const next = Math.min(dhikr.count, countOf(key) + 1);
        setOptimistic((prev) => ({ ...prev, [key]: next }));
        pending.current[key] = next;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        timers.current[key] = window.setTimeout(() => flush(key), 700);
    };

    const reset = (dhikr: Dhikr) => {
        const key = `${slot}:${dhikr.id}`;
        setOptimistic((prev) => ({ ...prev, [key]: 0 }));
        pending.current[key] = 0;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        flush(key);
    };

    if (!shown) {
        return <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{title}</span>
                <span className="rm-card-meta">{`${doneCount} من ${list.length}`}</span>
            </div>
            <p className="rm-dh-window">{window}</p>
            <div className="rm-add-row">
                <button type="button" className="rm-add" onClick={() => setShown(true)}>افتح الأذكار</button>
            </div>
            {doneFooter}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{`${doneCount} من ${list.length}`}</span>
        </div>
        <p className="rm-dh-window">{window}</p>
        <div className="rm-dhikr-list">
            {list.map((dhikr) => {
                const key = `${slot}:${dhikr.id}`;
                const count = countOf(key);
                const done = count >= dhikr.count;
                const long = dhikr.text.length > 230;
                const isOpen = expanded[key] === true;
                return <div className={done ? 'rm-dhikr is-done' : 'rm-dhikr'} key={key}>
                    <p className={long && !isOpen ? 'rm-dhikr-text is-clamped' : 'rm-dhikr-text'}>{dhikr.text}</p>
                    {long ? <button type="button" className="rm-dhikr-more" onClick={() => setExpanded((prev) => ({ ...prev, [key]: !isOpen }))}>
                        {isOpen ? 'اقفل' : 'اقرأ الباقي'}
                    </button> : null}
                    <div className="rm-dhikr-foot">
                        <button type="button" className={done ? 'rm-dhikr-btn is-done' : 'rm-dhikr-btn'} onClick={() => tap(dhikr)} disabled={!owner}>
                            {done ? 'تم' : dhikr.count > 1 ? `${count} من ${dhikr.count}` : 'قلتها'}
                        </button>
                        {count > 0 && owner ? <button type="button" className="rm-del" onClick={() => reset(dhikr)} aria-label="ابدأ من الأول">↺</button> : null}
                    </div>
                </div>;
            })}
        </div>
        <div className="rm-add-row">
            <button type="button" className="rm-add" onClick={() => setShown(false)}>اقفل الأذكار</button>
        </div>
        {doneFooter}
    </div>;
}

function ReligionPage({ owner, prayerlog, familylog, wird, wirdlog, kahflog, adhkar }: {
    owner: boolean;
    prayerlog: LiveItem[];
    familylog: LiveItem[];
    wird: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    adhkar: LiveItem[];
}) {
    const per = Math.min(10, Math.max(1, Math.round(Number(wird[0] ? wird[0].per : NaN) || 2)));
    const friday = new Date().getDay() === 5;
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="أذكاري" fact="5 فروض + السنن · الأذكار · الورد" intro="الفروض والسنن، الأذكار، وورد القرآن." />
            <SectionMark name="moon-stars" color="#2F8C77" className="rm-fig-spot" />
        </div>
        <SubHead title="الصلوات" meta="5 فروض + السنن" />
        <PrayersCard log={prayerlog} owner={owner} />
        <SubHead title="الأذكار" meta={`${POINTS.azkar} نقط لكل واحد`} />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="morning" slotKey="azkar-am" title="أذكار الصباح" window="من بعد الفجر لحد طلوع الشمس" />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="evening" slotKey="azkar-pm" title="أذكار المساء" window="من بعد العصر لحد غروب الشمس" />
        {friday ? <FamilyCard familylog={familylog} owner={owner} /> : null}
        <SubHead title="ورد القرآن" meta={`${per} صفحة في اليوم`} />
        <WirdCard wird={wird} log={wirdlog} owner={owner} />
        {friday ? <>
            <SubHead title="سورة الكهف" meta="الجمعة" />
            <KahfCard log={kahflog} owner={owner} />
        </> : null}
    </>;
}

const STUDY_VIEWS = [
    { to: '/study', label: 'Marketing', end: true },
    { to: '/study/university', label: 'University', end: false },
    { to: '/study/data-analysis', label: 'Data Analysis', end: false },
    { to: '/study/programming', label: 'Programming', end: false }
];

/* مساراتي is gone and its five places moved to /study/data-analysis. Anyone
   still holding the old link lands there instead of on a blank page. */
function RedirectTo({ to }: { to: string }) {
    React.useEffect(() => {
        window.location.hash = to;
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [to]);
    return null;
}

function StudyNav({ sticky = false }: { sticky?: boolean } = {}) {
    if (sticky) {
        return <StickyBar label="أقسام Study">
            {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end}>{view.label}</NavLink>)}
        </StickyBar>;
    }
    return <nav className="rm-jump rm-jump-sub rm-jump-four" aria-label="أقسام Study">
        {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end}>{view.label}</NavLink>)}
    </nav>;
}

function UniversityCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [title, setTitle] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم المادة الأول'); return; }
        const target = edits('university');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name });
        setTitle('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits('university');
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">لسه مفيش حاجة هنا</span>
            <p className="rm-empty">ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.</p>
            <div className="rm-add-row">
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="اسم المادة أو المحاضرة" />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
            </div>
            {status ? <span className="rm-status">{status}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">مواد الجامعة</span>
            <span className="rm-card-meta">{`${done} من ${items.length}`}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection="university" item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="ضيف مادة أو محاضرة" />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
        </div>
        {status ? <span className="rm-status">{status}</span> : null}
    </div>;
}

function UniversityPage({ owner, items }: { owner: boolean; items: LiveItem[] }) {
    const done = items.filter((item) => item.done === true).length;
    return <>
        <SectionNav />
        <StudyNav sticky />
        <div className="rm-spot-wrap">
            <Header title="University" fact={items.length ? `${done} من ${items.length}` : 'لسه فاضي'} intro="موادك ومحاضراتك وتسكات الجامعة." />
            <SectionMark name="graduation-cap" color="#7A62C4" className="rm-fig-spot rm-fig-low" />
        </div>
        <UniversityCard items={items} owner={owner} />
    </>;
}

function SubjectCard({ collection, items, owner, title, placeholder, emptyTitle, emptyText }: {
    collection: string;
    items: LiveItem[];
    owner: boolean;
    title: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
}) {
    const [name, setName] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const value = name.trim();
        if (!value) { setStatus('اكتب الاسم الأول'); return; }
        const target = edits(collection);
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: value });
        setName('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits(collection);
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">{emptyTitle}</span>
            <p className="rm-empty">{emptyText}</p>
            <div className="rm-add-row">
                <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
            </div>
            {status ? <span className="rm-status">{status}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{`${done} من ${items.length}`}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection={collection} item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label="امسح">✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>ضيف</button>
        </div>
        {status ? <span className="rm-status">{status}</span> : null}
    </div>;
}

function SubjectPage({ owner, items, collection, title, intro, placeholder, emptyTitle, emptyText, mark, markColor }: {
    owner: boolean;
    items: LiveItem[];
    collection: string;
    title: string;
    intro: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
    mark: SectionIconName;
    markColor: string;
}) {
    const done = items.filter((item) => item.done === true).length;
    return <>
        <SectionNav />
        <StudyNav sticky />
        <div className="rm-spot-wrap">
            <Header title={title} fact={items.length ? `${done} من ${items.length}` : 'لسه فاضي'} intro={intro} />
            <SectionMark name={mark} color={markColor} className="rm-fig-spot rm-fig-low" />
        </div>
        <SubjectCard collection={collection} items={items} owner={owner} title={title} placeholder={placeholder} emptyTitle={emptyTitle} emptyText={emptyText} />
    </>;
}

function EnglishPage({ owner, english, plan }: {
    owner: boolean;
    english: LiveItem[];
    plan: LiveItem[];
}) {
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const englishToday = english.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = englishToday.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    return <>
        <SectionNav sticky />
        <Header title="English" fact={sentences.length ? `${doneSentences} من ${sentences.length} جمل` : '5 جمل + فويس نوت'} intro="خمس جمل كل يوم، والفويس نوت بتاعك." />
        <SubHead title="الجمل والصوت" meta="5 جمل + فويس نوت كل يوم" />
        <div className="rm-list">
            <PlanRow
                kind="english"
                label="5 جمل إنجليزي"
                meta={sentences.length ? `${doneSentences} من ${sentences.length} جملة مسجلة` : 'لسه مفيش جمل مسجلة النهاردة'}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
        </div>
        <EnglishDay day={day} items={englishToday} owner={owner} />
    </>;
}

/* His five-day workout, exactly as the plan he sent: the same day names, the
   same exercise order, and the same numbers. Nothing here is filled in by the
   page; a weight that was never logged stays "مفيش سجل". */
type WorkoutExercise = { name: string; warmup: string; work: string; rest: string; last: string };
type WorkoutDay = { id: string; title: string; note: string; exercises: WorkoutExercise[] };

const WORKOUT_DAYS: WorkoutDay[] = [
    {
        id: 'day-1', title: 'اليوم الأول: ظهر وبايسبس', note: 'Day 1 / Back & Biceps',
        exercises: [
            { name: 'Cable y raises', warmup: '2', work: '3 × 8-12', rest: '2-3', last: '2 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Kelso shrugs', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'T bar machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'SA cable lat row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '5 بلاطات' },
            { name: 'Vertical shrugs', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Cable reverse curl', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-2', title: 'اليوم التاني: صدر ودراعات', note: 'Day 2 / Chest & Arms',
        exercises: [
            { name: 'Low incline DB press', warmup: '2', work: '2 × 5-10', rest: '2-3', last: '20 كجم' },
            { name: 'High incline smith press', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Flat chest press machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '20 كجم' },
            { name: 'Biceps bayesian curl', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '4 بلاطات' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'DB incline curl', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope overhead extension', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Decline fly machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 بلاطات' }
        ]
    },
    {
        id: 'day-3', title: 'اليوم التالت: رجل', note: 'Day 3 / Legs',
        exercises: [
            { name: 'Kelso shrugs', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'Cable lat pullover', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'Seated leg curl', warmup: '1', work: '3 × 6-10', rest: '2-3', last: '7 بلاطات' },
            { name: 'Leg press machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '60 كجم' },
            { name: 'Adductors machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 10-12', rest: '1.5-2', last: '30 كجم' },
            { name: 'Lateral raises machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-4', title: 'اليوم الرابع: علوي', note: 'Day 4 / Upper',
        exercises: [
            { name: 'T bar machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'Chest fly machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '11 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '2', work: '1 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Smith high incline press', warmup: '1', work: '1 × 6-10', rest: '2-3', last: '25 كجم' },
            { name: 'Close grip seated row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Lateral raises machine', warmup: '1', work: '3 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'DB preacher curl', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '8 بلاطات' }
        ]
    },
    {
        id: 'day-5', title: 'اليوم الخامس: رجل كامل', note: 'Day 5 / Full Legs',
        exercises: [
            { name: 'Seated leg curl', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '7 بلاطات' },
            { name: 'Hack squat machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Leg extension machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Adductors machine', warmup: '1', work: '2 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith hip thrust', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'DB wrist flexion', warmup: '1', work: '2 × 10-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 8-12', rest: '1.5-2', last: '30 كجم' }
        ]
    }
];

const WORKOUT_TOTAL = WORKOUT_DAYS.reduce((sum, day) => sum + day.exercises.length, 0);

/* One day of the plan: the day's name, then its exercises in order, each with
   the warm-up sets kept apart from the working sets. */
function WorkoutDayCard({ day }: { day: WorkoutDay }) {
    const [open, toggle] = usePlaceOpen(`gym-${day.id}`, day.id === 'day-1');
    return <div className="rm-day">
        <button type="button" className="rm-day-head" aria-expanded={open} aria-controls={`gym-${day.id}`} onClick={toggle}>
            <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="rm-day-titles">
                <span className="rm-day-title">{day.title}</span>
                <span className="rm-day-note" lang="en" dir="ltr">{day.note}</span>
            </span>
            <span className="rm-collapse-count">{day.exercises.length}</span>
        </button>
        <div className="rm-day-body" id={`gym-${day.id}`} hidden={!open}>
            {day.exercises.map((exercise, index) => <div key={exercise.name} className="rm-ex">
                <span className="rm-ex-name"><bdi>{index + 1}. {exercise.name}</bdi></span>
                <span className="rm-ex-tags">
                    <span className="rm-ex-tag">تسخين <bdi dir="ltr">{exercise.warmup}</bdi></span>
                    <span className="rm-ex-tag">شغل <bdi dir="ltr">{exercise.work}</bdi></span>
                    <span className="rm-ex-tag">راحة <bdi dir="ltr">{exercise.rest}</bdi> د</span>
                    <span className="rm-ex-tag rm-ex-tag-last">آخر وزن {exercise.last}</span>
                </span>
            </div>)}
        </div>
    </div>;
}

function GymPage({ owner, gym, plan }: {
    owner: boolean;
    gym: LiveItem[];
    plan: LiveItem[];
}) {
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="Gym" fact={gymToday ? 'يوم تمرين' : 'يوم راحة'} intro={gymToday ? 'تمرين النهاردة وسجل التمارين.' : undefined} />
            <SectionMark name="barbell" color="#D2703F" className="rm-fig-spot" />
        </div>
        {gymToday ? <>
            <SubHead title="تمرين النهاردة" meta="سجّل التمارين بالأرقام" />
            <div className="rm-list">
                <PlanRow
                    kind="gym"
                    label="الجيم النهاردة"
                    meta="عدّ التمرين لما تخلصه"
                    points={POINTS.gym}
                    existing={todayPlan.find((item) => item.badge === 'gym')}
                    owner={owner}
                />
            </div>
            <GymLog items={gym} owner={owner} />
        </> : <p className="rm-story-note">النهاردة يوم راحة، مفيش تمرين في الخطة.</p>}

        <SubHead title="جدول التمرين" meta={`${WORKOUT_DAYS.length} أيام · ${WORKOUT_TOTAL} تمرين`} />
        <Group label="الجدول كامل · 5 أيام" heading="جدول التمرين الكامل">
            <Caption>الأوزان دي آخر أوزان مسجّلة لمحمد، استخدمها كنقطة بداية وعدّلها على نفسك. بلاطة يعني بلاطة الاستاك في الجهاز. مفيش سجل يعني التمرين ده لسه ما اتسجلش فيه وزن.</Caption>
            <Caption>سيب في التانك تكرار واحد أو صفر (<bdi dir="ltr">RIR 0-1</bdi>)، والإيقاع ثانية لثانية.</Caption>
            <div className="rm-list rm-anim">
                {WORKOUT_DAYS.map((day) => <WorkoutDayCard key={day.id} day={day} />)}
            </div>
        </Group>
    </>;
}

const TRACK_PLACES = [
    { id: 'place-excel', label: 'Excel' },
    { id: 'place-pbi', label: 'Power BI' },
    { id: 'place-tableau', label: 'Tableau' },
    { id: 'place-sql', label: 'SQL' },
    { id: 'place-python', label: 'Python' },
];

/* One row of chips that jumps to each place inside داتا أناليسيس. Buttons, not
   hash links, because the page routes on the hash. */
function PlaceJumps({ sticky = false }: { sticky?: boolean } = {}) {
    const jump = (id: string) => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const chips = TRACK_PLACES.map((place) => <button key={place.id} type="button" onClick={() => jump(place.id)}>{place.label}</button>);
    if (sticky) return <StickyBar label="أماكن المسار">{chips}</StickyBar>;
    return <div className="rm-place-jumps" role="navigation" aria-label="أماكن المسار">{chips}</div>;
}

/* The five places of the data analysis track: Excel with its lessons, then
   Power BI, Tableau, SQL and Python. مساراتي was removed, so this page is the
   one place they live. */
/* Each place remembers whether its lessons are open, so the page comes back the
   way he left it. Kept in this browser, next to the lesson marks. */
function usePlaceOpen(key: string, fallback = true) {
    const storageKey = `rabea-place-${key}`;
    const [open, setOpen] = React.useState<boolean>(() => {
        try {
            const saved = window.localStorage.getItem(storageKey);
            return saved === null ? fallback : saved === '1';
        } catch (error) {
            return fallback;
        }
    });
    const toggle = React.useCallback(() => {
        setOpen((current) => {
            const next = !current;
            try {
                window.localStorage.setItem(storageKey, next ? '1' : '0');
            } catch (error) {
                /* the list still opens and closes without saving */
            }
            return next;
        });
    }, [storageKey]);
    return [open, toggle] as const;
}

function DataAnalysisPage({ excel, quiz, answers, owner }: {
    excel: ReturnType<typeof useExcel>;
    quiz: LiveItem[];
    answers: LiveItem[];
    owner: boolean;
}) {
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const [excelOpen, toggleExcel] = usePlaceOpen('excel');
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);

    return <>
        <SectionNav />
        <StudyNav />
        <div className="rm-spot-wrap">
            <Header title="Data Analysis" fact="5 أماكن" intro="خمس أماكن، وكل مكان له كورساته لوحده." />
            <SectionMark name="chart-line" color="#4B7BB5" className="rm-fig-spot" />
        </div>

        <PlaceJumps sticky />
        <Group label="المسار كله · 5 أماكن">
            <Paragraph>
                المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده: <bdi>Excel</bdi> ثم <bdi>Power BI</bdi> ثم <bdi>Tableau</bdi> (اختياري) ثم <bdi>SQL</bdi> ثم <bdi>Python</bdi>.
            </Paragraph>
            <Caption>Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.</Caption>
        </Group>

        <div id="place-excel" className="rm-anchor" />
        <Group label="1 · فيه كورس كامل" heading="Excel">
            <Paragraph>
                الحلقات والمدة من صفحة الكورس على <bdi>Tera Courses</bdi>، والترتيب زي بلاي ليست يوتيوب. <TextLink href="https://www.youtube.com/playlist?list=PLXlHqMRg9lAYiiutr-Ou0J1uU20T-5a4-">افتح البلاي ليست</TextLink>
            </Paragraph>
            <Caption>4 دروس في اليوم تخلص الكورس في 17 يوم. دوس "خلصت" على الدرس اللي خلصته.</Caption>
            <Caption>{`PDF الدروس: ${lessonsWithPdf} من ${excel.total} متسجلين، والباقي لسه ناقص.`}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={excelOpen}
                aria-controls="place-excel-lessons"
                onClick={toggleExcel}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{excel.total}</span>
            </button>
        </Group>
        <div id="place-excel-lessons" className="rm-place-lessons" hidden={!excelOpen}>
        {CHAPTERS.map((chapter, index) => {
            const items = excel.groups[index];
            const total = items.length || chapter.count;
            const pdfCount = items.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
            return <Group key={chapter.id} label={`${countDone(items)} من ${total} · ${chapter.minutes} دقيقة · PDF ${pdfCount} من ${total}`} heading={chapter.name}>
                <div className="rm-list rm-anim">
                    {items.map((item) => <DoneRow key={item.id} collection={chapter.id} item={item} owner={owner} pdfSlot>
                        <Quiz lessonId={item.id} questions={quizByLesson.get(item.id) || []} answers={answers} owner={owner} />
                    </DoneRow>)}
                </div>
            </Group>;
        })}
        </div>

        <div id="place-pbi" className="rm-anchor" />
        <Group label="2 · لسه ما بدأتش" heading="Power BI">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات Power BI</span>
                <p className="rm-empty">الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.</p>
            </div>
        </Group>

        <div id="place-tableau" className="rm-anchor" />
        <Group label="3 · اختياري" heading="Tableau">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات Tableau · اختياري</span>
                <p className="rm-empty">مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.</p>
            </div>
        </Group>

        <div id="place-sql" className="rm-anchor" />
        <Group label="4 · لسه ما بدأتش" heading="SQL">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات SQL</span>
                <p className="rm-empty">الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.</p>
            </div>
        </Group>

        <div id="place-python" className="rm-anchor" />
        <Group label="5 · لسه ما بدأتش" heading="Python">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">مكان كورسات Python</span>
                <p className="rm-empty">الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.</p>
            </div>
        </Group>
    </>;
}

function TracksPage({ excel, english, gym, review, points, plan, sessions, quiz, answers, targets, resources, queue, exam, streak, owner }: {
    excel: ReturnType<typeof useExcel>;
    english: LiveItem[];
    gym: LiveItem[];
    review: LiveItem[];
    points: LiveItem[];
    plan: LiveItem[];
    sessions: LiveItem[];
    quiz: LiveItem[];
    answers: LiveItem[];
    targets: LiveItem[];
    resources: LiveItem[];
    queue: LiveItem[];
    project: LiveItem[];
    exam: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
}) {
    const englishDays = [...new Set(english.map((item) => (item.detail || '').slice(0, 10)).filter(isDay))].sort().reverse();
    const todayKey = dayKey(new Date());
    const days = englishDays.includes(todayKey) ? englishDays.slice(0, 3) : [todayKey, ...englishDays.slice(0, 2)];
    const weekStart = weekStartOf(new Date());
    const weekKey = dayKey(weekStart);
    const inWeek = (value?: string) => {
        const day = dayOf(value);
        return !!day && day >= weekStart && day <= new Date();
    };
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const lessonsThisWeek = excel.items.filter((item) => item.done === true && inWeek(item.badge)).length;
    const gymThisWeek = gym.filter((item) => inWeek(item.badge)).length;
    const activeThisWeek = [...useActiveDays(excel.items, gym, english, plan)].filter((key) => inWeek(key)).length;
    const pointsTotal = firstNumber(points.find((item) => item.id === 'p-total')?.detail);
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);
    const sessionStats = useSessionStats(sessions);
    const minutes = (track: string) => ({
        minutesToday: sessionStats.todayByTrack.get(track) || 0,
        minutesWeek: sessionStats.weekByTrack.get(track) || 0,
    });
    const targetValues: Record<string, number> = { excel: excel.done, english: englishDays.length, gym: gym.length };

    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="مساراتي" fact="3 مسارات" intro="فين واصل في كل مسار، وإيه اللي بعده." />
            <SectionMark name="path" color="#3F7CC4" className="rm-fig-spot" />
        </div>
        <Group label="من فوق لتحت">
            <div className="rm-tracks">
                <Track
                    main
                    name="Excel"
                    value={`${excel.done} من ${excel.total}`}
                    share={excel.done / excel.total}
                    note={excel.nextTitle ? `الجاي: الحلقة ${excel.nextNumber} — ${excel.nextTitle}` : `الجاي: الحلقة ${excel.nextNumber}`}
                    extra={<TrackTimer track="excel" sessions={sessions} owner={owner} {...minutes('excel')} />}
                />
                <Track
                    name="إنجليزي"
                    value={englishDays.length ? `${englishDays.length} يوم` : 'عادة يومية'}
                    note={englishDays.length ? `آخر يوم: ${dayLabel(englishDays[0])}` : 'الجاي: 5 جمل النهاردة'}
                    extra={<TrackTimer track="english" sessions={sessions} owner={owner} {...minutes('english')} />}
                />
                <Track
                    name="جيم"
                    value={gym.length ? `${gym.length} جلسة` : 'جلسة واحدة'}
                    note={gym.length ? `آخر جلسة: ${dayLabel(gym[0].badge)}` : 'الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى'}
                    extra={<TrackTimer track="gym" sessions={sessions} owner={owner} {...minutes('gym')} />}
                />
            </div>
        </Group>

        <Group label="هدف لكل مسار" heading="هدف الشهر">
            <Targets items={targets} values={targetValues} owner={owner} />
        </Group>

        <Group label="5 جمل + فويس نوت كل يوم" heading="English">
            {days.map((day) => <EnglishDay key={day} day={day} items={english.filter((item) => (item.detail || '').slice(0, 10) === day)} owner={owner} />)}
        </Group>

        <Group label="سجل التمرين" heading="Gym">
            <GymLog items={gym} owner={owner} />
        </Group>

        <Group label="اللي بعده إيه، بالترتيب" heading="طابور الكورسات">
            <QueueCard items={queue} owner={owner} />
        </Group>

        <Group label="من دروس آخر أسبوع" heading="امتحان أسبوعي">
            <WeeklyExam quiz={quiz} lessons={excel.ordered} exam={exam} owner={owner} />
        </Group>

        <Group label="لينكات وملفات كل مسار" heading="المكتبة">
            <Resources items={resources} owner={owner} />
        </Group>

        <Group label={`من ${dayLabel(weekKey)}`} heading="مراجعة الأسبوع">
            <WeeklyReview
                items={review}
                owner={owner}
                numbers={[
                    { label: 'دروس خلصت', value: String(lessonsThisWeek) },
                    { label: 'جلسات جيم', value: String(gymThisWeek) },
                    { label: 'أيام نشطة', value: String(activeThisWeek) },
                    { label: 'إجمالي النقط', value: String(pointsTotal) },
                ]}
            />
        </Group>
    </>;
}

/* Elzero's JavaScript course as a place of its own: the same header, the same
   Lessons strip and the same per-lesson mark as the Excel place, one row per
   video in playlist order. Nothing assumes which lesson he is on. */
function JavaScriptPlace({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const [jsOpen, toggleJs] = usePlaceOpen('javascript');
    const minutes = items.reduce((sum, item) => {
        const raw = String(item.detail || '').split('·').pop() || '';
        const parts = raw.trim().split(':').map((part) => Number(part));
        if (parts.some((part) => Number.isNaN(part))) return sum;
        return sum + (parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0]);
    }, 0);
    const hours = Math.round(minutes / 60);
    return <>
        <div id="place-javascript" className="rm-anchor" />
        <Group label="Elzero Web School · Learn JavaScript in Arabic 2021" heading="JavaScript">
            <Paragraph>
                الكورس كامل بالترتيب، من الحلقة 1 لـ {items.length}. <TextLink href="https://www.youtube.com/playlist?list=PLDoPjvoNmBAx3kiplQR_oeDqLDBUDYwVv">افتح البلاي ليست</TextLink>
            </Paragraph>
            <Caption>{`${items.length} حلقة · ${hours} ساعة تقريبًا. كل حلقة لها لينك، وعلامة "خلصت" بتتحفظ في المتصفح.`}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={jsOpen}
                aria-controls="place-javascript-lessons"
                onClick={toggleJs}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{items.length}</span>
            </button>
        </Group>
        <div id="place-javascript-lessons" className="rm-place-lessons" hidden={!jsOpen}>
            <Group label={`من الحلقة 1 لـ ${items.length}`} heading="Elzero">
                <div className="rm-list rm-anim">
                    {items.map((item) => <DoneRow key={item.id} collection="js-elzero" item={item} owner={owner} pdfSlot>
                        <a className="rm-pdf" href={String(item.video || '')} target="_blank" rel="noreferrer">الفيديو</a>
                    </DoneRow>)}
                </div>
            </Group>
        </div>
    </>;
}

function ProgrammingPage({ owner, items, jsItems }: { owner: boolean; items: LiveItem[]; jsItems: LiveItem[] }) {
    const done = items.filter((item) => item.done === true).length;
    return <>
        <SectionNav />
        <StudyNav sticky />
        <div className="rm-spot-wrap">
            <Header title="Programming" fact={items.length ? `${done} من ${items.length}` : 'لسه فاضي'} intro="البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل." />
            <SectionMark name="code" color="#3E7A8C" className="rm-fig-spot rm-fig-low" />
        </div>
        <JavaScriptPlace items={jsItems} owner={owner} />
        <SubjectCard collection="programming" items={items} owner={owner} title="كورسات وتمارين" placeholder="ضيف كورس أو تمرين" emptyTitle="لسه مفيش حاجة هنا" emptyText="ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه." />
    </>;
}

/* Points per day over the last two weeks, drawn from the same per-day map the
   total is summed from: nothing here is counted twice. */
function PointsChart({ perDay }: { perDay: Map<string, number> }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 13; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            out.push({ key, label: String(date.getDate()), value: perDay.get(key) || 0 });
        }
        return out;
    }, [perDay]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day, index) => (index % 2 === 0 ? day.label : '')),
                    datasets: [{ name: 'نقط', values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => `${value} نقطة` }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const sum = days.reduce((carry, day) => carry + day.value, 0);
    return <Group label={`${sum} نقطة في 14 يوم`} heading="آخر أسبوعين">
        {sum > 0
            ? <div className="rm-chart" ref={host} />
            : <Paragraph>لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.</Paragraph>}
        {sum > 0 ? <Caption>كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.</Caption> : null}
    </Group>;
}

function PointsPage({ points, today, streak, earned, possible, total, perDay }: { points: LiveItem[]; today: LiveItem[]; streak: { current: number; longest: number }; earned: number; possible: number; total: number; perDay: Map<string, number> }) {
    const ledgerStreak = firstNumber(points.find((item) => item.id === 'p-streak')?.detail);
    const countedTotal = useCountUp(total);
    return <>
        <SectionNav sticky />
        <div className="rm-spot-wrap">
            <Header title="نقطي" intro="إجمالي النقط، وأيام ورا بعض." />
            <SectionMark name="star" color="#C9922E" className="rm-fig-spot" />
        </div>
        <div className="rm-points">
            <div className="rm-points-item">
                <span className="rm-points-number">{countedTotal}</span>
                <span className="rm-points-label">إجمالي النقط</span>
            </div>
            <div className="rm-points-item">
                <span className="rm-points-number">{Math.max(streak.current, ledgerStreak)}</span>
                <span className="rm-points-label">أيام ورا بعض</span>
            </div>
        </div>
        <Group label="النهاردة">
            <Paragraph>
                نقط النهاردة: {earned} من {possible}.
            </Paragraph>
            <Caption>النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.</Caption>
        </Group>
        <PointsChart perDay={perDay} />
    </>;
}


function Dashboard() {
    useQuranText();
    const context = api.useFileContext ? api.useFileContext() : { ready: true, isOwnerUser: false };
    const owner = context.isOwnerUser === true;
    const here = useLocation();
    const path = (here && here.pathname ? here.pathname : '/') || '/';
    const atHome = path === '/';

    const excel = useExcel();
    const today = useItems('today');
    const english = useItems('english');
    const gym = useItems('gym');
    const review = useItems('review');
    const points = useItems('points');
    const plan = useItems('plan');
    const sessions = useItems('sessions');
    const quiz = useItems('quiz');
    const answers = useItems('answers');
    const targets = useItems('targets');
    const resources = useItems('resources');
    const prayerlog = useItems('prayerlog');
    const journal = useItems('journal');
    const kahflog = useItems('kahf');
    const familylog = useItems('familylog');
    const queue = useItems('queue');
    const exam = useItems('exam');
    const wird = useItems('wird');
    const wirdlog = useItems('wirdlog');
    const university = useItems('university');
    const marketing = useItems('marketing');
    const dataAnalysis = useItems('dataanalysis');
    const programming = useItems('programming');
    const jsElzero = useItems('js-elzero');
    const studytime = useItems('studytime');
    const adhkar = useItems('adhkar');

    const activeDays = React.useMemo(() => useActiveDays(excel.items, gym, english, plan, prayerlog), [excel.items, gym, english, plan, prayerlog]);
    const streak = React.useMemo(() => streakOf(activeDays), [activeDays]);
    const scores = useActivityScores(excel.items, gym, english, plan, sessions, prayerlog, wirdlog);
    const cells = useYearCells(scores);

    const planLessons = React.useMemo(() => {
        const collectionOf = new Map<string, string>();
        CHAPTERS.forEach((chapter, index) => {
            (excel.groups[index] || []).forEach((item) => collectionOf.set(item.id, chapter.id));
        });
        return excel.ordered
            .filter((item) => item.done !== true)
            .slice(0, 4)
            .map((item) => ({ item, collection: collectionOf.get(item.id) || CHAPTERS[0].id }));
    }, [excel.ordered, excel.groups]);

    const allLessons = React.useMemo(() => excel.ordered.map((item) => ({ item })), [excel.ordered]);
    const examPossible = React.useMemo(() => {
        const weekAgo = shift(new Date(), -6);
        const done = new Set(excel.ordered
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        if (done.size < 4) return false;
        const weekKey = dayKey(weekStartOf(new Date()));
        const passed = exam.some((item) => String(item.title || '') === weekKey
            && firstNumber(item.note) > 0
            && firstNumber(item.detail) >= Math.ceil(firstNumber(item.note) * 0.7));
        return !passed;
    }, [excel.ordered, exam]);
    const ledger = usePoints({ lessons: allLessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog: exam, examPossible, scheduledLessons: planLessons.length });
    const total = ledger.total;

    /* Rows that a tap adds, removes or reorders: auto-animate (MIT) eases them
       into place instead of snapping. Only lists marked rm-anim, and nothing
       moves at all when the phone asks for reduced motion. */
    React.useEffect(() => {
        if (calmMotion()) return;
        const attached = new WeakSet<Element>();
        const attach = () => {
            document.querySelectorAll('.rm-anim').forEach((element) => {
                if (attached.has(element)) return;
                attached.add(element);
                try {
                    autoAnimate(element as HTMLElement, { duration: 180, easing: 'ease-out' });
                } catch (error) { /* the list still works without it */ }
            });
        };
        attach();
        const watcher = new MutationObserver(attach);
        watcher.observe(document.body, { childList: true, subtree: true });
        return () => watcher.disconnect();
    }, []);

    return <FileCard lang="ar" dir="rtl">
        <div className="rm-id">
            <span className="rm-mark" aria-hidden="true">RM</span>
            <span className="rm-names">
                <span className="rm-name-lat" lang="en">Rabea Mahmoud</span>
            </span>
        </div>
        {atHome ? <HeroRobot full /> : null}
        <div className="rm-dedication">اللهم صلِّ وسلم وبارك على سيدنا محمد</div>
        {atHome ? null : <nav className="file-nav" aria-label="الصفحات">
            <NavLink to="/today">النهاردة</NavLink>
            <NavLink to="/tracks">مساراتي</NavLink>
            <NavLink to="/study">Study</NavLink>
            <NavLink to="/points">نقطي</NavLink>
        </nav>}
        <Routes>
            <Route path="/" element={<Page key="home" className="rm-home"><HomePage /></Page>} />
            <Route path="/today" element={<Page key="today" className="rm-today"><TodayPage today={today} streak={streak} owner={owner} total={total} gym={gym} sessions={sessions} cells={cells} prayerlog={prayerlog} journal={journal} allLessons={allLessons} points={ledger} perDay={ledger.perDay} excel={excel} english={english} studytime={studytime} queue={queue} planLessons={planLessons} /></Page>} />
            <Route path="/app" element={<Page key="today" className="rm-today"><TodayPage today={today} streak={streak} owner={owner} total={total} gym={gym} sessions={sessions} cells={cells} prayerlog={prayerlog} journal={journal} allLessons={allLessons} points={ledger} perDay={ledger.perDay} excel={excel} english={english} studytime={studytime} queue={queue} planLessons={planLessons} /></Page>} />
            <Route path="/religion" element={<Page key="religion"><ReligionPage owner={owner} prayerlog={prayerlog} familylog={familylog} wird={wird} wirdlog={wirdlog} kahflog={kahflog} adhkar={adhkar} /></Page>} />
            <Route path="/study" element={<Page key="study"><SubjectPage owner={owner} items={marketing} collection="marketing" title="Marketing" intro="كورسات وشغل التسويق، خطوة خطوة." mark="megaphone" markColor="#C2586E" placeholder="ضيف كورس أو موضوع" emptyTitle="لسه مفيش حاجة هنا" emptyText="ضيف أول كورس أو موضوع في التسويق، وتعلّم عليه لما تخلصه." /></Page>} />
            <Route path="/study/university" element={<Page key="study/university"><UniversityPage owner={owner} items={university} /></Page>} />
            <Route path="/study/data-analysis" element={<Page key="study/data-analysis"><DataAnalysisPage excel={excel} quiz={quiz} answers={answers} owner={owner} /></Page>} />
            <Route path="/tracks" element={<Page key="tracks"><TracksPage excel={excel} english={english} gym={gym} review={review} points={points} plan={plan} sessions={sessions} quiz={quiz} answers={answers} targets={targets} resources={resources} queue={queue} exam={exam} streak={streak} owner={owner} /></Page>} />
            <Route path="/study/programming" element={<Page key="study/programming"><ProgrammingPage owner={owner} items={programming} jsItems={jsElzero} /></Page>} />
            <Route path="/english" element={<Page key="english"><EnglishPage owner={owner} english={english} plan={plan} /></Page>} />
            <Route path="/gym" element={<Page key="gym"><GymPage owner={owner} gym={gym} plan={plan} /></Page>} />
            <Route path="/points" element={<Page key="points"><PointsPage points={points} today={today} streak={streak} earned={ledger.earned} possible={ledger.possible} total={total} perDay={ledger.perDay} /></Page>} />
            <Route path="/time" element={<Page key="time"><StudyTimePage owner={owner} sessions={studytime} /></Page>} />
        </Routes>
        <Closing>الصفحة بتحفظ علّمك لوحدها. الحلقات والمدة اتأكدت من صفحة الكورس 10 ديسمبر 2026.</Closing>
    </FileCard>;
}


/* The dashboard is the whole site: the root URL opens it, and /app stays as an
   alias so older links keep working. The robot sits inside the page as the hero,
   with the drawn robot standing in until the scene is ready. */
export function App() {
    return <Dashboard />;
     }
