# LivePDF website

LivePDF turns a PDF brochure into one people can turn, open and walk through. This is the website, with a working sample.

Live: https://livepdf-website.vercel.app

## What is here

| Path | What it is |
| --- | --- |
| `index.html`, `css/`, `js/` | The site. Plain HTML, CSS and JavaScript modules, no build step. |
| `brand.html`, `logo/` | Logo, colours and type. |
| `img/` | Pictures rendered from the 3D models. |
| `pdf/tamarind-court-livepdf.pdf` | The interactive PDF. Open it in Edge or Chrome on a computer. |
| `pdf/tamarind-court-tap.pdf` | The version for phones, which works by tapping links. |

## Run it

```sh
npx serve .
```

Opening `index.html` straight from the disk does not work, because the scripts are modules.

## Before taking enquiries

Set `CONTACT_EMAIL` at the top of `js/main.js`. Until then the form only writes a brief to copy.

## Credits

Some furniture, plants and surfaces are scans from [Poly Haven](https://polyhaven.com), shared under CC0. Tamarind Court, its homes and the places on its map are invented.
