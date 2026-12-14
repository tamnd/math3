# math3

This repository holds the website of Math 3.0 at https://math3.tamnd.com.

Math 3.0 is a handbook of all of mathematics, from counting to current research, by Duc-Tam Nguyen. Each volume has the text with complete proofs, the figures, exercises with solutions, and a Lean proof for each formal statement. The text lives in [math3-handbook](https://github.com/tamnd/math3-handbook), the Lean source in [math3-lean](https://github.com/tamnd/math3-lean), and the tools that check and build the books in [math3-agent](https://github.com/tamnd/math3-agent). This repository holds the shell of the site and the pages that the tools make from the books.

## Layout

| Path | Contents |
| --- | --- |
| `shell/` | The hand-written part of the site: `index.html`, `404.html`, `css/math3.css`, the fonts, the favicon, `robots.txt`, `sitemap.xml` and `_headers`. |
| `shell/layout/` | Page templates for the generated volume pages. The build does not copy them to the site. |
| `site/` | The generated pages of the volumes. It is empty until the first volume comes out. |
| `scripts/gen.py` | Computes the figure of the linear map and the map of levels and shelves, and writes them into `shell/index.html`. |
| `scripts/build.sh` | Builds the site into `public/`. |
| `scripts/check_site.py` | Checks the built pages: local links, language, title, figure titles, no inline scripts or styles, and the house style of the text. |
| `CNAME` | The domain of the site. |

The site has no scripts and no framework. The CSS is one file. The fonts are Source Serif 4 under the SIL Open Font License, served from the site itself. Light and dark follow the setting of the reader's system.

## Preview

```sh
scripts/build.sh --check
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. The build needs only Python 3 and rsync.

After a change to `scripts/gen.py`, run `python3 scripts/gen.py` to write the new figures into `shell/index.html`. `python3 scripts/gen.py --check` fails when `shell/index.html` is not current.

## License

The code of the site shell is under the MIT License, see [LICENSE](LICENSE). The text and the figures of Math 3.0, and the pages generated from them under `site/`, are under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The fonts in `shell/fonts/` are under the SIL Open Font License 1.1, see `shell/fonts/OFL.txt`.
