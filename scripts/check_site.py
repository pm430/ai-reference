"""Validate generated site links and search index, without contacting external sites."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

BASE = "/ai-reference/"
ORIGIN = "https://pm430.github.io"


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = []
        self.article = False
        self.glossary_ids = set()
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = (attrs.get("class") or "").split()
        anchor = attrs.get("id")
        if anchor:
            self.ids.add(anchor)
            if "glossary-card" in classes:
                self.glossary_ids.add(anchor)
        if "post-page" in classes:
            self.article = True
        for name in ("href", "src"):
            if attrs.get(name):
                self.links.append(attrs[name])


def page_url(root, path):
    name = path.relative_to(root).as_posix()
    return BASE + (name[:-len("index.html")] if name.endswith("index.html") else name)


def check_site(root):
    pages = {page_url(root, p): Page(p.read_text(encoding="utf-8"))
             for p in root.rglob("*.html")}
    errors = []
    checked = 0
    local_sections = {p.name for p in root.iterdir() if p.is_dir()}

    def check_url(source, target):
        nonlocal checked
        url = urlsplit(urljoin(ORIGIN + source, target))
        if url.netloc != urlsplit(ORIGIN).netloc or url.scheme not in ("http", "https"):
            return
        path = unquote(url.path)
        if not path.startswith(BASE):
            first = path.strip("/").split("/", 1)[0]
            if first in local_sections:
                errors.append(f"{source}: missing site base path {target}")
            return  # Other sites owned by the same GitHub Pages account.
        checked += 1
        rel = path[len(BASE):]
        disk_path = root / rel
        if disk_path.is_dir():
            disk_path = disk_path / "index.html"
        if not disk_path.is_file():
            errors.append(f"{source}: missing {target}")
            return
        if url.fragment and disk_path.suffix == ".html":
            page = pages.get(page_url(root, disk_path))
            if page and unquote(url.fragment) not in page.ids:
                errors.append(f"{source}: missing anchor {target}")

    for path, page in pages.items():
        for link in page.links:
            check_url(path, link)

    rows = json.loads((root / "search.json").read_text(encoding="utf-8"))
    expected_articles = {path for path, page in pages.items() if page.article}
    glossary = pages.get(BASE + "pages/glossary/")
    expected_terms = {BASE + "pages/glossary/#" + key for key in glossary.glossary_ids} if glossary else set()
    actual_articles, actual_terms = set(), set()
    urls = []
    for row in rows:
        if not isinstance(row, dict) or not all(isinstance(row.get(k), str)
            for k in ("title", "category", "tags", "url", "date", "excerpt", "kind")):
            errors.append("search.json: invalid row schema")
            continue
        if not row["title"].strip():
            errors.append("search.json: empty title")
        target = row["url"]
        urls.append(target)
        if not target.startswith(BASE):
            errors.append(f"search.json: non-site target {target}")
        elif row["kind"] == "article":
            actual_articles.add(target)
        elif row["kind"] == "glossary":
            actual_terms.add(target)
        else:
            errors.append(f"search.json: unknown row kind {row['kind']}")
        check_url(BASE, target)
    for label, expected, actual in (
        ("article", expected_articles, actual_articles),
        ("glossary", expected_terms, actual_terms),
    ):
        if not expected:
            errors.append(f"search.json: no generated {label} pages")
        for path in sorted(expected - actual):
            errors.append(f"search.json: missing {label} {path}")
        for path in sorted(actual - expected):
            errors.append(f"search.json: unexpected {label} {path}")
    errors.extend(f"search.json: duplicated {url}" for url, count in Counter(urls).items() if count > 1)
    print(f"HTML pages: {len(pages)}, internal links/anchors: {checked}, "
          f"articles indexed: {len(actual_articles)}, glossary terms indexed: {len(actual_terms)}")
    return errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site_dir", type=Path)
    errors = check_site(parser.parse_args().site_dir.resolve())
    for error in errors:
        print(error)
    print(f"Errors: {len(errors)}")
    raise SystemExit(bool(errors))
