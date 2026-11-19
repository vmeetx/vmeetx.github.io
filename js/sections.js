// Builds the project sections from projects.js, numbers every section,
// and fills the index nav. Runs before the animation engine starts.
import {projects} from './projects.js';

const el = (tag, props = {}, children = []) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
};

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
        section.append(
            head,
            el('div', {className: 'variation__text'}, p.lines.map(line)),
            el('div', {className: 'variation__text variation__text--big'}, [line(p.big || p.title.toUpperCase())]),
        );
        if (p.link) section.append(el('a', {className: 'project__link', href: p.link, target: '_blank', rel: 'noopener', textContent: 'View project →'}));
        mount.before(section);
    });
    mount.remove();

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
