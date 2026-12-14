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
| `lab.html`, `_includes/lab-launcher.html` | Standalone 3D tour at `/lab/` and its homepage window |
| `_data/lab.yml`, `assets/lab/` | Bench notes, graphics, navigation, and local Three.js module |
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

## The lab

Use WASD to move, drag or press the arrow keys to look around, and press E near a bench. You can also click or tap a project. M opens a map with shortcuts to each bench. On a touch screen the directional pad moves you. Escape closes the active window. If WebGL is unavailable, the map opens as a list of project files.

The homepage loads the tour only when opened. Jekyll fills in each file from its project front matter. To add a station, add the slug, short label, bench note and second figure to `_data/lab.yml`, then add its model and position in the same order in `assets/lab/benches.js`. Put the figure in that project's asset directory. Check the interaction bounds in `tour.js` and test both the walking route and the map shortcut. Keep unpublished work out of the public lab files.

The room uses procedural geometry and textures plus the existing project images. Three.js 0.160.1 is served locally from `assets/lab/vendor/` with its MIT license. No JavaScript build step is required.
