#!/usr/bin/env python3
"""Refresh _data/scholar.yml from the public Google Scholar profile.

Scrapes the profile page (no API exists), reads total citations / h-index /
i10-index and the per-paper citation counts, matches paper titles to
_data/publications.yml, and rewrites _data/scholar.yml.

Exits non-zero without touching the file if the page cannot be fetched or
parsed, so a blocked request never wipes the counts. Standard library only.
"""
import datetime, html, pathlib, re, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
USER = "r3XLLrEAAAAJ"
URL = f"https://scholar.google.com/citations?user={USER}&hl=en&cstart=0&pagesize=100&sortby=pubdate"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36"


def norm(s):
    return re.sub(r"[^a-z0-9]", "", html.unescape(s).lower())


def fetch():
    req = urllib.request.Request(URL, headers={"User-Agent": UA, "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def parse(page):
    std = re.findall(r'<td class="gsc_rsb_std">(\d+)</td>', page)
    if len(std) < 6:
        raise ValueError("could not find the citation summary table")
    total, h, i10 = int(std[0]), int(std[2]), int(std[4])
    rows = re.findall(r'<a href="[^"]*" class="gsc_a_at">(.*?)</a>.*?class="gsc_a_ac gs_ibl"[^>]*>(\d*)</a>', page, re.S)
    if not rows:
        raise ValueError("could not find any publication rows")
    return total, h, i10, [(norm(t), int(c or 0)) for t, c in rows]


def local_pubs():
    text = (ROOT / "_data/publications.yml").read_text()
    out = []
    for block in re.split(r"\n(?=- key:)", text):
        k = re.search(r"- key:\s*(\S+)", block)
        t = re.search(r'title:\s*"(.*)"', block)
        if k and t:
            out.append((k.group(1), norm(t.group(1))))
    return out


def main():
    total, h, i10, rows = parse(fetch())
    counts = {}
    for key, title in local_pubs():
        for rt, c in rows:
            if rt == title or rt.startswith(title[:40]) or title.startswith(rt[:40]):
                counts[key] = c
                break
    lines = ["# Google Scholar counts. Refreshed weekly by .github/workflows/scholar.yml",
             "# (scripts/update_scholar.py); edit by hand any time.",
             f"updated: {datetime.date.today().isoformat()}",
             f"total: {total}", f"h_index: {h}", f"i10_index: {i10}", "papers:"]
    for key, c in sorted(counts.items(), key=lambda kv: -kv[1]):
        if c:
            lines.append(f"  {key}: {c}")
    (ROOT / "_data/scholar.yml").write_text("\n".join(lines) + "\n")
    print(f"total={total} h={h} i10={i10} matched={len(counts)}/{len(local_pubs())}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # keep the old file on any failure
        print(f"scholar update skipped: {e}", file=sys.stderr)
        sys.exit(1)
