# math3

This repository holds the website of Math 3.0 at https://math3.tamnd.com. The volumes of each shelf have their own address, for example https://math3-a.tamnd.com for the shelf Algebra.

Math 3.0 is a handbook of all of mathematics, from counting to current research, by Duc-Tam Nguyen. Each volume has the text with complete proofs, the figures, exercises with solutions, and a Lean proof for each formal statement. The text lives in [math3-handbook](https://github.com/tamnd/math3-handbook), the Lean source in [math3-lean](https://github.com/tamnd/math3-lean), and the tools that check and build the books in [math3-agent](https://github.com/tamnd/math3-agent). This repository holds the static sources of the site; math3-agent builds the pages of the volumes from the books and deploys the site.

## Layout

| Path | Contents |
| --- | --- |
| `shell/` | The hand-written part of the site: `index.html` (the home page, a shelf of the books), `map/index.html` (the shelves, the levels and the reading paths), `about/index.html` (who the handbook is for, how a volume works, the author), `vi/` (the same pages in Vietnamese), `404.html`, `css/math3.css`, `css/read.css` (the pages of the volumes), `css/tales.css` (the tales), `css/classics.css` (the classics), `js/theme.js` (the light and dark switch), `js/figures.js` (the two moving figures), the fonts, the favicon, `robots.txt`, `sitemap.xml` and `_headers`. |
| `shell/tales/`, `shell/vi/tales/` | The tales: the shelf of the volumes, the covers, the plays, a page for each volume with the list of its tales, and a page for each tale. `tools/tales.py` writes them from a release of [math3-tales](https://github.com/tamnd/math3-tales). Do not edit them by hand. |
| `shell/classics/`, `shell/vi/classics/` | The classics: the list of the works, a page for each work, and the pages with the texts. `tools/classics.py` writes them from a release of [math3-classics](https://github.com/tamnd/math3-classics). Do not edit them by hand. |
| `shell/layout/` | `page.html`, the template of the generated pages of the volumes, and `tale.html`, the template of the tales and of the classics. The build does not copy them to the site. |
| `tools/tales.py` | Takes the tales of the latest release of math3-tales. |
| `tools/classics.py` | Takes the texts of the latest release of math3-classics. |
| `wrangler.jsonc` | The Worker `math3`: the folder of static assets and the domain math3.tamnd.com. |
| `.github/workflows/check.yml` | Installs math3-agent and runs the build with its checks. |
| `.github/workflows/tales.yml` | Looks for a new release of math3-tales, runs `tools/tales.py` and the checks, and commits the new pages to `main`. |
| `.github/workflows/classics.yml` | The same for a new release of math3-classics, with `tools/classics.py`. |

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

The static figures and the table of the shelves are computed by `mhb site gen`, which writes them into the pages of `shell/` between the `<!-- gen:NAME -->` markers (`about/index.html` and `map/index.html`). Run it after a change to the figure code in math3-agent (`site/gen.py`). `mhb site gen --check` fails when a computed part is not current, and `mhb site build --check` runs it too.

## The volumes on the web

The pages under `/read/` come from the handbook. `mhb site sync` takes [math3-handbook](https://github.com/tamnd/math3-handbook) at a branch, tag or commit (default `main`), draws its figures, writes a page for each chapter or section into `site/read/` with `shell/layout/page.html`, and then builds and checks the site:

```sh
mhb site sync                 # the handbook at main
mhb site sync --ref v0.1.0    # the handbook at a tag
mhb site deploy               # then deploy
```

The home page is a shelf of the books that have written chapters. The build fills three markers of `index.html` and `vi/index.html` from `site/read/volumes.json` (and `site/vi/read/volumes.json`): `<!-- shelf:css -->` becomes the link to the colours of the shelves, the text between `<!-- shelf:books -->` and `<!-- /shelf:books -->` becomes a row of covers for each stage (school, university, beyond) with the state of each book and its links, and the text between `<!-- shelf:next -->` and `<!-- /shelf:next -->` becomes the spines of the next volumes. Without `site/read/`, the home page keeps the link to `/read/` that is between the markers. Each cover is drawn from the data of its volume by math3-agent (`mhb/cover.py`): the colour of the shelf, the code, the title, the level and a picture for the shelf. The same cover is on the page of the volume and in its PDF and EPUB. The figures name the program that draws them, in a `data-source` attribute and an HTML comment.

## The tales

The tab Tales has the page [/tales/](https://math3.tamnd.com/tales/), and `/vi/tales/` in Vietnamese: the volumes of [math3-tales](https://github.com/tamnd/math3-tales) with their covers, the links to the PDF and EPUB files of the latest release, and each tale to read online with its play.

The workflow `tales.yml` runs every three hours. When math3-tales has a new release, `tools/tales.py` takes `math3-tales-web.zip`, compares it with `SHA256SUMS`, and writes the pages. The workflow also checks the attestation of the archive, builds the site and runs its checks. It commits only when all of this passes. The next deploy puts the pages online. The PDF and EPUB links always go to the latest release, so they need no commit.

```sh
python3 -I tools/tales.py           # take the latest release, if it is new
python3 -I tools/tales.py --force   # write the pages again, for example after a change of shell/layout/tale.html
```

The script reads the archive as data: it keeps only the tags and attributes that it knows, and the figures become `data:` URLs in the pages. A tale is at most three files, the two pages and the script of its play. Cloudflare takes at most 20,000 files, and the volumes of the handbook need most of them.

## The classics

The tab Classics has the page [/classics/](https://math3.tamnd.com/classics/), and `/vi/classics/` in Vietnamese: the old texts of [math3-classics](https://github.com/tamnd/math3-classics). Each work has a page with its versions, the PDF and EPUB files of the latest release, and the source. The reader can read the original, the English translation and the Vietnamese translation online. A label on each text says how it was checked.

The workflow `classics.yml` runs every three hours and works in the same way as the workflow of the tales. It makes the same checks, and it commits only when all of them pass.

```sh
python3 -I tools/classics.py           # take the latest release, if it is new
python3 -I tools/classics.py --force   # write the pages again, for example after a change of shell/layout/tale.html
```

The template and the list of the tabs are the same for the tales and the classics. The tabs are in `WORDS` in `tools/tales.py`. After a change of the tabs, run the two scripts with `--force`.

## Deploy

The site is served at https://math3.tamnd.com by the Cloudflare Worker `math3`, which serves the files of `public/` as static assets. The settings, with the custom domain, are in `wrangler.jsonc`.

Cloudflare takes at most 20,000 files for one site, so the pages of the volumes live on one site per shelf:

| Site | Contents |
| --- | --- |
| https://math3.tamnd.com | The home page, the map, the page about the handbook, the reading index, the tales and the classics, in both languages. |
| `math3-s`, `math3-f`, `math3-a`, `math3-n`, `math3-g`, `math3-p`, `math3-d`, `math3-c`, `math3-t`, each at `.tamnd.com` | The pages of the volumes of that shelf, in both languages. |

An old address such as https://math3.tamnd.com/read/a1/ redirects to the site of its shelf. The split is made while the site is built, with `MHB_SHELVES=1`; math3-agent makes the settings of each shelf site from `wrangler.jsonc`, with the letter of the shelf added to the name and the address.

```sh
mhb site deploy
```

The command builds and checks the site and then runs `npx -y wrangler@4 deploy` in this folder, which uploads the changed files and attaches the custom domain. It needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. When they are not in the environment, it reads them from `$HOME/data/.env`, or from the file in `MATH3_ENV`. It never prints them.

## License

The code of the site shell is under the MIT License, see [LICENSE](LICENSE). The text and the figures of Math 3.0, and the pages generated from them, are under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The fonts in `shell/fonts/` are under the SIL Open Font License 1.1, see the `OFL-*.txt` files next to them. KaTeX and its fonts are under the MIT License, see `public/katex/LICENSE.txt` after a build.
