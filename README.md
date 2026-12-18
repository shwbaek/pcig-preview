# POSTECH Computational Imaging Group

This GitHub Pages preview reproduces the public lab website. The production website remains at [www.shbaek.com](https://www.shbaek.com/).

## Preview locally

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and open [localhost](http://127.0.0.1:8000/). No build step is required.

## Update content

- The home page lives in `index.html`. The navigation links point to folders containing their own `index.html` files.
- The publications list is in `publications/index.html`. Use a unique numeric `data-paper` for each entry. Research links can use `../publications/?paper=74` or `../publications/?topic=area3`.
- The personal profile is in `seung-hwan/index.html`. The CV link points to the maintained PDF.
- Shared images, video clips, fonts, styles, and scripts live in `assets/`. Use relative URLs so the site works in a project subdirectory.

## Preview deployment

Serve the root of the `gh-pages` branch. The site requests that search engines skip indexing. All files here are public. Keep internal lab material and drafts outside this repository.
