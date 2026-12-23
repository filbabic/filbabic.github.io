# Filip Babić — author website

Official author portfolio and book showcase built with React, Vite, and CSS. The legacy `SkyrocketingAndroidWithKotlin_v03.pdf` is preserved at its original path.

## Develop locally

```sh
cd web
npm ci
npm run dev
```

## Publish to GitHub Pages

`npm run build` builds the Vite app, then copies the compiled site into the repository root. Commit the source and generated root `index.html`, `assets/`, `favicon.svg`, and `.nojekyll`. Pages can continue using its existing branch-based publishing source (master / root); no separate workflow is needed. The site uses hash-based routes so direct/reloaded links remain valid on static hosting.

## Public profile and contact form

Edit `web/src/config.js` for public contact and social links. Do not insert private credentials. An empty field is hidden from the site.

Create a free form at https://formspree.io/ and verify the inbox. Copy its public endpoint (`https://formspree.io/f/...`) into `profile.formEndpoint`, then build and commit. The form will submit with fetch, display success only when the service accepts the request, and handle errors. Until configured, it explicitly opens the visitor's email client with a prefilled message instead of pretending to deliver mail. Test with a real message after activation. Review privacy wording and retention settings before enabling a third-party form processor.

## Custom domain

Register an available domain with your preferred registrar. At repository Settings > Pages, use **Custom domain** after domain ownership is verified. For the apex domain, create A records at 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153. For www, create a CNAME to filbabic.github.io. For Cloudflare DNS, use DNS-only during setup. Then enable HTTPS. Follow the [official instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Do not add a CNAME file for an unowned domain.

## Art

Book mockup provided by the author. Atmospheric serpent backdrop generated for the website. The book preview is a 2.5D tilt effect on the existing transparent mockup, not a full 360-degree model.
