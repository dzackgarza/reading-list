"""Exercise the built catalogue in Chromium (Playwright is a test-only tool)."""

import argparse
from contextlib import contextmanager
from datetime import date
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from threading import Thread
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

PROJECT = Path(__file__).resolve().parents[1]
BASE = "/reading-list"
SIZE = 20


def fixtures():
    rows = []
    for i in range(247):
        row = dict(
            id=f"fixture-{i:03}",
            title=f"Fixture {i}",
            authors=[f"Author {i % 11}", "Coauthor"] if i % 4 else [],
            tags=["Lattices" if i % 2 else "Algebra"],
            format="paper" if i % 3 else "preprint",
            addedDate=date(2026, 11, i % 28 + 1).isoformat(),
        )
        if i % 5:
            row["year"] = 1980 + i % 21
        rows.append(row)
    rows[0].update(title="  Étalé <&> \\(x\\)  ", authors=["  Doe, Zoe", "A&B"])
    rows[1].update(title="ÉTALÉ <&> \\(x\\)", authors=["Doe, Amy"], addedDate=rows[0]["addedDate"])
    rows[1].pop("year", None)
    rows[2].update(title="  Fixture 2  ", authors=["Comma, Name", "Second <author>"])
    rows[3].update(title="fixture 2", authors=["Comma, Name", "Second <author>"],
                   addedDate=rows[2]["addedDate"], year=rows[2]["year"])
    return rows


def build_fixture(project, work, rows):
    work.mkdir()
    for name in ("src", "public", "scripts", "package.json", "astro.config.mjs",
                 "remark-base-links.mjs", "tsconfig.json"):
        source = project / name
        if source.is_dir():
            shutil.copytree(source, work / name)
        else:
            shutil.copy2(source, work / name)
    (work / "node_modules").symlink_to((project / "node_modules").resolve(), target_is_directory=True)
    content = work / "src/content/reading"
    shutil.rmtree(content)
    content.mkdir()
    for row in rows:
        fields = {key: value for key, value in row.items() if key != "id"}
        fields.update(url=f"https://example.com/{row['id']}", reason=r"Math: \(x^2\).")
        text = "\n".join(f"{key}: {json.dumps(value, ensure_ascii=False)}" for key, value in fields.items())
        (content / f"{row['id']}.md").write_text(f"---\n{text}\n---\nFixture notes.\n", encoding="utf-8")
    subprocess.run(["npm", "run", "build"], cwd=work,
                   env={**os.environ, "BASE_PATH": BASE, "ASTRO_TELEMETRY_DISABLED": "1"}, check=True)
    return work / "dist"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def serving(dist, root):
    root.mkdir()
    (root / BASE.strip("/")).symlink_to(dist.resolve(), target_is_directory=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(root))) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}{BASE}"
        finally:
            server.shutdown()
            thread.join()


def ids(page):
    return page.locator("#works article h2 a, #works article h3 a").evaluate_all(
        "(links) => links.map(a => new URL(a.href).pathname.split('/').filter(Boolean).at(-1))"
    )


def expected(page, rows, criteria):
    return page.evaluate("""([rows, [q, subject, format, order]]) => {
        const collator = new Intl.Collator('en', {sensitivity:'base', numeric:true});
        const title = row => row.title.trim();
        const authors = row => row.authors.join(', ').trim();
        const first = row => authors(row).split(', ')[0];
        const compare = (a,b) => {
            const yearOrder = order === 'oldest' || order === 'newest';
            if (yearOrder && Boolean(a.year) !== Boolean(b.year)) return a.year ? -1 : 1;
            if (yearOrder && a.year && a.year !== b.year)
                return (order === 'oldest' ? 1 : -1) * (a.year - b.year);
            if (order === 'author') {
                const c = collator.compare(first(a),first(b));
                if (c) return c;
            }
            if (order === '' && a.addedDate !== b.addedDate)
                return b.addedDate.localeCompare(a.addedDate);
            return collator.compare(title(a), title(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
        };
        const term = q.trim().toLowerCase();
        return rows.filter(r => [title(r), authors(r), ...r.tags].join(' ').toLowerCase().includes(term)
            && (!subject || r.tags.includes(subject)) && (!format || r.format === format))
            .sort(compare).map(r => r.id);
    }""", [rows, criteria])


def check_page(page, matches, number):
    pages = (len(matches) + SIZE - 1) // SIZE
    start = (number - 1) * SIZE
    visible = matches[start:start + SIZE]
    assert ids(page) == visible, (number, ids(page), visible)
    label = f"{len(matches)} {'work' if len(matches) == 1 else 'works'}"
    if pages > 1:
        label = f"{start + 1}–{start + len(visible)} of {label}"
    assert page.locator("output").text_content() == label, (page.locator("output").text_content(), label)
    assert page.locator("nav[aria-label='Reading list pages']").is_visible() == (pages > 1)
    assert page.locator("#previous").is_disabled() == (number == 1)
    assert page.locator("#next").is_disabled() == (number >= pages)
    assert page.locator("#empty").is_visible() == (not matches)
    assert page.locator("[name=page] option").count() == pages


def apply(page, criteria):
    query, subject, format, order = criteria
    page.locator("search input").fill(query)
    page.locator("[name=subject]").select_option(subject)
    page.locator("[name=format]").select_option(format)
    page.locator("[name=sort]").select_option(order)


def exercise_fixture(browser, url, rows, *, fixed=True):
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    if not fixed:
        mathjax = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js"
        page.route(mathjax, lambda route: route.fulfill(
            content_type="application/javascript",
            body="""document.addEventListener('DOMContentLoaded', () => {
                const script = document.createElement('script');
                script.src = """ + json.dumps(mathjax + "?after-archive=1") + """;
                document.head.append(script);
            }, {once: true});"""))
    page.goto(url + "/reading/")
    page.wait_for_function("document.querySelector('[name=page]').options.length > 1")
    if fixed:
        assert page.locator("#works article[data-archive]").count() == SIZE
        page.evaluate("window.originalCard = document.querySelector('#works article')")
    page.locator("#works mjx-container svg").first.wait_for(timeout=30000)
    cases = [
        ("", "", "", order) for order in ("", "newest", "oldest", "title", "author")
    ] + [
        ("  aUtHoR 2  ", "", "", "author"), ("COAUTHOR", "Lattices", "paper", "newest"),
        ("algebra", "Algebra", "preprint", "oldest"), ("<aUthOr>", "", "", "title"),
        ("a&b", "", "", ""), (r"\(x\)", "", "", "title"),
        ("ÉTALÉ <&>", "", "", "author"), ("fixture 2", "", "", "title"),
        ("", "Lattices", "preprint", ""), ("DOe, amy", "", "", ""),
        ("not present anywhere", "", "", ""),
    ]
    results = []
    for criteria in cases:
        apply(page, criteria)
        print(f"Checking {criteria} ({'fixed' if fixed else 'baseline'})", flush=True)
        matches = expected(page, rows, criteria)
        pages = max(1, (len(matches) + SIZE - 1) // SIZE)
        actual = []
        for number in range(1, pages + 1):
            if number > 1:
                page.locator("[name=page]").select_option(str(number))
            check_page(page, matches, number)
            actual.extend(ids(page))
        results.append(actual)
    page.locator("search button").click()
    matches = expected(page, rows, ("", "", "", ""))
    check_page(page, matches, 1)
    if fixed:
        assert page.evaluate("window.originalCard === document.querySelector('#works article')")
    page.locator("#next").click()
    check_page(page, matches, 2)
    page.locator("#previous").click()
    check_page(page, matches, 1)
    apply(page, ("", "Lattices", "paper", "title"))
    matches = expected(page, rows, ("", "Lattices", "paper", "title"))
    page.locator("[name=page]").select_option("2")
    check_page(page, matches, 2)
    page.wait_for_function("Math.abs(document.querySelector('search').getBoundingClientRect().top) < 5")
    assert parse_qs(urlsplit(page.url).query) == {
        "subject": ["Lattices"], "format": ["paper"], "sort": ["title"], "page": ["2"]
    }
    page.reload()
    page.wait_for_function("document.querySelector('[name=page]').value === '2'")
    check_page(page, matches, 2)
    link = page.locator("#works article h2 a").first
    href = link.get_attribute("href")
    link.click()
    page.wait_for_url("**" + href)
    assert page.locator("h1").count() == 1
    page.go_back()
    page.wait_for_function("document.querySelector('[name=page]').value === '2'")
    check_page(page, matches, 2)
    page.locator("search button").click()
    assert not urlsplit(page.url).query
    assert not errors, errors
    page.close()

    with browser.new_context(java_script_enabled=False) as context:
        static = context.new_page()
        static.goto(url + "/reading/")
        assert len(ids(static)) == len(rows)
        if fixed:
            assert static.locator("#works article[data-archive]").count() == len(rows)
            payloads = static.locator("#works article").evaluate_all(
                "(cards) => cards.map(card => JSON.parse(card.dataset.archive))")
            assert len({row["id"] for row in payloads}) == len(rows)
            sample = next(row for row in payloads if row["id"] == "fixture-000")
            assert sample["title"] == rows[0]["title"].strip()
            assert sample["year"] is None
            assert sample["author"] == "Doe"
        static.goto(url + "/")
        assert static.locator("article.reading-entry").count() == 8
        if fixed:
            assert static.locator("article[data-archive]").count() == 0
    if fixed:
        page = browser.new_page()
        def change_markup(route):
            response = route.fetch()
            html = response.text()
            html = re.sub(r"<h2([^>]*)>(<a[^>]*>).*?</a></h2>", r"<h3\1>\2Presentation only</a></h3>", html)
            html = re.sub(r'(<div class="reading-entry-authors"[^>]*>).*?</div>', r"\1Display only</div>", html)
            route.fulfill(response=response, body=html)
        page.route(url + "/reading/", change_markup)
        page.goto(url + "/reading/")
        page.wait_for_function("document.querySelector('[name=page]').options.length > 1")
        assert page.locator("#works article h2").count() == 0
        criteria = ("<author>", "", "", "author")
        apply(page, criteria)
        check_page(page, expected(page, rows, criteria), 1)
        page.close()
    return results


def exercise_late_mathjax(browser, url):
    """Load the real typesetter after paging has detached the other cards."""
    page = browser.new_page()
    mathjax = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js"
    page.route(mathjax, lambda route: route.fulfill(content_type="application/javascript", body=""))
    page.goto(url + "/reading/")
    expect(page.locator("#works article")).to_have_count(SIZE)
    page.add_script_tag(url=mathjax + "?after-archive=1")
    page.evaluate("MathJax.startup.promise.then(() => true)")
    formula = page.locator("#works article").first.locator("p mjx-container svg")
    expect(formula).to_be_visible()
    page.locator("#next").click()
    expect(formula, "A newly displayed recommendation must typeset its formula").to_be_visible()
    page.locator("#previous").click()
    expect(formula).to_have_count(1)
    page.close()


@contextmanager
def archive_fixture(rows):
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as playwright:
        root = Path(folder)
        fixture = build_fixture(PROJECT, root / "fixture", rows)
        with serving(fixture, root / "server") as url:
            browser = playwright.chromium.launch()
            try:
                yield browser, url
            finally:
                browser.close()


def test_late_mathjax():
    with archive_fixture(fixtures()[:SIZE + 1]) as (browser, url):
        exercise_late_mathjax(browser, url)


def exercise_compact_archive(browser, url):
    page = browser.new_page(viewport={"width": 303, "height": 333})
    page.set_content(f'<style>body{{margin:0}}iframe{{display:block;width:100vw;height:100vh;border:none}}</style>'
                     f'<iframe name="archive" src="{url}/reading/"></iframe>')
    archive = page.frame(name="archive")
    card = archive.locator("#works article")
    expect(card).to_have_count(1)
    expect(archive.locator("search")).to_be_hidden()
    expect(card.locator("h2")).to_be_in_viewport()
    first = ids(archive)
    archive.locator("#next").click()
    second = ids(archive)
    assert second != first
    for width, height in [(198, 215), (180, 240), (320, 160), (303, 333)]:
        page.set_viewport_size({"width": width, "height": height})
        expect(card.locator("h2")).to_be_in_viewport()
        assert ids(archive) == second
        assert archive.evaluate("document.documentElement.scrollWidth <= innerWidth")
        archive.get_by_role("button", name="Search and filter").click()
        expect(archive.locator("search input")).to_be_focused()
        assert archive.evaluate("document.documentElement.scrollWidth <= innerWidth")
        archive.locator("search input").press("Escape")
    archive.locator("[name=page]").select_option("22")
    chosen = ids(archive)
    page.set_viewport_size({"width": 1280, "height": 800})
    expect(archive.locator("search")).to_be_visible()
    expect(archive.locator("[name=page]")).to_have_value("2")
    assert chosen[0] in ids(archive)
    page.set_viewport_size({"width": 303, "height": 333})
    expect(card).to_have_count(1)
    assert ids(archive) == chosen
    title = json.loads(card.get_attribute("data-archive"))["title"]
    toggle = archive.locator(".archive-search")
    position = toggle.bounding_box()
    for key in ("Enter", "Escape"):
        archive.get_by_role("button", name="Search and filter").click()
        archive.locator("search input").fill(title)
        assert toggle.bounding_box() == position, "Search moved when the number of matches changed"
        archive.locator("search input").press(key)
        assert archive.locator("search").is_hidden(), f"{key} reopened the search controls"
        assert archive.locator("search input").input_value() == title
        assert chosen[0] in ids(archive)
    archive.get_by_role("button", name="Search and filter").click()
    archive.locator("search input").fill("nonexistent work")
    expect(archive.locator("#empty")).to_be_visible()
    assert toggle.bounding_box() == position, "Search moved when the pager disappeared"
    archive.locator("search button").click()
    assert ids(archive) == first
    page.set_viewport_size({"width": 64, "height": 64})
    expect(archive.get_by_role("link", name="Open full reading list")).to_be_in_viewport()
    assert archive.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()


def test_compact_archive():
    with archive_fixture(fixtures()) as (browser, url):
        exercise_compact_archive(browser, url)


def exercise_published(browser, url, screenshots):
    for width in (1280, 390):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.goto(url + "/reading/")
        page.wait_for_function("document.querySelector('[name=page]').options.length > 0")
        before = ids(page)
        assert before
        card = page.locator("#works article").first
        record = json.loads(card.get_attribute("data-archive"))
        page.locator("search input").fill(record["title"])
        assert before[0] in ids(page)
        page.locator("search button").click()
        assert ids(page) == before
        page.locator("search input").fill("not present anywhere")
        assert page.locator("#empty").is_visible()
        page.locator("search button").click()
        assert ids(page) == before
        page.locator("#works mjx-container svg").first.wait_for(timeout=30000)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if screenshots:
            page.screenshot(path=str(screenshots / f"archive-{width}.png"), full_page=False)
        page.locator("#works article h2 a").first.click()
        assert page.locator("h1").count() == 1
        page.go_back()
        page.wait_for_function("document.querySelector('[name=page]').options.length > 0")
        assert ids(page) == before
        page.close()
    with browser.new_context(java_script_enabled=False) as context:
        page = context.new_page()
        page.goto(url + "/reading/")
        assert ids(page)
        assert len(ids(page)) == page.locator("#works article[data-archive]").count()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chrome", help="Path to an installed Chromium executable")
    parser.add_argument("--baseline", type=Path, help="Optional pre-refactor checkout with dependencies")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    rows = fixtures()
    with tempfile.TemporaryDirectory(prefix="reading-archive-") as directory, sync_playwright() as playwright:
        work = Path(directory)
        fixture = build_fixture(PROJECT, work / "fixture", rows)
        baseline = build_fixture(args.baseline, work / "baseline", rows) if args.baseline else None
        browser = playwright.chromium.launch(executable_path=args.chrome)
        try:
            with serving(PROJECT / "dist", work / "published-server") as url:
                exercise_published(browser, url, args.screenshots)
            with serving(fixture, work / "fixture-server") as url:
                exercise_late_mathjax(browser, url)
                exercise_compact_archive(browser, url)
                current = exercise_fixture(browser, url, rows)
            if baseline:
                with serving(baseline, work / "baseline-server") as url:
                    old = exercise_fixture(browser, url, rows, fixed=False)
                assert old == current
        finally:
            browser.close()
    print(f"PASS: published catalogue, {len(rows)} fixtures, 16 filter/sort cases and all pages"
          + (", baseline parity" if args.baseline else ""))


if __name__ == "__main__":
    main()
