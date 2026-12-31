# EARTH

An art and museum discovery platform. Browse paintings, artists, museums and exhibitions, step inside a picture, listen to guides in English and Turkish, and collect museum stamps.

![EARTH home page](assets/og.jpg)

An interactive prototype by Şeyma Başyiğit.

## Features

- Artworks, artists, museums, movements, exhibitions and stories, linked to each other
- **Step Inside**: a guided camera move through each painting
- Recorded audio guides in English and Turkish, with transcripts
- Art Map with museums, exhibitions, artworks and artists
- Scan an artwork with the camera or from an image
- Collections, favourites, visit planner and a Museum Passport with stamps
- Responsive layout, keyboard support and reduced-motion support

## Run it locally

There is no build step and nothing to install. The Art Map loads its data over HTTP, so use a local server instead of opening the file directly:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Publish with GitHub Pages

1. Push these files to the `main` branch, with `index.html` at the top level.
2. Open **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, then **main** and **/ (root)**.
4. Save. The address appears on the same page when the site is ready.

For the social preview image, change `og:image` in `index.html` to the full address, such as `https://USERNAME.github.io/REPOSITORY/assets/og.jpg`.

## Structure

| Path | Contents |
| --- | --- |
| `index.html` | Page shell and meta tags |
| `css/` | `main.css` holds the design tokens and components; the other two are later layers. Keep the load order. |
| `js/data.js`, `js/catalogue.js` | Catalogue content |
| `js/pictures.js` | Picture list |
| `js/setup.js`, `js/app.js` | Catalogue preparation, routing and screens |
| `js/inside.js` | Camera moves for Step Inside |
| `js/globe.js` | Map drawing |
| `assets/`, `img/`, `stamp/`, `audio/` | Pictures, fonts, stamps and recordings |

The scripts share one global scope, so they must load in the order given in `index.html`.

## Good to know

- This is a front-end prototype. Sign-in is simulated: there is no server, the password is not stored, and all other data stays in the visitor's browser.
- Some museum photographs load from Wikimedia Commons. If one cannot load, a work from that museum's collection takes its place.
- Museum addresses use an embedded OpenStreetMap map.

## Credits

Picture sources and licences are listed on the site at `#credits`, and references at `#sources`. Museum names and logos belong to their institutions. Map drawing uses [D3](https://d3js.org) and [TopoJSON](https://github.com/topojson).
