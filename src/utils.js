export function timeAgo(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.max(0, now - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d`;
  return new Date(dateStr).toLocaleDateString();
}

export function parseHandle(handle) {
  const isRlydev = handle.endsWith('.rlydev.social');
  if (!isRlydev) return { handle, isRlydev: false, rank: null, name: handle };
  const parts = handle.replace('.rlydev.social', '').split('.');
  if (parts.length === 1) {
    return { handle, isRlydev: true, rank: null, name: parts[0] };
  }
  const rank = parts[0];
  const name = parts.slice(1).join('.');
  return { handle, isRlydev: true, rank, name };
}

export function getRankStyle(rank) {
  if (!rank) return null;
  const r = rank.toLowerCase();
  if (r === 'early') return { bg: '#00E5A0', color: '#1a1a1a' };
  if (r === '2nd') return { bg: '#FFD700', color: '#1a1a1a' };
  if (r === '3rd') return { bg: '#FFA502', color: '#1a1a1a' };
  if (/^\d+/.test(r)) return { bg: '#eee', color: '#1a1a1a' };
  return { bg: '#eee', color: '#1a1a1a' };
}

const TICKER_RE = /\$[A-Z]{2,10}\b/g;

export function renderRichText(text, facets) {
  if (!text) return [];

  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  const decoder = new TextDecoder();

  const segments = [];
  const spans = [];

  if (facets) {
    for (const facet of facets) {
      if (!facet.index) continue;
      const { byteStart, byteEnd } = facet.index;
      const segText = decoder.decode(bytes.slice(byteStart, byteEnd));
      const feature = facet.features?.[0];
      if (!feature) continue;
      spans.push({ start: byteStart, end: byteEnd, text: segText, feature });
    }
  }

  spans.sort((a, b) => a.start - b.start);

  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) {
      const plain = decoder.decode(bytes.slice(cursor, span.start));
      segments.push(...tickerize(plain));
    }
    segments.push({ type: featureType(span.feature), text: span.text, feature: span.feature });
    cursor = span.end;
  }
  if (cursor < bytes.length) {
    const plain = decoder.decode(bytes.slice(cursor));
    segments.push(...tickerize(plain));
  }

  return segments;
}

function featureType(f) {
  if (f.$type === 'app.bsky.richtext.facet#link') return 'link';
  if (f.$type === 'app.bsky.richtext.facet#mention') return 'mention';
  if (f.$type === 'app.bsky.richtext.facet#tag') return 'tag';
  return 'text';
}

function tickerize(text) {
  const parts = [];
  let last = 0;
  for (const m of text.matchAll(TICKER_RE)) {
    if (m.index > last) parts.push({ type: 'text', text: text.slice(last, m.index) });
    parts.push({ type: 'ticker', text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) });
  return parts;
}

export function buildPostRecord(text) {
  const record = {
    $type: 'app.bsky.feed.post',
    text,
    createdAt: new Date().toISOString(),
  };

  const encoder = new TextEncoder();
  const facets = [];

  for (const m of text.matchAll(TICKER_RE)) {
    const before = text.slice(0, m.index);
    const byteStart = encoder.encode(before).length;
    const byteEnd = byteStart + encoder.encode(m[0]).length;
    facets.push({
      index: { byteStart, byteEnd },
      features: [{ $type: 'app.bsky.richtext.facet#tag', tag: m[0].slice(1) }],
    });
  }

  if (facets.length > 0) record.facets = facets;
  return record;
}

export function rkeyFromUri(uri) {
  if (!uri) return null;
  const parts = uri.split('/');
  return parts[parts.length - 1];
}
