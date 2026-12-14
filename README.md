# math3

This repository holds the website of Math 3.0 at https://math3.tamnd.com.

Math 3.0 is a handbook of all of mathematics, from counting to current research, by Duc-Tam Nguyen. Each volume has the text with complete proofs, the figures, exercises with solutions, and a Lean proof for each formal statement. The text lives in [math3-handbook](https://github.com/tamnd/math3-handbook), the Lean source in [math3-lean](https://github.com/tamnd/math3-lean), and the tools that check and build the books in [math3-agent](https://github.com/tamnd/math3-agent). This repository holds the static sources of the site; math3-agent builds the pages of the volumes from the books and deploys the site.

## Layout

| Path | Contents |
| --- | --- |
| `shell/` | The hand-written part of the site: `index.html`, `404.html`, `css/math3.css`, `css/read.css` (the pages of the volumes), `js/theme.js` (the light and dark switch), `js/figures.js` (the two moving figures), the fonts, the favicon, `robots.txt`, `sitemap.xml` and `_headers`. |
| `shell/layout/` | `page.html`, the template of the generated pages of the volumes. The build does not copy it to the site. |
| `wrangler.jsonc` | The Worker `math3`: the folder of static assets and the domain math3.tamnd.com. |
| `.github/workflows/check.yml` | Installs math3-agent and runs the build with its checks. |

This repository holds only the static sources. The tools that build, check and deploy the site are in [math3-agent](https://github.com/tamnd/math3-agent), in its `site/` folder, and run as `mhb site`. They write two folders here that git ignores: `site/`, the generated pages of the volumes, and `public/`, the assembled site.

The site has no framework and loads nothing from other sites. The CSS is one file. Two small scripts set the theme and move the figures; without JavaScript the page shows the static figures. Light is the default, and a switch in the header changes to dark and keeps the choice in the browser. The site uses one typeface, Libertinus Serif, which is also the typeface of the PDF books. It is under the SIL Open Font License and served from the site itself. Code uses the monospace font of the system. KaTeX typesets the math at build time, so the pages need no script to show a formula.

## Build and preview

Install math3-agent once (it needs Python 3.14 and [uv](https://docs.astral.sh/uv/)), then run the commands in this folder, or give it with `--site`:

```sh
uv tool install --from git+https://github.com/tamnd/math3-agent mhb
mhb site build --check
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. The build needs Python 3, rsync, and Node with npm. On the first run it installs KaTeX with `npm ci` into `~/.cache/mhb/node`.

The two static figures of the home page are computed by `mhb site gen`, which writes them into `shell/index.html` between the `<!-- gen:NAME -->` markers. Run it after a change to the figure code in math3-agent (`site/gen.py`). `mhb site gen --check` fails when `shell/index.html` is not current, and `mhb site build --check` runs it too.

## The volumes on the web

The pages under `/read/` come from the handbook. `mhb site sync` takes [math3-handbook](https://github.com/tamnd/math3-handbook) at a branch, tag or commit (default `main`), draws its figures, writes a page for each chapter or section into `site/read/` with `shell/layout/page.html`, and then builds and checks the site:

```sh
mhb site sync                 # the handbook at main
mhb site sync --ref v0.1.0    # the handbook at a tag
mhb site deploy               # then deploy
```

The home page shows the written chapters of each volume. The build replaces the text between `<!-- read:CODE -->` and `<!-- /read:CODE -->` in the list of the first volumes with links to the pages, adds the other volumes with written chapters at `<!-- read:more -->`, and names a complete volume at `<!-- read:state -->`. Without `site/read/`, the home page stays as it is in `shell/index.html`. The figures of the home page name the program that draws them, in a `data-source` attribute and an HTML comment.

## Deploy

The site is served at https://math3.tamnd.com by the Cloudflare Worker `math3`, which serves the files of `public/` as static assets. The settings, with the custom domain, are in `wrangler.jsonc`.

```sh
mhb site deploy
```

The command builds and checks the site and then runs `npx -y wrangler@4 deploy` in this folder, which uploads the changed files and attaches the custom domain. It needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. When they are not in the environment, it reads them from `$HOME/data/.env`, or from the file in `MATH3_ENV`. It never prints them.

## License

The code of the site shell is under the MIT License, see [LICENSE](LICENSE). The text and the figures of Math 3.0, and the pages generated from them, are under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The fonts in `shell/fonts/` are under the SIL Open Font License 1.1, see the `OFL-*.txt` files next to them. KaTeX and its fonts are under the MIT License, see `public/katex/LICENSE.txt` after a build.
