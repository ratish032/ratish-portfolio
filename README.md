# Portfolio

Personal portfolio site for Ratish, software developer. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Edit the content

| What | Where |
| --- | --- |
| Text, projects, experience, links | `index.html` (search for `EDIT:`) |
| Typing words and terminal lines in the hero | top of `assets/js/main.js` |
| Colours and fonts | `:root` block at the top of `assets/css/styles.css` |
| Skill icons | `https://skillicons.dev/icons?i=<name>` in `index.html` ([icon list](https://skillicons.dev)) |
| Project screenshots | put images in `assets/img/` and swap the `project__visual--empty` placeholders for `<img>` tags |

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Hosted with GitHub Pages from the `main` branch root.
