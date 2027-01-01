#!/usr/bin/env python3
"""Take the old texts of the latest release of tamnd/math3-classics and write their pages into shell/.

    python3 -I tools/classics.py            take the latest release, if shell/ does not have it yet
    python3 -I tools/classics.py --force    write the pages again, for example after a change of the template
    python3 -I tools/classics.py --folder DIR   take DIR (it holds math3-classics-web.zip and SHA256SUMS), and no network

The script checks the checksum and reads the archive as data: it unpacks no file to the disk, it knows the names that it wants, and it keeps only
the tags and the attributes that it knows. The formulas stay TeX, and the build of the site renders them with KaTeX as on the other pages.

It writes shell/classics/ (the list of the works, a page for each work, the English translation and the original) and shell/vi/classics/ (the same
in Vietnamese, with the Vietnamese translation), with the template shell/layout/tale.html. Do not edit these files by hand. Only the Python
standard library.
"""

import argparse
import hashlib
import html
import io
import json
import re
import shutil
import sys
import urllib.request
import zipfile
from html.parser import HTMLParser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tales import NAME, OTHER, SHELL, SITE, attribute, write
from tales import WORDS as FRAME

LATEST = "https://github.com/tamnd/math3-classics/releases/latest/download"
ZIP = "math3-classics-web.zip"
LIMIT = 100_000_000     # bytes of the archive as it comes
UNPACKED = 500_000_000     # bytes of all its files
WORDS = {
    "en": dict(
        title="Math 3.0 Classics", heading="Old mathematics, in the words of its authors.",
        lede="Each work has the original text, an English translation and a Vietnamese translation, made from the original. Read them here, or take "
             "the PDF or the EPUB.",
        description="Important old works of mathematics: the original text with a translation into English and Vietnamese. Read them online, or take the "
                    "PDF or the EPUB.",
        draft="A program copied and translated these texts. The label on each text says how it was checked. Did you find an error? Please "
              "<a href=\"https://github.com/tamnd/math3-classics/issues\">tell us where</a>.",
        fine="<a href=\"https://github.com/tamnd/math3-classics\">Source of the texts</a>, {version}. The page of each work gives its licence. The site "
             "sets no cookies and loads nothing from other sites.",
        original="Original", translation="English translation", read="Read", contents="Contents", about="About this text", back="All works", versions="Versions of the text",
        around="Sections before and after", about_work="{title}, {date}. The original text with an English and a Vietnamese translation.",
        about_text="{title}, {date}: {kind}."),
    "vi": dict(
        title="Toán học kinh điển", heading="Toán học ngày trước, qua lời của chính tác giả.",
        lede="Mỗi tác phẩm có nguyên văn, bản dịch tiếng Việt và bản dịch tiếng Anh, đều dịch thẳng từ nguyên văn. Đọc ngay tại đây, hoặc tải bản PDF "
             "hay EPUB.",
        description="Những tác phẩm quan trọng trong lịch sử toán học: nguyên văn kèm bản dịch tiếng Việt và tiếng Anh. Đọc ngay trên mạng, hoặc tải bản "
                    "PDF hay EPUB.",
        draft="Các văn bản này do chương trình máy tính chép lại và dịch. Nhãn ở đầu mỗi bản cho biết bản ấy đã được kiểm tra đến đâu. Nếu thấy "
              "lỗi, hãy <a href=\"https://github.com/tamnd/math3-classics/issues\">cho chúng tôi biết</a>.",
        fine="<a href=\"https://github.com/tamnd/math3-classics\">Mã nguồn của các văn bản</a>, {version}. Giấy phép được ghi ở trang của từng tác "
             "phẩm. Trang web không đặt cookie và không tải gì từ trang khác.",
        original="Nguyên văn", translation="Bản dịch tiếng Việt", read="Đọc", contents="Mục lục", about="Về văn bản này", back="Tất cả các tác phẩm", versions="Các bản của văn bản",
        around="Phần trước và phần sau", about_work="{title}, {date}. Nguyên văn kèm bản dịch tiếng Việt và tiếng Anh.",
        about_text="{title}, {date}: {kind}."),
}
LANGUAGE = {
    "en": dict(akk="Akkadian", ar="Arabic", de="German", egy="Egyptian", en="English", fa="Persian", fr="French", grc="Greek", he="Hebrew", it="Italian",
               ja="Japanese", la="Latin", lzh="Classical Chinese", nl="Dutch", ru="Russian", sa="Sanskrit", vec="Venetian", vi="Vietnamese", zh="Chinese"),
    "vi": dict(akk="tiếng Akkad", ar="tiếng Ả Rập", de="tiếng Đức", egy="tiếng Ai Cập cổ", en="tiếng Anh", fa="tiếng Ba Tư", fr="tiếng Pháp",
               grc="tiếng Hy Lạp cổ", he="tiếng Do Thái", it="tiếng Ý", ja="tiếng Nhật", la="tiếng La-tinh", lzh="chữ Hán", nl="tiếng Hà Lan",
               ru="tiếng Nga", sa="tiếng Phạn", vec="tiếng Veneto", vi="tiếng Việt", zh="tiếng Trung"),
}
INLINE = {"em", "strong", "span", "sup", "sub", "a", "code", "b", "i", "del"}
SHAPES = {"line", "polyline", "polygon", "circle", "ellipse", "path", "text"}
TAGS = INLINE | SHAPES | {"p", "h1", "h2", "h3", "h4", "div", "br", "hr", "figure", "figcaption", "blockquote", "table", "thead", "tbody", "tfoot", "tr", "th",
                          "td", "caption", "ul", "ol", "li", "pre", "section", "dl", "dt", "dd", "svg"}
VOID = {"br", "hr"}
DROPPED = {"colgroup", "col"}       # they only set widths, and the CSP and the check of the site take no style attribute
KEPT = {"class", "id", "aria-hidden", "colspan", "rowspan", "start", "lang", "dir", "title", "role", "aria-label"}
DRAWN = {"viewbox", "width", "height", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "d", "points", "fill", "stroke", "stroke-width",
         "stroke-dasharray", "font-size", "font-style", "text-anchor"}
CASE = {"viewbox": "viewBox"}       # HTMLParser makes the names of the attributes small


def stop(text):
    sys.exit(f"classics: {text}")


def fetch(name):
    with urllib.request.urlopen(f"{LATEST}/{name}", timeout=120) as r:
        data = r.read(LIMIT + 1)
    if len(data) > LIMIT:
        stop(f"{name} is larger than {LIMIT} bytes")
    return data


class Text(HTMLParser):
    """One piece of the web edition, with only the tags and the attributes that the site wants."""

    def __init__(self, name, page):
        super().__init__(convert_charrefs=True)
        self.name, self.out, self.open, self.math, self.tex = name, [], [], None, []
        self.feed(page)
        self.close()
        if self.open or self.math:
            stop(f"{name}: <{self.open[-1][0] if self.open else 'math'}> stays open")
        body = "".join(self.out)
        while body != (body := re.sub(r"<(em|strong|span)>\s*</\1>|<p(?: class=\"cont\")?>\s*</p>\n?", "", body)):
            pass
        self.body = body.strip()

    def start(self, tag, keep):
        self.out.append(f"<{tag}" + "".join(f' {k}="{attribute(v)}"' for k, v in keep) + ">")

    def handle_starttag(self, tag, attrs):
        a = {k: v or "" for k, v in attrs}
        classes = a.get("class", "").split()
        if self.math:
            stop(f"{self.name}: a tag <{tag}> is in a formula")
        if tag == "span" and "math" in classes:
            self.math, self.tex = "display" if "display" in classes else "inline", []
        elif tag in DROPPED:
            pass
        elif tag not in TAGS:
            stop(f"{self.name}: the tag <{tag}> is not in the list of this script")
        else:
            known = KEPT | DRAWN if tag in SHAPES | {"svg"} else KEPT
            keep = [(CASE.get(k, k), v) for k, v in a.items() if k in known]
            if tag == "a":
                keep.append(("href", self.link(a.get("href", ""))))
            self.start(tag, keep)
            if tag not in VOID:
                self.open.append((tag, [(k, v) for k, v in keep if k != "id"]))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID | DROPPED:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if self.math:
            self.formula()
        elif tag not in VOID | DROPPED:
            if not self.open or self.open.pop()[0] != tag:
                stop(f"{self.name}: </{tag}> closes nothing")
            self.out.append(f"</{tag}>")

    def formula(self):
        tex = html.escape("".join(self.tex).strip(), quote=False)
        if not tex:
            stop(f"{self.name}: a formula has no TeX")
        if self.math == "inline":
            self.out.append(f'<span class="tex">{tex}</span>')
        else:       # a block may not stand in a paragraph, so the paragraph stops before it and goes on after it
            n = len(self.open)
            while n and self.open[n - 1][0] in INLINE | {"p"}:
                n -= 1
            around = self.open[n:]
            self.out += [f"</{t}>" for t, _ in reversed(around)]
            self.out.append(f'\n<div class="tex-d">{tex}</div>\n')
            for t, keep in around:
                self.start(t, [("class", "cont")] if t == "p" else keep)
        self.math = None

    def handle_data(self, data):
        if self.math:
            self.tex.append(data)
        else:
            self.out.append(html.escape(data, quote=False))

    def link(self, href):
        if re.match(r"https?://|#", href):
            return href
        m = re.fullmatch(r"(\d\d)\.html(#[\w-]+)?", href)
        if not m:
            stop(f"{self.name}: the link {href} goes to no page")
        return f"../{m[1]}/{m[2] or ''}"


def base(lang):
    return "/classics/" if lang == "en" else f"/{lang}/classics/"


def fill(template, lang, at, version, other_at=None, **fields):
    """A page of the site at the address `at`, a path below /classics/. `other_at` is the same page in the other language."""
    f, w, other = FRAME[lang], WORDS[lang], OTHER[lang]
    here, there = base(lang) + at, base(other) + (at if other_at is None else other_at)
    address = {lang: here, other: there}
    tabs = "".join(f'<li><a href="{u}"' + (' aria-current="page"' if u == here else ' aria-current="true"' if u == base(lang) else "") + f">{t}</a></li>"
                   for u, t in f["tabs"])
    values = {k: v for k, v in (f | w).items() if isinstance(v, str)} | {
        "lang": lang, "tabs": tabs, "sheet": "classics", "scripts": "", "canonical": SITE + here, "other": other, "other_name": NAME[other], "other_page": there,
        "alternates": "\n".join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{address[j]}">' for k, j in (("en", "en"), ("vi", "vi"), ("x-default", "en"))),
        "fine": w["fine"].format(version=html.escape(version))} | fields
    return re.sub(r"\{\{(\w+)\}\}", lambda m: values[m[1]], re.sub(r"<!--.*?-->\n", "", template, count=1, flags=re.DOTALL))


def date(work, lang):
    """The date of a work. The catalogue has it in English words, and the years as numbers."""
    if lang == "en":
        return work["date"]
    a, b = work["years"]
    if b < 0 or a > 0:
        text = str(abs(a)) if a == b else f"{abs(a)} đến {abs(b)}"
        text += " TCN" if b < 0 else ""
    else:
        text = f"{-a} TCN đến {b}"
    return ("khoảng " if work["date"].startswith("c. ") else "") + text


def title(part, tag="span"):
    return f'<{tag} lang="{part["lang"]}" dir="auto">{html.escape(part["title"])}</{tag}>'


def version_name(work, key, lang):
    """The name of one version of the text, in the language of the page."""
    part = work["parts"][key]
    if key != "orig":
        return NAME[key]
    spoken = LANGUAGE[lang].get(part["lang"])
    return WORDS[lang]["original"] + (f", {spoken}" if spoken else "")


def first(work, key):
    return work["parts"][key]["sections"][0]["number"]


def address(name, work, key, lang, number=None):
    """The page of a section. A translation is on the side of the site that has its language, and the original is on both sides."""
    side = lang if key == "orig" else key
    return f"{base(side)}read/{name}/{key}/{number or first(work, key)}/"


def order(work, lang):
    return [k for k in (lang, "orig", OTHER[lang]) if k in work["parts"]]


def downloads(part):
    return " ".join(f'<a href="{LATEST}/{f}">{k.upper()}</a>' for k, f in part["files"].items())


def heading(work, lang):
    part = work["parts"].get(lang)
    return html.escape(part["title"] if part else work["title"][lang])


def reading(name, work, lang, here=None):
    """The links to the versions of the text. `here` is the version of this page."""
    out = []
    for k in order(work, lang):
        mark = ' aria-current="true"' if k == here else ""
        out.append(f'<a href="{address(name, work, k, lang)}"{mark}>{version_name(work, k, lang)}</a>')
    return " ".join(out)


def index(works, lang):
    """All works, the oldest one first."""
    w = WORDS[lang]
    rows = ""
    for name, work in works:
        orig = f'<p class="work-orig">{title(work["parts"]["orig"])}</p>\n' if "orig" in work["parts"] else ""
        by = f'<p class="work-by">{html.escape(", ".join(work["authors"]))}</p>\n' if work["authors"] else ""
        rows += f"""<li class="work" id="{name}">
<p class="work-date">{html.escape(date(work, lang))}</p>
<div>
<h2><a href="{base(lang)}read/{name}/">{heading(work, lang)}</a></h2>
{orig}{by}<p>{html.escape(work["why"].get(lang, ""))}</p>
<p class="work-links">{reading(name, work, lang)}</p>
</div>
</li>
"""
    return (f'<section class="opening wrap">\n<h1>{w["heading"]}</h1>\n<p class="lede">{w["lede"]}</p>\n<p class="classic-note">{w["draft"]}</p>\n</section>\n'
            f'<div class="wrap">\n<ol class="works">\n{rows}</ol>\n</div>')


def work_page(name, work, lang, about):
    """The page of one work: what it is, the versions with their labels and files, the contents, and where the text comes from."""
    w = WORDS[lang]
    orig = f'<p class="work-orig">{title(work["parts"]["orig"])}</p>\n' if "orig" in work["parts"] else ""
    by = ", ".join([*(html.escape(a) for a in work["authors"]), html.escape(date(work, lang))])
    versions = "".join(f"""<li>
<h2><a href="{address(name, work, k, lang)}">{version_name(work, k, lang)}</a></h2>
<p>{html.escape(work["parts"][k]["label"][lang])}</p>
<p class="work-links"><a class="classic-start" href="{address(name, work, k, lang)}">{w["read"]}</a> {downloads(work["parts"][k])}</p>
</li>
""" for k in order(work, lang))
    key = lang if lang in work["parts"] else "orig"
    sections = work["parts"][key]["sections"]
    contents = ""
    if len(sections) > 1:
        contents = f'<h2>{w["contents"]}</h2>\n<ol class="classic-contents">\n' + "".join(
            f'<li><a href="{address(name, work, key, lang, s["number"])}">{html.escape(s["title"])}</a></li>\n' for s in sections) + "</ol>\n"
    return f"""<div class="wrap classic-work">
<p class="kicker"><a href="{base(lang)}#{name}">{w["title"]}</a></p>
<h1>{heading(work, lang)}</h1>
{orig}<p class="work-by">{by}</p>
<p class="lede">{html.escape(work["why"].get(lang, ""))}</p>
<ul class="versions">
{versions}</ul>
{contents}<h2>{w["about"]}</h2>
<div class="classic-about">
{about}
</div>
<p class="classic-back"><a href="{base(lang)}">{w["back"]}</a></p>
</div>"""


def section_page(name, work, key, lang, i, body):
    w, part = WORDS[lang], work["parts"][key]
    sections = part["sections"]
    around = []
    for j, rel, sign in ((i - 1, "prev", "← {}"), (i + 1, "next", "{} →")):
        if 0 <= j < len(sections):
            around.append(f'<a rel="{rel}" href="{address(name, work, key, lang, sections[j]["number"])}">{sign.format(html.escape(sections[j]["title"]))}</a>')
        else:
            around.append("<span></span>")
    around.insert(1, f'<a href="{base(lang)}read/{name}/">{w["about"]}</a>')
    by = " · ".join([*(html.escape(a) for a in work["authors"]), html.escape(date(work, lang))])
    return f"""<article class="classic">
<header>
<p class="kicker"><a href="{base(lang)}read/{name}/">{heading(work, lang)}</a> · {by}</p>
{title(sections[i] | {"lang": part["lang"]}, "h1")}
<nav class="versions-nav" aria-label="{w["versions"]}">{reading(name, work, lang, key)}</nav>
<p class="classic-label">{html.escape(part["label"][lang])}</p>
</header>
<div class="classic-text" lang="{part["lang"]}">
{body}
</div>
</article>
<nav class="classic-way" aria-label="{w["around"]}">{"".join(around)}</nav>"""


def shape(data):
    """The list must have the form that this script knows. All names in it become parts of paths."""
    if not re.fullmatch(r"[\w.-]+", data["version"]):
        stop("the version in works.json is not a version")
    for name, work in data["works"].items():
        parts = work["parts"]
        files = [f for p in parts.values() for f in p["files"].values()]
        numbers = [s["number"] for p in parts.values() for s in p["sections"]]
        good = re.fullmatch(r"[a-z0-9-]+", name) and parts and set(parts) <= {"orig", "en", "vi"} and all(p["sections"] for p in parts.values())
        if not good or not all(re.fullmatch(r"[a-z0-9-]+\.(pdf|epub)", f) for f in files) or not all(re.fullmatch(r"\d\d", n) for n in numbers) \
                or not all(re.fullmatch(r"[a-z]{2,3}(-[A-Za-z]+)*", p["lang"]) for p in parts.values()):
            stop(f"works.json has a bad name in the work {name!r}")


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--folder", type=Path, help="read the archive and SHA256SUMS from this folder")
    p.add_argument("--force", action="store_true", help="write the pages again when the version is the same")
    args = p.parse_args()
    get = (lambda name: (args.folder / name).read_bytes()) if args.folder else fetch
    sums = dict(reversed(line.split(maxsplit=1)) for line in get("SHA256SUMS").decode("ascii").splitlines() if line.strip())
    want = sums.get(ZIP)
    mark = SHELL / "classics/release.json"
    have = json.loads(mark.read_text(encoding="utf-8")) if mark.exists() else {}
    if not want:
        stop(f"SHA256SUMS has no {ZIP}")
    if want == have.get("sha256") and not args.force:
        print(f"classics: shell/ has {have['version']}, the latest release")
        return
    data = get(ZIP)
    if hashlib.sha256(data).hexdigest() != want:
        stop(f"the checksum of {ZIP} is wrong")
    pack = zipfile.ZipFile(io.BytesIO(data))
    if sum(i.file_size for i in pack.infolist()) > UNPACKED:
        stop(f"{ZIP} unpacks to more than {UNPACKED} bytes")

    def text(name):
        if name not in pack.namelist():
            stop(f"{ZIP} has no {name}")
        return pack.read(name).decode("utf-8")

    data = json.loads(text("works.json"))
    shape(data)
    works = sorted(data["works"].items(), key=lambda x: (x[1]["years"], x[0]))

    # First make every page, then replace the folders, so that a fault leaves the old pages.
    template = (SHELL / "layout/tale.html").read_text(encoding="utf-8")
    version, files, urls = data["version"], {}, [base(lang) for lang in WORDS]
    katex = '<link rel="stylesheet" href="/katex/katex.css">\n'

    def page(lang, at, **fields):
        files[f"{base(lang)[1:]}{at}index.html"] = fill(template, lang, at, version, **fields)

    for lang, w in WORDS.items():
        page(lang, "", body=index(works, lang), page_class="classics-index", katex="")
        for name, work in works:
            key = lang if lang in work["parts"] else "orig"
            called, when = heading(work, lang), html.escape(date(work, lang))
            about = re.sub(r'^<h1 id="about">.*?</h1>\s*', "", Text(f"{name}/{key}/about.html", text(f"{name}/{key}/about.html")).body, flags=re.DOTALL)
            page(lang, f"read/{name}/", title=f"{called}: {w['title']}", body=work_page(name, work, lang, about), page_class="classics-index", katex=katex,
                 description=html.escape(w["about_work"].format(title=html.unescape(called), date=date(work, lang))))
            urls.append(f"{base(lang)}read/{name}/")
            for k in {lang, "orig"} & set(work["parts"]):
                kind = version_name(work, k, lang) if k == "orig" else w["translation"]
                for i, s in enumerate(work["parts"][k]["sections"]):
                    body = Text(f"{name}/{k}/{s['number']}.html", text(f"{name}/{k}/{s['number']}.html")).body
                    other = f"read/{name}/{OTHER[lang] if k == lang and OTHER[lang] in work['parts'] else 'orig'}/{s['number']}/"
                    page(lang, f"read/{name}/{k}/{s['number']}/", other_at=other, title=f"{html.escape(s['title'])}: {w['title']}", katex=katex,
                         body=section_page(name, work, k, lang, i, body), page_class="classic-page",
                         description=html.escape(w["about_text"].format(title=html.unescape(called), date=html.unescape(when), kind=kind)))
                    urls.append(f"{base(lang)}read/{name}/{k}/{s['number']}/")
    places = "".join(f"  <url><loc>{SITE}{u}</loc></url>\n" for u in urls)
    # The build of the site puts each */read/sitemap.xml into robots.txt.
    files["classics/read/sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{places}</urlset>\n'
    files["classics/release.json"] = json.dumps({"version": version, "sha256": want}, indent=1) + "\n"

    for folder in ("classics", "vi/classics"):
        shutil.rmtree(SHELL / folder, ignore_errors=True)
    for name, content in files.items():
        write(SHELL / name, content)
    print(f"classics: {version}, {len(works)} works, {len(files)} files, {sum(len(x) for x in files.values()) // 1024} KB")


if __name__ == "__main__":
    main()
