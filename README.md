# Veer Meet — personal site (base template)

A dark, typographic one-pager. Every section's text animates character by
character as you scroll. The effects engine comes from Codrops'
[TextCharacterAnimations](https://github.com/codrops/TextCharacterAnimations)
(MIT, licence in `LICENSE`).

## Run locally
```
npx http-server . -p 5173 -c-1
```
Then open http://localhost:5173.

## Add a project (the only file you need to touch)
Edit `js/projects.js` and add an object:
```js
{ title: 'My App', effect: 'photon', lines: ['One line about it.'], big: 'MY APP', link: 'https://…' }
```
The project gets its own numbered section, appears in the index nav, and
animates with the chosen effect. The full list of effects is at the top of the
file.

## Where to edit things
| What | File |
|---|---|
| Name, about text, contact | `index.html` |
| Hero word morph (`veer` → `meet`) | `js/hero.js`, `WORDS` |
| Colours / accent | `css/base.css`, `--color-accent` |
| Your own CSS tweaks | `css/site.css` |

## How to ask Claude for changes
"In veer-meet-site, add a project called X using the `caustics` effect, with
these lines: …"
"Swap the About effect to `loupe`."
"Add a 3D hero behind the name, using R3F and a Blender model."
