import React, { useEffect, useState } from 'react';

type Entry = { title: string; url: string; source: string; date?: string; summary?: string; topic?: string };
type Feed = { checkedAt: string | null; items: Entry[] };
type Trackers = { press: Feed; research: Feed };

const empty: Feed = { checkedAt: null, items: [] };

const https = (value: unknown) => {
  try {
    return typeof value === 'string' && new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

function readFeed(input: unknown): Feed {
  if (!input || typeof input !== 'object') return empty;
  const { checkedAt, items } = input as Partial<Feed>;
  return {
    checkedAt: typeof checkedAt === 'string' && Number.isFinite(Date.parse(checkedAt)) ? checkedAt : null,
    items: Array.isArray(items)
      ? items.filter(item => item && https(item.url) && typeof item.title === 'string' && typeof item.source === 'string')
      : [],
  };
}

export function useHomeTrackers(active: boolean) {
  const [feeds, setFeeds] = useState<Trackers>({ press: empty, research: empty });
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}trackers.json`, {
      cache: 'no-cache',
      signal: controller.signal,
    })
      .then(async response => {
        if (!response.ok) throw new Error('Trackers are unavailable.');
        const raw = await response.json();
        setFeeds({ press: readFeed(raw?.press), research: readFeed(raw?.research) });
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('unavailable');
      });
    return () => controller.abort();
  }, [active]);

  return { feeds, status };
}

function publicationDate(value?: string) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return null;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));
}

function FeedEntries({ feed, status, research }: { feed: Feed; status: string; research: boolean }) {
  if (!feed.items.length) {
    return <p className="mt-4 text-sm text-slate-600" role="status">{status === 'loading'
      ? 'Loading the latest links…'
      : status === 'unavailable'
        ? 'The tracker is temporarily unavailable.'
        : research ? 'No matching papers in the latest check.' : 'No new coverage found yet.'}</p>;
  }

  return (
    <ul className="mt-4 divide-y divide-slate-200">
      {feed.items.slice(0, research ? 6 : 4).map(item => (
        <li key={item.url} className="py-3 first:pt-0 last:pb-0">
          <div className="flex flex-wrap gap-x-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-600">{item.source}</span>
            {research && typeof item.topic === 'string' && <span className="accent-text font-medium">{item.topic}</span>}
            {publicationDate(item.date) && <time dateTime={item.date}>{publicationDate(item.date)}</time>}
          </div>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-semibold leading-snug text-slate-900 hover:underline focus-visible:underline">
            {item.title} <span className="accent-text" aria-hidden="true">↗</span>
          </a>
          {typeof item.summary === 'string' && item.summary && <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.summary}</p>}
        </li>
      ))}
    </ul>
  );
}

function FeedTime({ checkedAt, research }: { checkedAt: string | null; research: boolean }) {
  if (!checkedAt) return null;
  const stamp = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(checkedAt));
  return <p className="mt-4 text-xs text-slate-500">Last successful check: <time dateTime={checkedAt}>{stamp}</time>{research && Date.now() - Date.parse(checkedAt) > 36 * 3600 * 1000 ? ' · Showing saved results' : ''}</p>;
}

export function PressTracker({ feed, status }: { feed: Feed; status: string }) {
  return (
    <section aria-labelledby="press-tracker-title" className="dynamic-card mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <p className="accent-text text-[10px] font-extrabold uppercase tracking-[.13em]">Press tracker</p>
      <h3 id="press-tracker-title" className="mt-1 text-lg font-bold text-slate-900">In the news</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">Articles and profiles featuring my research and outreach.</p>
      <FeedEntries feed={feed} status={status} research={false} />
      <FeedTime checkedAt={feed.checkedAt} research={false} />
    </section>
  );
}

export function ResearchTracker({ feed, status }: { feed: Feed; status: string }) {
  return (
    <section aria-labelledby="research-tracker-title" className="dynamic-card mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <img
        src={`${import.meta.env.BASE_URL}research-tracker-optics.svg`}
        alt="Illustration of an ultrafast pulse coupling through a photonic chip into correlated optical modes"
        className="block h-auto w-full border-b border-slate-200"
        width="640"
        height="188"
        loading="lazy"
      />
      <div className="p-5 sm:p-6">
        <h3 id="research-tracker-title" className="mt-1 text-lg font-bold text-slate-900">Research tracker</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">Recent papers and preprints across quantum and ultrafast optics: hybrid entanglement, CV and DV quantum optics, quantum OPOs, OPGs and OPAs, integrated quantum photonics, frequency combs, and nonlinear spectroscopy.</p>
        <FeedEntries feed={feed} status={status} research />
        <FeedTime checkedAt={feed.checkedAt} research />
      </div>
    </section>
  );
}
