# gprashant17.github.io

Personal academic site, built with Jekyll on GitHub Pages. Everything that
changes often lives in `_data/`; the layout and styling live in a handful of
files you rarely need to touch.

## Editing content

| What | Where |
| --- | --- |
| Intro, research question, bio | `_pages/about.md` (the question is in the front matter) |
| Papers (title, authors, venue, links, BibTeX, tags) | `_data/publications.yml` |
| Citation counts, h-index, i10-index | `_data/scholar.yml` (auto-refreshed, see below) |
| Projects grid | `_data/projects.yml` |
| News | `_data/news.yml` (newest first) |
| Education and experience | `_data/timeline.yml` |
| Name, role, email, social links | `_config.yml` under `author:` |
| Profile photo | `images/profile.jpg` (square) |
| Thumbnails for papers and projects | `images/thumbs/<name>.jpg` (960 px wide, 16:9 looks best) |
| CV | `cv/` PDF, referenced from `_pages/cv.md` |

Tags are `llm`, `rl` and `sci`; their display names are in `_data/tags.yml`.

## Citation counts

`.github/workflows/scholar.yml` runs `scripts/update_scholar.py` every Monday
(or on demand from the Actions tab). It scrapes the public Google Scholar
profile, matches titles to `_data/publications.yml`, rewrites
`_data/scholar.yml` and commits it if anything changed. If Scholar blocks the
request, the run is skipped and the previous numbers stay. You can also run the
script locally or edit the file by hand.

## Layout

- `_layouts/default.html`: page shell with the sidebar (`_includes/sidebar.html`).
- `_layouts/home.html`: the one-page home (about, publications, projects, news, timeline).
- `_includes/publication.html`: one paper row; `_includes/publications-list.html`: the full list with filters.
- `assets/css/site.css`, `assets/js/site.js`: styles, dark mode, scroll-spy, filters, BibTeX toggles and the lattice animation.

## Local preview

```
bundle install
bundle exec jekyll serve
```

Then open http://127.0.0.1:4000.
