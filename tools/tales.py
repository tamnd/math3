#!/usr/bin/env python3
"""Take the tales of the latest release of tamnd/math3-tales and write their pages into shell/.

    python3 -I tools/tales.py            take the latest release, if shell/ does not have it yet
    python3 -I tools/tales.py --force    write the pages again, for example after a change of the template
    python3 -I tools/tales.py --folder DIR   take DIR (it holds math3-tales-web.zip and SHA256SUMS), and no network

The release has math3-tales-web.zip, the web edition of the tales, and SHA256SUMS. The script checks the checksum and reads the archive as data: it
unpacks no file to the disk, it knows the names that it wants, and it keeps only the tags and the attributes that it knows. The formulas become
TeX, and the build of the site renders them with KaTeX as on the other pages. The figures go into the pages as data: URLs, because the host takes
at most 20,000 files.

It writes shell/tales/ (the shelf, a page for each volume, the covers, the plays and the English tales) and shell/vi/tales/ (the Vietnamese ones), with the
template shell/layout/tale.html. Do not edit these files by hand. Only the Python standard library.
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
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SHELL = ROOT / "shell"
SITE = "https://math3.tamnd.com"
LATEST = "https://github.com/tamnd/math3-tales/releases/latest/download"
ZIP = "math3-tales-web.zip"
LIMIT = 200_000_000     # bytes of the archive as it comes
UNPACKED = 1_000_000_000     # bytes of all its files: v0.12.1 has 215 million with eleven volumes
WORDS = {
    "en": dict(
        home="/", home_label="Math 3.0, home", skip="Skip to the content", sections="Sections", languages="Languages", dark="Dark",
        tabs=[("/", "Books"), ("/map/", "Map"), ("/tales/", "Tales"), ("/classics/", "Classics"), ("/about/", "About")], font="libertinus-serif-regular",
        title="Math 3.0 Tales", heading="The same mathematics, told as tales.",
        lede="Alice, Oliver, Professor Abel and a cat walk through the sections of the books. Read a volume here, with plays that you "
             "move with your finger, or take the PDF or the EPUB.",
        description="Tales for the sections of Math 3.0, with pictures, verses and small plays. Read them online, or take the PDF or the EPUB.",
        draft="These tales are drafts. If a sentence stops you, please <a href=\"https://github.com/tamnd/math3-tales/issues\">tell us where</a>.",
        chapter="Chapter", contents="All volumes", list="The tales of {code}", state="{n} of {all} tales", all_state="Complete, {n} tales",
        read="Start to read", read_short="Read",
        about_volume="{title}, volume {code} of the tales of Math 3.0: all chapters and tales, with the PDF and the EPUB.",
        levels={"elementary": "To read aloud", "middle": "Middle school", "high": "High school", "undergraduate": "University",
                "graduate": "Graduate school"},
        footer="All of mathematics, from counting to current research. By Duc-Tam Nguyen.",
        fine="<a href=\"https://github.com/tamnd/math3-tales\">Source of the tales</a>, {version}, under CC BY-NC-SA 4.0. The site sets no cookies and "
             "loads nothing from other sites.", around="Tales before and after", at="{title}, a tale of Math 3.0. {volume}, chapter {c}: {chapter}."),
    "vi": dict(
        home="/vi/", home_label="Math 3.0, trang chủ", skip="Chuyển đến nội dung", sections="Các phần", languages="Ngôn ngữ", dark="Tối",
        tabs=[("/vi/", "Sách"), ("/vi/tales/", "Truyện"), ("/vi/classics/", "Kinh điển"), ("/vi/about/", "Giới thiệu")], font="libertinus-serif-vi-regular",
        title="Truyện Xứ Toán", heading="Vẫn là toán học ấy, kể bằng truyện.",
        lede="Alice, Oliver, giáo sư Abel và một con mèo đi qua từng mục của bộ sách. Đọc ngay tại đây, với những trò chơi để bạn "
             "tự tay thử, hoặc tải bản PDF hay EPUB.",
        description="Truyện kể cho từng mục của Math 3.0, có tranh, thơ và trò chơi nhỏ. Đọc ngay trên mạng, hoặc tải bản PDF hay EPUB.",
        draft="Các truyện này còn là bản nháp. Nếu có câu nào làm bạn khựng lại, hãy <a href=\"https://github.com/tamnd/math3-tales/issues\">cho "
              "chúng tôi biết</a>.",
        chapter="Chương", contents="Tất cả các tập", list="Các truyện của {code}", state="{n}/{all} truyện", all_state="Trọn tập, {n} truyện",
        read="Bắt đầu đọc", read_short="Đọc",
        about_volume="{title}, tập {code} của Truyện Xứ Toán: mục lục các chương và các truyện, kèm bản PDF và EPUB.",
        levels={"elementary": "Đọc cho bé nghe", "middle": "Trung học cơ sở", "high": "Trung học phổ thông", "undergraduate": "Đại học",
                "graduate": "Sau đại học"},
        footer="Toàn bộ toán học, từ đếm số đến nghiên cứu hiện nay. Tác giả Duc-Tam Nguyen.",
        fine="<a href=\"https://github.com/tamnd/math3-tales\">Mã nguồn của các truyện</a>, {version}, theo giấy phép CC BY-NC-SA 4.0. Trang web "
             "không đặt cookie và không tải gì từ trang khác.", around="Truyện trước và truyện sau",
        at="{title}, một truyện trong bộ Truyện Xứ Toán. {volume}, chương {c}: {chapter}."),
}
OTHER = {"en": "vi", "vi": "en"}
NAME = {"en": "English", "vi": "Tiếng Việt"}
TAGS = {"p", "em", "strong", "h2", "h3", "h4", "div", "span", "br", "hr", "figure", "figcaption", "img", "blockquote", "table", "thead", "tbody",
        "tfoot", "tr", "th", "td", "ul", "ol", "li", "a", "code", "pre", "del", "sup", "sub", "section", "dl", "dt", "dd"}
VOID = {"br", "hr", "img"}
DROPPED = {"colgroup", "col"}       # they only set widths, and the CSP and the check of the site take no style attribute
KEPT = {"class", "id", "alt", "aria-hidden", "colspan", "rowspan", "start", "lang", "hreflang", "title", "role", "aria-label"}


def stop(text):
    sys.exit(f"tales: {text}")


def fetch(name):
    with urllib.request.urlopen(f"{LATEST}/{name}", timeout=120) as r:
        data = r.read(LIMIT + 1)
    if len(data) > LIMIT:
        stop(f"{name} is larger than {LIMIT} bytes")
    return data


def attribute(text):
    return html.escape(text, quote=False).replace('"', "&quot;")


class Edition:
    """The archive of the web edition: names and bytes."""

    def __init__(self, data):
        self.zip = zipfile.ZipFile(io.BytesIO(data))
        if sum(i.file_size for i in self.zip.infolist()) > UNPACKED:
            stop(f"{ZIP} unpacks to more than {UNPACKED} bytes")
        self.names = set(self.zip.namelist())

    def read(self, name):
        if name not in self.names:
            stop(f"{ZIP} has no {name}")
        return self.zip.read(name)

    def text(self, name):
        return self.read(name).decode("utf-8")


def picture(edition, name):
    """The data: URL of a figure, and its own title for a picture that has no alt text on the page."""
    svg = edition.text(name).strip()
    if not svg.startswith("<svg") or "<script" in svg:
        stop(f"{name} is not a plain SVG picture")
    title = re.search(r"<title>(.*?)</title>", svg, re.DOTALL)
    return "data:image/svg+xml," + quote(svg.replace('"', "'") if "'" not in svg else svg, safe=" ='/:;,()+!*@?$-_.~"), html.unescape(title[1]) if title else ""


class Tale(HTMLParser):
    """The text of a tale, from the page of the web edition, with only the tags and the attributes that the site wants."""

    def __init__(self, edition, name, code):
        super().__init__(convert_charrefs=True)
        self.edition, self.name, self.code = edition, name, code
        self.out, self.open, self.math, self.tex, self.note = [], [], None, [], False
        page = edition.text(name)
        body = re.search(r'<main>\s*<header>.*?</header>(.*)<nav class="way">', page, re.DOTALL)
        if not body:
            stop(f"{name} has no text between its header and its links")
        self.feed(body[1])
        self.close()
        if self.open or self.math:
            stop(f"{name}: <{(self.open or ['math'])[-1]}> stays open")
        self.body = re.sub(r"<p>\s*</p>\n?", "", "".join(self.out)).strip()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "math":
            self.math, self.tex = a.get("display", "inline"), []
        elif self.math:
            self.note = tag == "annotation"
        elif tag in DROPPED:
            pass
        elif tag not in TAGS:
            stop(f"{self.name}: the tag <{tag}> is not in the list of this script")
        else:
            keep = [(k, v or "") for k, v in attrs if k in KEPT]
            if tag == "a":
                keep.append(("href", self.link(a.get("href") or "")))
            if tag == "img":
                m = re.fullmatch(r"\.\./\.\./(\w+/[\d-]+/figs/[\w.-]+\.svg)", a.get("src") or "")
                if not m:
                    stop(f"{self.name}: the picture {a.get('src')} is not in the folder of the tale")
                source, title = picture(self.edition, m[1])
                keep = [("alt", a.get("alt") or title), ("src", source)]
            self.out.append(f"<{tag}" + "".join(f' {k}="{attribute(v)}"' for k, v in keep) + ">")
            if tag not in VOID:
                self.open.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and not self.math and tag not in DROPPED:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "math":
            tex = html.escape("".join(self.tex).strip(), quote=False)
            if not tex:
                stop(f"{self.name}: a formula has no TeX")
            if self.math == "block" and self.open and self.open[-1] == "p":
                self.out.append(f'</p>\n<div class="tex-d">{tex}</div>\n<p>')
            elif self.math == "block":
                self.out.append(f'<div class="tex-d">{tex}</div>')
            else:
                self.out.append(f'<span class="tex">{tex}</span>')
            self.math = None
        elif self.math:
            self.note = False
        elif tag not in VOID | DROPPED:
            if not self.open or self.open.pop() != tag:
                stop(f"{self.name}: </{tag}> closes nothing")
            self.out.append(f"</{tag}>")

    def handle_data(self, data):
        if not self.math:
            self.out.append(html.escape(data, quote=False))
        elif self.note:
            self.tex.append(data)

    def link(self, href):
        if re.match(r"https?://|#", href):      # also a link to a book of the site: a renamed section may not stop the build of the site
            return href
        m = re.fullmatch(r"(?:\.\./(\w+)/)?(\d\d-\d\d)\.html(#[\w-]+)?", href)
        if not m:
            stop(f"{self.name}: the link {href} goes to no tale")
        return f"{base(self.name[:2])}read/{m[1] or self.code}/{m[2]}/{m[3] or ''}"


def base(lang):
    return "/tales/" if lang == "en" else f"/{lang}/tales/"


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data if isinstance(data, bytes) else data.encode("utf-8"))


def fill(template, lang, at, version, **fields):
    """A page of the site at the address `at`, a path below /tales/."""
    w, other = WORDS[lang], OTHER[lang]
    here = base(lang) + at
    tabs = "".join(f'<li><a href="{u}"' + (' aria-current="page"' if u == here else ' aria-current="true"' if u == base(lang) else "") + f">{t}</a></li>"
                   for u, t in w["tabs"])
    values = {k: v for k, v in w.items() if isinstance(v, str)} | {
        "lang": lang, "tabs": tabs, "sheet": "tales", "canonical": SITE + here, "other": other, "other_name": NAME[other], "other_page": base(other) + at,
        "alternates": "\n".join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{base(j)}{at}">' for k, j in (("en", "en"), ("vi", "vi"), ("x-default", "en"))),
        "fine": w["fine"].format(version=html.escape(version))} | fields
    return re.sub(r"\{\{(\w+)\}\}", lambda m: values[m[1]], re.sub(r"<!--.*?-->\n", "", template, count=1, flags=re.DOTALL))


def first_page(v, lang):
    return f"{base(lang)}read/{v['code']}/{v['chapters'][0]['tales'][0]['page'][:-5]}/"


def files_of(v, k):
    """The links to the PDF and the EPUB of a volume in the language k."""
    return " ".join(f'<a href="{LATEST}/{f}">{x.upper()}</a>' for x, f in v["files"][k].items())


def count(v):
    return sum(len(c["tales"]) for c in v["chapters"])


def state(v, lang):
    w, n = WORDS[lang], count(v)
    return w["all_state" if n >= v["sections"] else "state"].format(n=n, all=v["sections"])


def index(data, lang):
    """The shelf: only the cover, the title and the links of each volume. The list of its tales is on the page of the volume."""
    w = WORDS[lang]
    books = "".join(f"""<li class="book">
<a class="book-cover" href="{base(lang)}read/{v['code']}/" tabindex="-1" aria-hidden="true"><img class="tale-cover" src="/tales/covers/{v['code']}-{lang}.svg" width="1200" height="1800" alt="" loading="lazy"></a>
<div class="book-text">
<p class="book-code">{v['code']}<span>{html.escape(w['levels'].get(v['level'], ''))}</span></p>
<h2 class="book-title" id="{v['code']}"><a href="{base(lang)}read/{v['code']}/">{html.escape(v['title'][lang])}</a></h2>
<p class="book-status">{state(v, lang)}</p>
<p class="book-links"><a href="{first_page(v, lang)}">{w['read_short']}</a> {files_of(v, lang)}</p>
</div>
</li>
""" for v in data["volumes"])
    return f'<section class="opening wrap">\n<h1>{w["heading"]}</h1>\n<p class="lede">{w["lede"]}</p>\n<p class="tale-draft">{w["draft"]}</p>\n</section>\n<div class="wrap">\n<ul class="books">\n{books}</ul>\n</div>'


def volume_page(v, lang):
    """The page of one volume: what it is about, the links, and the list of its chapters and tales."""
    w, code = WORDS[lang], v["code"]
    chapters = "".join(
        f'<h2>{w["chapter"]} {c["number"]}. {html.escape(c["title"][lang])}</h2>\n<ul>\n' + "".join(
            f'<li><a href="{base(lang)}read/{code}/{t["page"][:-5]}/"><span class="num">{c["number"]}.{t["number"]}</span> {html.escape(t["title"][lang])}</a></li>\n'
            for t in c["tales"]) + "</ul>\n" for c in v["chapters"])
    files = " ".join(f'<span><b lang="{k}">{NAME[k]}</b> {files_of(v, k)}</span>' for k in (lang, OTHER[lang]))
    return f"""<div class="wrap">
<section class="tale-volume">
<a class="tale-front" href="{first_page(v, lang)}" tabindex="-1" aria-hidden="true"><img class="tale-cover" src="/tales/covers/{code}-{lang}.svg" width="1200" height="1800" alt=""></a>
<div>
<p class="book-code">{code} <span>{html.escape(w['levels'].get(v['level'], ''))}</span></p>
<h1>{html.escape(v['title'][lang])}</h1>
<p>{html.escape(v['about'][lang])}</p>
<p class="tale-state">{state(v, lang)}</p>
<p class="tale-links"><a class="tale-start" href="{first_page(v, lang)}">{w['read']}</a> {files}</p>
{chapters}<p class="tale-back"><a href="{base(lang)}#{code}">{w['contents']}</a></p>
</div>
</section>
</div>"""


def shape(data):
    """The list must have the form that this script knows. All names in it become parts of paths."""
    if data.get("format") != 1:
        stop("tales.json has a format that this script does not know")
    if not re.fullmatch(r"[\w.-]+", data["version"]):
        stop("the version in tales.json is not a version")
    for v in data["volumes"]:
        names = [v["code"], *(f for k in WORDS for f in v["files"][k].values())]
        pages = [t["page"] for c in v["chapters"] for t in c["tales"]]
        if not re.fullmatch(r"[A-Z]+\d+", v["code"]) or not all(re.fullmatch(r"[\w.-]+", n) for n in names) or not pages \
                or not all(re.fullmatch(r"\d\d-\d\d\.html", p) for p in pages):
            stop(f"tales.json has a bad name in the volume {v['code']!r}")


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--folder", type=Path, help="read the archive and SHA256SUMS from this folder")
    p.add_argument("--force", action="store_true", help="write the pages again when the version is the same")
    args = p.parse_args()
    get = (lambda name: (args.folder / name).read_bytes()) if args.folder else fetch
    sums = dict(reversed(line.split(maxsplit=1)) for line in get("SHA256SUMS").decode("ascii").splitlines() if line.strip())
    want = sums.get(ZIP)
    mark = SHELL / "tales/release.json"
    have = json.loads(mark.read_text(encoding="utf-8")) if mark.exists() else {}
    if not want:
        stop(f"SHA256SUMS has no {ZIP}")
    if want == have.get("sha256") and not args.force:
        print(f"tales: shell/ has {have['version']}, the latest release")
        return
    data = get(ZIP)
    if hashlib.sha256(data).hexdigest() != want:
        stop(f"the checksum of {ZIP} is wrong")
    edition = Edition(data)
    if "tales.json" not in edition.names:
        print("tales: the latest release has no tales.json (it came with v0.3.0), so nothing changes")
        return
    data = json.loads(edition.text("tales.json"))
    shape(data)

    # First make every page, then replace the folders, so that a fault leaves the old pages.
    template = (SHELL / "layout/tale.html").read_text(encoding="utf-8")
    version, files, paths = data["version"], {}, [""]
    files["tales/js/tales.js"] = edition.read("kit/tales.js")
    for v in data["volumes"]:
        code = v["code"]
        for lang in WORDS:
            files[f"tales/covers/{code}-{lang}.svg"] = edition.read(f"covers/{code}-{lang}.svg")
        at = f"read/{code}/"
        paths.append(at)
        for lang, w in WORDS.items():
            title = v["title"][lang]
            files[f"{base(lang)[1:]}{at}index.html"] = fill(
                template, lang, at, version, title=f"{html.escape(title)}: {w['title']}", body=volume_page(v, lang), scripts="", page_class="tales-index", katex="",
                description=html.escape(w["about_volume"].format(title=title, code=code)))
        tales = [(c, t) for c in v["chapters"] for t in c["tales"]]
        for i, (c, t) in enumerate(tales):
            folder = t["page"][:-5]
            at = f"read/{code}/{folder}/"
            paths.append(at)
            if t["play"]:
                files[f"tales/js/{code}/{folder}.js"] = edition.read(f"{code}/{folder}/play.js")
            for lang, w in WORDS.items():
                title, volume = html.escape(t["title"][lang]), html.escape(v["title"][lang])
                around = []
                for j, rel, sign in ((i - 1, "prev", "← {}"), (i + 1, "next", "{} →")):
                    if 0 <= j < len(tales):
                        d, o = tales[j]
                        text = sign.format(f"{d['number']}.{o['number']} {html.escape(o['title'][lang])}")
                        around.append(f'<a rel="{rel}" href="{base(lang)}read/{code}/{o["page"][:-5]}/">{text}</a>')
                    else:
                        around.append("<span></span>")
                around.insert(1, f'<a href="{base(lang)}read/{code}/">{w["list"].format(code=code)}</a>')
                body = (f'<article class="tale {html.escape(v["level"])}">\n<header>\n<p class="kicker"><a href="{base(lang)}read/{code}/">{code} · {volume}</a> · '
                        f'{w["chapter"]} {c["number"]}. {html.escape(c["title"][lang])}</p>\n<h1>{title}</h1>\n</header>\n'
                        f'{Tale(edition, f"{lang}/{code}/{t["page"]}", code).body}\n</article>\n<nav class="tale-way" aria-label="{w["around"]}">{"".join(around)}</nav>')
                scripts = f'<script src="/tales/js/tales.js" defer></script>\n<script src="/tales/js/{code}/{folder}.js" defer></script>' if t["play"] else ""
                files[f"{base(lang)[1:]}{at}index.html"] = fill(
                    template, lang, at, version, title=f"{title}: {w['title']}", body=body, scripts=scripts, page_class="tale-page", katex='<link rel="stylesheet" href="/katex/katex.css">\n',
                    description=html.escape(w["at"].format(title=t["title"][lang], volume=v["title"][lang], c=c["number"], chapter=c["title"][lang])))
    for lang, w in WORDS.items():
        files[f"{base(lang)[1:]}index.html"] = fill(template, lang, "", version, body=index(data, lang), scripts="", page_class="tales-index", katex="")
    urls = "".join(f"  <url><loc>{SITE}{base(lang)}{at}</loc></url>\n" for at in paths for lang in WORDS)
    # The build of the site puts each */read/sitemap.xml into robots.txt.
    files["tales/read/sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'
    files["tales/release.json"] = json.dumps({"version": version, "sha256": want}, indent=1) + "\n"

    for folder in ("tales", "vi/tales"):
        shutil.rmtree(SHELL / folder, ignore_errors=True)
    for name, content in files.items():
        write(SHELL / name, content)
    print(f"tales: {version}, {len(paths) - 1 - len(data["volumes"])} tales, {len(files)} files, {sum(len(x) for x in files.values()) // 1024} KB")


if __name__ == "__main__":
    main()
