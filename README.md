# Aaryan Patil, portfolio

A static site in HTML, CSS and JavaScript with a ZANSHIN film theme. No install or build step: upload the files as they are.

## Pages

- `index.html`: the home page, a scroll-driven film with nine shots. Each shot links to its page.
- `overview.html`: the whole portfolio at a glance, for visitors who skip the film.
- `work`, `about`, `skills`, `resume`, `certificates`, `lab`, `blog`, `now`, `faq`, `glossary`, `contact`, `404` (.html)
- `projects/`: one case study per project.

## Files

```
css/   base.css (colours, header, menu: every page), style.css (inner pages), film.css (home)
js/    main.js, sound.js, fireworks.js (every page), fx.js (inner pages), film.js (home),
       home.js (overview), lab.js, work.js, contact.js, skills.js (React bundle; source in src/skills.jsx)
assets/ favicon.svg, og.png
```

## Run it on your computer

In this folder run `python -m http.server`, then open http://localhost:8000

## Publish on GitHub Pages

1. Open your `aaryanp2903.github.io` repository and keep a copy of what is there now.
2. Keep `AryanPatil_Resume.pdf`. The site links to it and it is not part of this folder.
3. Copy everything in this folder to the top level of the repository.
4. Commit and push. The site updates in a few minutes.

## Before you publish: the film footage

The home page loads its 384 frames from `thinkingods.com`. They are not yours, so ask their permission, or use your
own frames: put them in `assets/frames/` as `f000.webp` to `f383.webp` and set `BASE` at the top of `js/film.js` to
`'assets/frames/'`. If the frames cannot be loaded, the page draws a simple stand-in scene instead.

## Edit it

- Film shots (text, order, links): `CH` and `LINKS` at the top of `js/film.js`
- Colours: the `:root` rules in `css/base.css`
- Page text: the matching `.html` file. The header and footer are repeated in each page.
- Fireworks finale word and colours: the top of `js/fireworks.js`
- A new kanji: add it to the `&text=` part of the Yuji Boku font link in each page, or it shows in a plain font.

## Still worth adding

For each project: a repository link, screenshots or a short video, measured results,
the hardest problem and how you solved it.
