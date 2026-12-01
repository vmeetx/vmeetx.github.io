// Builds the project sections from projects.js, numbers every section,
// and fills the index nav. Runs before the animation engine starts.
import {projects} from './projects.js';

const el = (tag, props = {}, children = []) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
};

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// A clickable side panel: an image/gif, or page 1 of a PDF drawn live with PDF.js
function buildAside({type, src, href, label}) {
    const link = el('a', {className: `project__aside project__aside--${type}`, href: href || src, target: '_blank', rel: 'noopener'});
    link.setAttribute('aria-label', label || 'Open');
    if (type === 'pdf') {
        const canvas = el('canvas');
        link.append(canvas);
        link.dataset.pdf = src;
    } else {
        link.append(el('img', {src, alt: label || '', loading: 'lazy'}));
    }
    if (label) link.append(el('span', {className: 'project__aside-label', textContent: label}));
    return link;
}

async function renderPdf(link) {
    if (link.dataset.rendered) return;
    link.dataset.rendered = '1';
    try {
        const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/build/pdf.min.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs';
        const doc = await pdfjs.getDocument(link.dataset.pdf).promise;
        const page = await doc.getPage(1);
        const canvas = link.querySelector('canvas');
        const viewport = page.getViewport({scale: (canvas.clientWidth || 320) / page.getViewport({scale: 1}).width * 2});
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({canvasContext: canvas.getContext('2d'), viewport}).promise;
    } catch {
        link.classList.add('project__aside--fallback'); // still clickable, just no preview
    }
}

// fade each aside in when its section is on screen; out again when it leaves
function watchAsides() {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
        const aside = e.target.querySelector('.project__aside');
        if (!aside) return;
        aside.classList.toggle('is-in', e.isIntersecting);
        if (e.isIntersecting && aside.dataset.pdf) renderPdf(aside);
    }), {threshold: 0, rootMargin: '-30% 0px -30% 0px'}); // in when any part crosses the middle band, works for tall sections
    document.querySelectorAll('.variation').forEach(s => s.querySelector('.project__aside') && io.observe(s));
}

export function buildSections() {
    const mount = document.getElementById('projects');

    if (projects.length === 0) {
        projects.push({
            title: 'Projects',
            effect: 'telegram',
            lines: ['New projects are on their way.', 'Check back soon.'],
            big: 'COMING SOON',
            link: '',
        });
    }

    projects.forEach(p => {
        const id = `p-${slug(p.title)}`;
        const section = el('section', {className: 'variation', id});
        section.dataset.variation = p.effect || 'telegram';
        section.setAttribute('aria-labelledby', `${id}-title`);

        const head = el('header', {className: 'variation__head'}, [
            el('span', {className: 'variation__num'}),
            el('h2', {className: 'variation__title', id: `${id}-title`, textContent: p.title}),
            el('button', {className: 'variation__replay', type: 'button', textContent: 'Replay'}),
        ]);
        const line = text => {
            const n = el('p', {textContent: text});
            n.setAttribute('data-line', '');
            return n;
        };
        // Layout: [full title, animated] → [dense summary + lineage] → [personal note], with the aside on the right
        const body = el('div', {className: 'project__body'});
        body.append(el('div', {className: 'variation__text project__fulltitle'}, (p.fullTitle || p.lines || [p.title]).map(line)));
        if (p.summary) {
            const box = el('div', {className: 'project__summary'}, [el('p', {textContent: p.summary})]);
            if (p.lineage) box.append(el('p', {className: 'project__lineage', textContent: p.lineage}));
            body.append(box);
        }
        if (p.note?.length) {
            body.append(el('div', {className: 'project__note'}, [
                el('span', {className: 'project__note-label', textContent: 'Why and how'}),
                ...p.note.map(t => el('p', {textContent: t})),
            ]));
        }
        section.append(head, body);
        if (p.big) section.append(el('div', {className: 'variation__text variation__text--big'}, [line(p.big)]));
        // status label: shipped / in progress / planned
        if (p.status) {
            const badge = el('span', {className: `project__status project__status--${slug(p.status)}`, textContent: p.status});
            head.querySelector('.variation__title').append(' ', badge);
        }

        // plain, non-animated details (claims with numbers live here so they stay readable)
        if (p.details?.length) {
            body.append(el('ul', {className: 'project__details'}, p.details.map(d => el('li', {textContent: d}))));
        }

        // external references (other people's work), verified URLs only
        if (p.refs?.length) {
            section.append(el('div', {className: 'project__refs'}, [
                el('span', {textContent: 'References'}),
                ...p.refs.map(([label, url]) => el('a', {href: url, target: '_blank', rel: 'noopener', textContent: label})),
            ]));
        }

        // hero image / graph slot: rendered only when a real image path is set
        if (p.image) {
            section.append(el('figure', {className: 'project__figure'}, [el('img', {src: p.image, alt: p.imageAlt || '', loading: 'lazy'})]));
        }

        // link slots: empty strings are skipped, so a dead link is never rendered
        const linkLabels = {paper: 'Paper (preprint, work in progress)', repo: 'Repo', x: 'X post', blog: 'Blog'};
        const links = Object.entries(p.links || {}).filter(([, url]) => url);
        if (p.link) links.push(['repo', p.link]);
        if (links.length) {
            section.append(el('nav', {className: 'project__links'}, links.map(([k, url]) =>
                el('a', {href: url, target: '_blank', rel: 'noopener', textContent: `${linkLabels[k] || k} →`}))));
        }
        // side visual (Miku gif / paper preview) that fades in when the section arrives
        if (p.aside?.src) section.append(buildAside(p.aside));
        mount.before(section);
    });
    mount.remove();
    watchAsides();

    // number every section and fill the index nav
    const nav = document.querySelector('.frame__demos');
    document.querySelectorAll('[data-variation]').forEach((section, i) => {
        const num = String(i + 1).padStart(2, '0');
        section.querySelector('.variation__num').textContent = num;
        const replay = section.querySelector('.variation__replay');
        replay.setAttribute('aria-describedby', section.querySelector('.variation__title').id);
        nav.append(el('a', {className: 'frame__demo', href: `#${section.id}`, textContent: num, title: section.querySelector('.variation__title').textContent}));
    });

    // copy-to-clipboard buttons (Discord handle)
    document.querySelectorAll('[data-copy]').forEach(btn => {
        const label = btn.textContent;
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                btn.textContent = 'Copied ✓';
            } catch {
                btn.textContent = btn.dataset.copy;
            }
            setTimeout(() => (btn.textContent = label), 1600);
        });
    });
}
