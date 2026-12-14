# math3

This repository holds the website of Math 3.0 at https://math3.tamnd.com.

Math 3.0 is a handbook of all of mathematics, from counting to current research, by Duc-Tam Nguyen. Each volume has the text with complete proofs, the figures, exercises with solutions, and a Lean proof for each formal statement. The text lives in [math3-handbook](https://github.com/tamnd/math3-handbook), the Lean source in [math3-lean](https://github.com/tamnd/math3-lean), and the tools that check and build the books in [math3-agent](https://github.com/tamnd/math3-agent). This repository holds the shell of the site and the pages that the tools make from the books.

## Layout

| Path | Contents |
| --- | --- |
| `shell/` | The hand-written part of the site: `index.html`, `404.html`, `css/math3.css`, `js/theme.js` (the light and dark switch), `js/figures.js` (the two moving figures), the fonts, the favicon, `robots.txt`, `sitemap.xml` and `_headers`. |
| `shell/layout/` | Page templates for the generated volume pages. The build does not copy them to the site. |
| `site/` | The generated pages of the volumes. It is empty until the first volume comes out. |
| `scripts/gen.py` | Computes the static figures (the linear map, the lower and upper sums, the map of levels and shelves) and writes them into `shell/index.html`. |
| `scripts/tex.mjs` | Renders the math of the built pages with KaTeX and copies the KaTeX style sheet and fonts into `public/katex/`. |
| `scripts/build.sh` | Builds the site into `public/`. |
| `scripts/check_site.py` | Checks the built pages: local links, language, title, figure titles, no inline scripts, no styles outside KaTeX output, no math left unrendered, and the house style of the text. |
| `scripts/deploy.sh` | Builds the site and deploys `public/` with wrangler. |
| `.github/workflows/deploy.yml` | Runs the same deploy on each push to `main`. |
| `wrangler.jsonc` | The Worker `math3`: the folder of static assets and the domain math3.tamnd.com. |

The site has no framework and loads nothing from other sites. The CSS is one file. Two small scripts set the theme and move the figures; without JavaScript the page shows the static figures. Light is the default, and a switch in the header changes to dark and keeps the choice in the browser. The site uses one typeface, Libertinus Serif, which is also the typeface of the PDF books. It is under the SIL Open Font License and served from the site itself. Code uses the monospace font of the system. KaTeX typesets the math at build time, so the pages need no script to show a formula.

## Preview

```sh
scripts/build.sh --check
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. The build needs Python 3, rsync, and Node with npm. On the first run it installs KaTeX from `package-lock.json` with `npm ci`.

After a change to `scripts/gen.py`, run `python3 scripts/gen.py` to write the new figures into `shell/index.html`. `python3 scripts/gen.py --check` fails when `shell/index.html` is not current.

## Deploy

The site is served at https://math3.tamnd.com by the Cloudflare Worker `math3`, which serves the files of `public/` as static assets. The settings, with the custom domain, are in `wrangler.jsonc`.

```sh
scripts/deploy.sh
```

The script builds and checks the site and then runs `npx -y wrangler@4 deploy`, which uploads the changed files and attaches the custom domain. It needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. When they are not in the environment, it reads them from `$HOME/data/.env`, or from the file in `MATH3_ENV`. It never prints them. The workflow in `.github/workflows/deploy.yml` does the same with the two values stored as repository secrets.

## License

The code of the site shell is under the MIT License, see [LICENSE](LICENSE). The text and the figures of Math 3.0, and the pages generated from them under `site/`, are under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The fonts in `shell/fonts/` are under the SIL Open Font License 1.1, see the `OFL-*.txt` files next to them. KaTeX and its fonts are under the MIT License, see `public/katex/LICENSE.txt` after a build.
