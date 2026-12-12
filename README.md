# Portfolio site

Jekyll site for GitHub Pages, live at https://blake.boston. The repo is `bos-tn/bos-tn.github.io`, and GitHub builds the site on every push to `main`. The custom domain is set in `CNAME` and registered through Namecheap.

## Layout

| Path | Contents |
|---|---|
| `index.md` | Home page |
| `projects.md`, `systems.md` | Project tables for the two sections |
| `consulting.md`, `resume.md`, `about.md` | Other top-level pages |
| `_projects/<slug>.md` | One case study per entry |
| `assets/projects/<slug>/` | Hero and figures for each entry |
| `assets/consulting/`, `assets/images/` | Images for the consulting and about pages |
| `assets/docs/resume.pdf` | One-page resume, the only download on the site |
| `review/` | Unlisted client review pages |

Raw project files and working notes live in `OneDrive\Documents\Claude\Projects\Portfolio`, never here. Only cleaned, selected assets go in this repo.

## Adding an entry

Run `python tools/new_entry.py <slug> "<Entry title>"` from the Portfolio folder. It creates `_projects/<slug>.md` and `assets/projects/<slug>/` here. Keep `published: false` until the entry is reviewed, then set it to `true`, commit, and push. The repo is public, so a draft can still be read on GitHub.

## Preview locally

```
gem install jekyll kramdown-parser-gfm
jekyll serve --unpublished
```

Then open http://localhost:4000.
