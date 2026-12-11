# OmniShots project page

Project page for **OmniShots: Multi-Shot Audio-Video Generation from Multi-Modal Identities** (AAAI 2027).

Plain HTML, CSS and JavaScript with no build step. Every path is relative, so the folder works at a domain root
(`https://name.github.io/`) and in a subfolder (`https://name.github.io/omnishots/`).

## Layout

```
index.html                 the whole page
static/css/style.css       styles
static/js/main.js          video chapters, schedule bars, main results table, ablation tabs, BibTeX copy
static/images/             paper figures (teaser, method, dataset, qualitative, ablations) and og_image.jpg
static/videos/demo.mp4     demo video (23 MB) and its poster
tools/serve.py             local preview server
.nojekyll                  tells GitHub Pages to serve the files as they are
```

## Publish with GitHub Pages

Copy the contents of this folder (including `.nojekyll`) into the root of the new repository, push, then enable
Settings → Pages → Deploy from a branch → `main` / root.

## Preview locally

```
python tools/serve.py
```

and open http://localhost:8766. Use this instead of `python -m http.server`, which cannot seek inside the video, so the
chapter buttons would restart it from the beginning.

## Before the page goes public

Search `index.html` for `TODO`:

- **Paper and Code buttons**: disabled for now; replace each `<span class="button disabled">` with `<a class="button" href="...">`.
- **og:image**: link previews need an absolute URL, so set it to the deployed address.

## Updating content

- Chapter times of the demo video are the `data-t` attributes (seconds) of the buttons in the `chapters` block.
- The numbers of the main results table are the `rows` array in `main.js`; the best value per column is bolded automatically.
- The schedule bars come from the `data-video` and `data-audio` attributes (`start,end,identity` triples).
- After replacing CSS or JS, bump the `?v=` number in `index.html` so browsers do not reuse cached files.
