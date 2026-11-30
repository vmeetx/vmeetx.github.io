// Minimal GitHub contents-API client. Used only by the /write page.
// The token never leaves this browser except in requests to api.github.com.
import {BLOG} from './config.js';

const TOKEN_KEY = 'veex.gh.token';
export const getToken = () => {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
};
export const setToken = t => {
    try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch {}
};

const api = (path, opts = {}) =>
    fetch(`https://api.github.com/repos/${BLOG.owner}/${BLOG.repo}${path}`, {
        ...opts,
        headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${getToken()}`,
            'X-GitHub-Api-Version': '2022-11-28',
            ...(opts.body ? {'Content-Type': 'application/json'} : {}),
        },
    });

const toB64 = s => {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    bytes.forEach(b => (bin += String.fromCharCode(b)));
    return btoa(bin);
};
const fromB64 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), c => c.charCodeAt(0)));

// Check the token can write to the repo
export async function checkAccess() {
    const r = await api('');
    if (!r.ok) throw new Error(r.status === 404 ? `Repo ${BLOG.owner}/${BLOG.repo} not found (or token lacks access)` : `GitHub said ${r.status}`);
    const repo = await r.json();
    if (!repo.permissions?.push) throw new Error('Token can read but not write this repo');
    return repo;
}

// Read a file → {text, sha} or null if it doesn't exist
export async function readFile(path) {
    const r = await api(`/contents/${path}?ref=${BLOG.branch}`, {cache: 'no-store'});
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`Read ${path}: ${r.status}`);
    const j = await r.json();
    return {text: fromB64(j.content), sha: j.sha};
}

// Create or update a file. Retries once on a stale sha.
export async function writeFile(path, text, message) {
    for (let attempt = 0; attempt < 2; attempt++) {
        const existing = await readFile(path);
        const r = await api(`/contents/${path}`, {
            method: 'PUT',
            body: JSON.stringify({message, content: toB64(text), branch: BLOG.branch, ...(existing ? {sha: existing.sha} : {})}),
        });
        if (r.ok) return;
        if (r.status !== 409 && r.status !== 422) throw new Error(`Save ${path}: ${r.status}`);
    }
    throw new Error(`Save ${path}: conflict, try again`);
}

export async function deleteFile(path, message) {
    const existing = await readFile(path);
    if (!existing) return;
    const r = await api(`/contents/${path}`, {method: 'DELETE', body: JSON.stringify({message, sha: existing.sha, branch: BLOG.branch})});
    if (!r.ok) throw new Error(`Delete ${path}: ${r.status}`);
}
