# Editing the market guide

Edit `content.json`, then run `python3 scripts/build-cny-guide.py` from the repository root. Commit the JSON and both generated `index.html` files to the same Draft PR. GitHub Pages serves the generated guide in Traditional Chinese at `/cny-market/` and in English at `/cny-market/en/`.

- Text fields use `{"en": "English copy", "zh": "繁體中文內容"}`. Set an unconfirmed field to `null` to keep its pending state.
- Update the `weekends` entries to revise the market programme. Fill the `vendors`, `products`, and `offers` lists only with confirmed entries. Each entry accepts a bilingual `name` and `description`, an optional absolute `url`, and an optional `image` with the fields described below.
- Add a confirmed market recruitment form URL to the Weekend Market entry’s `application` field. When empty, it uses the existing Instagram contact. The other entries link to their corresponding recruitment sections on the Campaign page.
- Add approved optimised images with repository-relative `path`, native pixel `width` and `height`, and bilingual `alt`. Use approved public-facing visuals. Keep proposal images and mock-ups out of the guide. Use `assets.map` for the approved market layout.
- Section headings, evergreen copy and structure live in `scripts/build-cny-guide.py`. Existing section anchors are used by links elsewhere on the site.
