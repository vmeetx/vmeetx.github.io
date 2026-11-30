// Post files: Markdown with a small front-matter header.
//
// ---
// title: My post
// summary: One or two lines for the card
// date: 2026-11-30
// status: draft | published
// ---
// body in Markdown…

export const slugify = s =>
    (s || 'untitled')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60) || 'untitled';

export function parsePost(text) {
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
    if (!m) return {meta: {}, body: text};
    const meta = {};
    for (const line of m[1].split(/\r?\n/)) {
        const i = line.indexOf(':');
        if (i > 0) meta[line.slice(0, i).trim()] = JSON.parse(line.slice(i + 1).trim() || '""');
    }
    return {meta, body: m[2]};
}

// values are JSON-encoded so colons, quotes and newlines in titles are safe
export function serializePost({title, summary, date, status}, body) {
    const head = Object.entries({title, summary, date, status})
        .map(([k, v]) => `${k}: ${JSON.stringify(v ?? '')}`)
        .join('\n');
    return `---\n${head}\n---\n${body}`;
}

// Markdown → safe HTML (marked + DOMPurify are loaded by the page)
export const renderMarkdown = md => window.DOMPurify.sanitize(window.marked.parse(md || ''));

export const formatDate = d =>
    d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}) : '';
