# On The Run Landscape Management — website

Domain: https://ontherunlandscapemanagement.com

Static site: plain HTML/CSS/JS, no build step.

## Run it locally
Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploying
Pushing to `main` on GitHub deploys automatically through Cloudflare.
Cloudflare runs `sh build.sh`, which copies the served files into `dist/`.

## Layout
```
index.html            page markup (all sections)
css/styles.css        styles, brand colors at the top (:root)
js/main.js            scroll effects, gallery, lightbox, Christmas lights
js/gallery-data.js    list of gallery photos (category, paths, sizes)
assets/img/<category>/        full-size cropped photos
assets/img/<category>/thumb/  720px thumbnails for the grid
assets/business-card.jpg      reference crop of the business card
img/                  original screenshots (untouched; not used by the site)
```

## Adding Christmas light photos
1. Put the photos in `assets/img/christmas/` (crop off any phone UI first).
2. List them in `XMAS_PHOTOS` at the top of `js/main.js`:
   ```js
   const XMAS_PHOTOS = [
     { src: "assets/img/christmas/house-1.jpg", alt: "Roofline lights on a two-story home" },
   ];
   ```
   The "coming soon" placeholder disappears automatically.

## Before going live
- The domain is already set in `index.html` (canonical URL and link-preview tags), `robots.txt` and `sitemap.xml`. After it's live, test a link preview by texting yourself the URL.
- Instagram link is commented out in the footer of `index.html` until we have the URL. Facebook is set.
- The logo is a vector recreation of the business card. Swap in the original logo file if Matt has one.
- Confirm the service area (Forney, Rockwall, Terrell, Dallas comes from the photo locations).
