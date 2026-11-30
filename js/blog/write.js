// /write: drafts autosave in this browser on every keystroke and, when a
// GitHub token is connected, sync to the repo a few seconds after you stop
// typing. Publishing flips a post's status so it shows on /blog.
import {BLOG} from './config.js';
import {slugify, parsePost, serializePost, renderMarkdown} from './posts.js';
import {getToken, setToken, checkAccess, readFile, writeFile, deleteFile} from './github.js';

const $ = id => document.getElementById(id);
const STORE = 'veex.posts';
const SYNC_DELAY = 4000;

// ── state ───────────────────────────────────────────────
let posts = load(); // id → {id, slug, synced, title, summary, body, status, date, updated}
let currentId = null;
let loadingEditor = false;
let syncTimer = null;
let queue = Promise.resolve();
let connected = false;

function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
}
function persist() {
    try { localStorage.setItem(STORE, JSON.stringify(posts)); } catch {}
}
const today = () => new Date().toISOString().slice(0, 10);
const current = () => posts[currentId];

// ── editor ──────────────────────────────────────────────
const mde = new EasyMDE({
    element: $('editor'),
    spellChecker: false,
    autofocus: false,
    placeholder: 'Start writing…',
    status: ['words', 'lines'],
    previewRender: text => renderMarkdown(text),
    toolbar: ['bold', 'italic', 'heading-2', 'heading-3', '|', 'quote', 'code', 'unordered-list', 'ordered-list', '|',
        'link', 'image', 'table', 'horizontal-rule', '|', 'preview', 'side-by-side', 'fullscreen', '|', 'undo', 'redo'],
});

function setStatus(text, isError = false) {
    $('status').textContent = text;
    $('status').classList.toggle('is-error', isError);
}

function renderList() {
    const list = $('list');
    list.replaceChildren();
    Object.values(posts)
        .sort((a, b) => (b.updated || 0) - (a.updated || 0))
        .forEach(p => {
            const li = document.createElement('li');
            li.classList.toggle('is-active', p.id === currentId);
            li.append(Object.assign(document.createElement('span'), {textContent: p.title || 'Untitled'}));
            li.append(Object.assign(document.createElement('small'), {textContent: p.status === 'published' ? 'live' : 'draft'}));
            li.addEventListener('click', () => open(p.id));
            list.append(li);
        });
}

function open(id) {
    currentId = id;
    const p = current();
    loadingEditor = true;
    $('title').value = p.title;
    $('summary').value = p.summary;
    mde.value(p.body);
    loadingEditor = false;
    $('publish').textContent = p.status === 'published' ? 'Unpublish' : 'Publish';
    setStatus(p.synced ? 'Saved to GitHub' : 'Saved in this browser');
    try { localStorage.setItem('veex.current', id); } catch {}
    renderList();
}

function newPost() {
    const id = `local-${Date.now()}`;
    posts[id] = {id, slug: '', synced: false, title: '', summary: '', body: '', status: 'draft', date: '', updated: Date.now()};
    persist();
    open(id);
    $('title').focus();
}

// every keystroke: save locally now, sync to GitHub after a pause
function onEdit() {
    if (loadingEditor || !current()) return;
    const p = current();
    p.title = $('title').value;
    p.summary = $('summary').value;
    p.body = mde.value();
    p.updated = Date.now();
    persist();
    renderList();
    setStatus('Saved in this browser');
    scheduleSync();
}
$('title').addEventListener('input', onEdit);
$('summary').addEventListener('input', onEdit);
mde.codemirror.on('change', onEdit);

function scheduleSync() {
    clearTimeout(syncTimer);
    if (!connected || !$('autoSync').checked) return;
    syncTimer = setTimeout(() => sync(currentId), SYNC_DELAY);
}

// ── GitHub sync ─────────────────────────────────────────
const uniqueSlug = (base, selfId) => {
    const taken = new Set(Object.values(posts).filter(p => p.id !== selfId && p.slug).map(p => p.slug));
    let s = base, n = 2;
    while (taken.has(s)) s = `${base}-${n++}`;
    return s;
};

async function updateIndex(mutate) {
    const path = `${BLOG.dir}/index.json`;
    const file = await readFile(path);
    let index = [];
    try { index = file ? JSON.parse(file.text) : []; } catch {}
    index = mutate(index);
    await writeFile(path, JSON.stringify(index, null, 2) + '\n', 'blog: update index');
}

function sync(id) {
    queue = queue.then(async () => {
        const p = posts[id];
        if (!p || !connected) return;
        // the slug is fixed the first time a post reaches GitHub, so its URL never changes
        if (!p.slug) p.slug = uniqueSlug(slugify(p.title), p.id);
        setStatus('Saving to GitHub…');
        try {
            const meta = {title: p.title || 'Untitled', summary: p.summary, date: p.date || today(), status: p.status};
            await writeFile(`${BLOG.dir}/${p.slug}.md`, serializePost(meta, p.body), `blog: save ${p.slug}`);
            await updateIndex(index => [...index.filter(e => e.slug !== p.slug), {slug: p.slug, ...meta}]);
            p.synced = true;
            p.date = meta.date;
            persist();
            if (id === currentId) setStatus(`Saved to GitHub · ${new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`);
        } catch (e) {
            setStatus(`GitHub save failed: ${e.message}. Your text is safe in this browser.`, true);
        }
    });
    return queue;
}

$('publish').addEventListener('click', async () => {
    const p = current();
    if (!p) return;
    if (!connected) return setStatus('Connect GitHub to publish.', true);
    if (!p.title.trim()) return setStatus('Give it a title first.', true);
    p.status = p.status === 'published' ? 'draft' : 'published';
    if (p.status === 'published' && !p.date) p.date = today();
    persist();
    $('publish').textContent = p.status === 'published' ? 'Unpublish' : 'Publish';
    renderList();
    clearTimeout(syncTimer);
    await sync(p.id);
});

$('delete').addEventListener('click', async () => {
    const p = current();
    if (!p) return;
    const where = p.synced ? 'from this browser and from GitHub' : 'from this browser';
    if (!confirm(`Delete "${p.title || 'Untitled'}" ${where}? This can't be undone here (GitHub keeps history).`)) return;
    if (p.synced) {
        if (!connected) return setStatus('Connect GitHub to delete a synced post.', true);
        try {
            await deleteFile(`${BLOG.dir}/${p.slug}.md`, `blog: delete ${p.slug}`);
            await updateIndex(index => index.filter(e => e.slug !== p.slug));
        } catch (e) {
            return setStatus(`Delete failed: ${e.message}`, true);
        }
    }
    delete posts[p.id];
    persist();
    const next = Object.keys(posts)[0];
    next ? open(next) : newPost();
});

$('new').addEventListener('click', newPost);

// ── connect ─────────────────────────────────────────────
async function connect() {
    try {
        await checkAccess();
        connected = true;
        $('ghState').textContent = `Connected to ${BLOG.owner}/${BLOG.repo}.`;
        $('ghForm').hidden = true;
        $('forget').hidden = false;
        await pullRemote();
    } catch (e) {
        connected = false;
        $('ghState').textContent = e.message;
    }
}

// bring in posts that exist on GitHub but not in this browser (another device, say)
async function pullRemote() {
    const file = await readFile(`${BLOG.dir}/index.json`);
    let index = [];
    try { index = file ? JSON.parse(file.text) : []; } catch {}
    const localSlugs = new Set(Object.values(posts).map(p => p.slug));
    for (const e of index) {
        if (localSlugs.has(e.slug)) continue;
        const md = await readFile(`${BLOG.dir}/${e.slug}.md`);
        if (!md) continue;
        const {meta, body} = parsePost(md.text);
        const id = `gh-${e.slug}`;
        posts[id] = {id, slug: e.slug, synced: true, title: meta.title || '', summary: meta.summary || '', body,
            status: meta.status || 'draft', date: meta.date || '', updated: Date.parse(meta.date || '') || 0};
    }
    persist();
    renderList();
}

$('ghForm').addEventListener('submit', async ev => {
    ev.preventDefault();
    setToken($('token').value.trim());
    $('token').value = '';
    await connect();
});
$('forget').addEventListener('click', () => {
    setToken('');
    connected = false;
    $('ghState').textContent = 'Token removed from this browser.';
    $('ghForm').hidden = false;
    $('forget').hidden = true;
});
$('autoSync').addEventListener('change', scheduleSync);

// ── start ───────────────────────────────────────────────
let last = null;
try { last = localStorage.getItem('veex.current'); } catch {}
if (last && posts[last]) open(last);
else if (Object.keys(posts).length) open(Object.keys(posts)[0]);
else newPost();
if (getToken()) connect();

// flush a pending sync before the tab closes
window.addEventListener('beforeunload', () => {
    if (syncTimer) { clearTimeout(syncTimer); sync(currentId); }
});
