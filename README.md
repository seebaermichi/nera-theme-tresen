# @nera-static/theme-tresen

[![Test](https://github.com/seebaermichi/nera-theme-tresen/actions/workflows/test.yml/badge.svg)](https://github.com/seebaermichi/nera-theme-tresen/actions/workflows/test.yml)
[![npm version](https://img.shields.io/npm/v/@nera-static/theme-tresen)](https://www.npmjs.com/package/@nera-static/theme-tresen)

[![Live demo: Tresen](https://img.shields.io/badge/%E2%96%B6%20Live%20demo-Tresen-d97706?style=for-the-badge)](https://nera.js.org/themes/business/tresen/)

A theme for the [Nera](https://github.com/seebaermichi/nera) static site generator, made for cafés and restaurants. A front page with a hero picture, key figures, the menu sections, the week's board, address and opening hours; menu pages built from Markdown tables, a contact page with the form, a photo page, legal pages. It is presentation only — Pug views, one stylesheet, two self-hosted webfonts and a `config/theme.yaml` of design tokens — and takes the whole contract of [`@nera-static/theme-business`](https://www.npmjs.com/package/@nera-static/theme-business), so a site switches between the two by changing `theme:` alone.

🔗 **Live demo:** [nera.js.org/themes/business/tresen/](https://nera.js.org/themes/business/tresen/)

📖 **Documentation:** [nera.js.org](https://nera.js.org)

- **"Tresen"** (German for the counter of a café or bar): picture first. The hero photograph runs across the whole width and the headline stands on an arch that rises into it. Bottle green on blush, a raspberry accent, pill-shaped buttons, everything centred. Headings in Bodoni Moda italics, text in Karla. The key figures are a ruled row, the menu sections and the child-page pictures carry the arch, a table reads as a menu card, a one-page section is a double-ruled box, the stack group is a full-width green board, and the footer is green.
- **No JavaScript** and **no third-party request**: the fonts are served from your own site, every URL the theme emits or its CSS loads is a path on your site, and it works under a `base_path`.
- **Accessible by default**: skip link, one `<main id="main">`, one `<h1>` per page, labelled navigation, visible focus, a language switch with `hreflang` and `lang`, contrast of at least 4.5:1 for every default text colour pair, no motion for visitors who asked for less.
- **Plugins are optional**: plugin output reaches a page only through *seams* you fill; without a plugin the seam renders nothing.

## Installation

```bash
npm install @nera-static/theme-tresen
```

In your site's `config/app.yaml`:

```yaml
theme: tresen
```

The theme needs **Node.js 22.12 or later** and Nera's engine, `@nera-static/core`, **4.15.0 or later** (`"nera": { "generator": ">=4.15.0" }`); an older one fails the build with a message naming the range. `npm ls @nera-static/core` shows yours, `npm update @nera-static/core` brings it up. Keep a `theme/views/` folder in your site (it holds your vendor copies and seam overrides anyway; core 4.16.0 or later also builds a themed site without one, the 4.15.0 floor relies on it being there), and remove the `nera new` starter files `theme/views/layouts/layout.pug` and `theme/views/pages/default.pug` if they still carry the `nera:scaffold-default` line, or they hide the theme's files (`nera validate` warns with `theme-shadowed`).

## Page types

Set a page's `layout` to one of these:

| `layout:` | for | renders |
|---|---|---|
| `pages/home.pug` | the front page | the hero (the `hero-media` seam, title, text, up to two buttons), facts, body, cards, the `stack-group` seam, and with `show_hours: true` a visit block: the address under `Contact details` and the opening hours under `Opening hours`, side by side |
| `pages/default.pug` | a menu section, about, legal pages, anything else | page header, facts, body, cards, opening hours under an `Opening hours` heading (with `show_hours: true`) |
| `pages/contact.pug` | the contact page | page header, body, the `contact-form` seam next to an aside with the address and the opening hours |
| `pages/list.pug` | a section index: the menu, events, a team | page header, body, one card per child page, three upright pictures across |
| `pages/gallery.pug` | the room, a photo page | page header, facts, the body laid out as an image grid |

The page header (or the home's hero title) is the page's only `<h1>`, so **start a page's Markdown at `##`**: a `#` heading would be a second `<h1>`.

**Hero.** The picture comes first and runs across the whole width; `hero.title` (else `title`) is the `<h1>`, set on an arch of the page colour that rises into the picture. `hero.text` is the line under it. `hero.cta` is a solid button, `hero.cta_secondary` an outlined one; each needs both `label` and `href`, or it is left out. **Without a picture** (the `hero-media` seam renders nothing) the hero stays one column and the arch stands on the `surface` colour under the header, so it still reads on the page.

**Cards.** `cards` is a list of `{ title, text, href }`, `href` optional (with it, the title is a link). With `cards_title` set, the list gets that `<h2>` and the card titles become `<h3>`. Each card is an arch of `surface`; on a café's front page, the menu sections.

**Facts.** `facts` is a list of up to four `{ label, value }` pairs, key figures such as "Seats: 34 and a terrace", shown as `dl.facts` under the hero (home) or the page header (default, gallery): a ruled row with the values in Bodoni italics, two per row on narrow screens. An entry without both `label` and `value` is left out, a fifth is ignored, and without a complete entry there is no list. You write the labels in the page's language, so there is no translation key.

```yaml
facts:
    - label: Kitchen
      value: 8 am – 3 pm
    - label: Cakes
      value: Baked every morning
    - label: Seats
      value: 34 and a terrace
    - label: Dogs
      value: Welcome
```

**Visit block.** With `show_hours: true` the home page ends in `div.visit`: one `div.visit__col` with the address under `Contact details`, one with the opening hours under `Opening hours`, side by side on wide screens and stacked on narrow ones. A column without its data (no address, no hours) is left out, and without either there is no block. The default page keeps the hours alone under their `Opening hours` heading.

**Child pages** (`pages/list.pug`): every page with a `layout` in the list page's language whose folder is `list_dir` (default: the list page's own folder), the list page itself left out. Sorted by `order` (numbers first, ascending), then `title`, then URL. Each card shows the `card-media` seam, the page's `title` as a link and its `description`; the picture is upright (3:4) under an arch, three across, two on narrow screens.

**Menu cards.** A Markdown table in a page body reads as a menu card: dotted rules between the rows, the last column (the price) kept on one line, bold text in Bodoni italics. A Markdown table needs a header row; leave it empty (`| | |`) and the theme hides it, so a menu needs no column headings. A header row with any text stays.

```markdown
## Plates

| | |
|---|---:|
| **Soft eggs** — two eggs, chives, buttered sourdough | 7.50 |
| **Bircher** — oats, apple, hazelnut, yoghurt | 6.80 |
```

**Two pictures side by side.** Two images in one paragraph (on one line, separated by a space) stand side by side, the first under an arch. With `@nera-static/plugin-images` each becomes a `<picture>`, which is what the rule looks for (`.page__body > p:has(> picture + picture)`).

```markdown
![Two coffees and an éclair](/images/coffee.jpg?ratio=1:1) ![A latte and pastries](/images/latte.jpg?ratio=1:1)
```

**Galleries.** `@nera-static/plugin-images` turns an image that stands alone in a paragraph, `![alt](src "Caption")`, into a `figure.nera-image` with a caption. On a gallery page the first figure spans the row (16:9), the others pair up in two columns (4:3, the second under an arch); text paragraphs between them span the whole row. Captions are centred. Without plugin-images the images stay inline and stack.

**Running text.** A blockquote is set centred in Bodoni italics, an ordered list becomes numbered steps with Bodoni numerals in the accent colour.

Frontmatter the views read:

| key | type | read by |
|---|---|---|
| `title` | string | every page (`<title>`, the `<h1>`, the card of a child page) |
| `description` | string | every page (`<meta name="description">`); the card text of a child page |
| `lead` | string | the page header (every page type but home) |
| `robots` | string | `<meta name="robots">` (else `robots` in `config/app.yaml`) |
| `lang` | string | `<html lang>`, the child pages, `t()` (else `lang` in `config/app.yaml`) |
| `slug` | string | the language switch: translations of one page share a `slug` |
| `hero` | `{ title, text, cta: { label, href }, cta_secondary: { label, href } }` | home |
| `cards`, `cards_title` | list of `{ title, text, href }`, string | home, default |
| `facts` | list of up to four `{ label, value }` | home, default, gallery |
| `show_hours` | boolean | home, default |
| `list_dir` | site path, e.g. `/menu` | list |
| `order` | number | the child pages of a list |

## Business facts: `app.business`

Address, phone and opening hours are facts about the business, not presentation, so they live in your site's `config/app.yaml` and survive a theme switch. Every key is optional:

```yaml
business:
    name: Café Lotte              # the footer's first heading; else app.name
    street: Weserstraße 41
    postal_code: '12045'
    city: Berlin
    country: Germany
    phone: '+49 30 1234567'       # a tel: link, spaces removed
    email: hello@example.org      # a plain mailto: link; leave it out to point to the contact form instead
    hours:                        # days are t() keys
        - days: Tue–Fri
          opens: '08:00'
          closes: '18:00'
        - days: Sat–Sun
          opens: '09:00'
          closes: '18:00'
        - days: Mon
          closed: true
    hours_note: Kitchen until 3 pm.   # a t() key
```

Quote times (`'08:00'`). An hours row is shown when it has `days` and either `closed: true` or both `opens` and `closes`. The address and the opening hours render nothing when their data is missing; so do their headings on the contact page. The phone number appears in the footer and on the contact page; the header shows no phone link.

**The footer** is green and centred, in three columns: the business name with the address; `Opening hours` with the hours (turn them off with `footer.show_hours: false` in `config/theme.yaml`); and the `footer-extra` seam. Below them come the legal links and the copyright line. An empty column collapses; on narrow screens the columns stack.

## Seams: where plugin output goes

A seam is a partial the theme ships empty. You fill it by putting a file with the same path into your site's `theme/views/`; your file wins over the theme's. The theme never reads plugin data itself, so a theme update cannot break on a plugin's data shape.

Plugin templates are not found automatically: publish each plugin's templates into your site first, from the site root (`npx nera-<plugin>`, for example `npx nera-contact-form`); they land in `theme/views/vendor/plugin-<name>/`.

| seam (`theme/views/…`) | where | in scope | typical override |
|---|---|---|---|
| `partials/head-extra.pug` | end of `<head>` | `app`, `meta` | canonical and alternate links |
| `partials/nav-main.pug` | inside the header's `<nav>` | `app`, `meta` | plugin-navigation |
| `partials/footer-extra.pug` | the footer's third column, before the legal links | `app`, `meta` | plugin-social-media-links |
| `partials/scripts-extra.pug` | end of `<body>` | `app`, `meta` | your own `<script type="module">` |
| `partials/hero-media.pug` | `div.hero__media` of the home hero, above the headline (hidden while empty) | `meta` | plugin-images |
| `partials/card-media.pug` | `div.card__media` of a child-page card | `item` (the child page) | plugin-images |
| `partials/contact-form.pug` | `div.contact__form` of the contact page | `app`, `meta` | plugin-contact-form |
| `partials/stack-group.pug` | the home page, after the cards | `app`, `meta` | plugin-stacks |

The overrides a café site uses, ready to copy:

```pug
//- theme/views/partials/nav-main.pug — npx nera-navigation
//- The list form, so the theme's labelled <nav> is the only <nav> around it.
include /vendor/plugin-navigation/partials/link-list-navigation
+linkListNav
```

On a multilingual site, give each language its own menu (`elements: { main_en: […], main_de: […] }` in `config/navigation.yaml`) and pass the language's folder as `rootPath`:

```pug
include /vendor/plugin-navigation/partials/link-list-navigation
+linkListNav(((app.nav || {})[`main_${meta.lang || app.lang}`] || { elements: [] }).elements, '', (meta.lang || app.lang) === app.lang ? '/' : `/${meta.lang}`)
```

```pug
//- theme/views/partials/footer-extra.pug — npx nera-social-media-links
include /vendor/plugin-social-media-links/social-media-links
```

```pug
//- theme/views/partials/contact-form.pug — npx nera-contact-form
include /vendor/plugin-contact-form/contact-form
```

```pug
//- theme/views/partials/hero-media.pug — npx nera-images
include /vendor/plugin-images/picture
+picture(meta.images && meta.images.image, { alt: meta.image_alt, class: 'hero__image', loading: 'eager' })
```

```pug
//- theme/views/partials/card-media.pug
include /vendor/plugin-images/picture
+picture(item.meta.images && item.meta.images.image, { alt: item.meta.image_alt, class: 'card__image' })
```

A page's image is its `image` frontmatter key (`frontmatter_keys: [image]` in `config/images.yaml`), its text alternative `image_alt`; `hero` holds only the hero's texts. With the hero image rendered eagerly through the seam, set `eager_first: false` in `config/images.yaml`, so it does not compete with the first Markdown image. The hero photograph is a wide band (cropped to fit, up to 38rem high) whose lower middle the arch covers, and the child-page pictures are upright, so crop an original once with plugin-images' query parameters where its subject would be cut (`image: /images/room.jpg?ratio=16:9&focus=50,40`).

```pug
//- theme/views/partials/stack-group.pug — plugin-stacks, the stack group `home`
if app.stackGroups && app.stackGroups.home && app.stackGroups.home.length
    .stack-group
        each stack in app.stackGroups.home
            article.stack-group__item
                .stack-group__body!= stack.content
                if stack.meta.title
                    p.stack-group__title= stack.meta.title
```

The stack group is whatever your site makes of it; on a café site, the week's board (a supper club, a reading, the new cake). The classes `stack-group`, `stack-group__item`, `stack-group__body` and `stack-group__title` are the theme's, styled as a full-width green board with the items in columns and each title in Bodoni italics above its text; the title is a `p`, not a heading, so the page's heading order does not depend on the group. A multilingual site reads `app.stackGroupsByLang.home[pageLang({ meta })]` instead of `app.stackGroups.home`.

**One-page sections.** `@nera-static/plugin-one-page` appends each source page to its target's body as a bare `<section>`; the theme styles every `section` directly in `div.page__body` as a double-ruled box, and needs no class from it, so leave `content_wrapper_attributes` unset. A source such as "This week" with a small menu table is the typical use on a café's front page.

## Configuration: `config/theme.yaml`

The theme's `config/theme.yaml` holds every key with a default. Your site's `config/theme.yaml` is deep-merged over it: set only what you change. Arrays (`extra_css`, `footer_links`) are replaced as a whole.

```yaml
label: Tresen
tokens:
    color:
        bg: '#f6e8e1'          # blush: the page, the hero's arch
        surface: '#ecd2c7'     # the card arches, the arch of a hero without a picture
        text: '#163a30'        # bottle green: body text, the green board, the footer's ground
        muted: '#476056'       # leads, fact labels, card text, captions, field borders
        accent: '#96284a'      # raspberry: links, buttons, the numbers of an ordered list
        accent_text: '#fff'    # text on accent (buttons)
        border: '#d6b3a5'      # the dotted rules of tables, the rules of the facts
        focus: '#1d4fb0'       # the :focus-visible outline
    font:
        body: "'Karla Variable', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"
        heading: "'Bodoni Moda Variable', Didot, 'Bodoni MT', Georgia, serif"
        mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    size:
        base: '1.0625rem'      # root font size
        measure: '36rem'       # width of running text
        width: '68rem'         # width of header, grids and footer
        radius: '999px'        # corners of buttons: pills
        space: '1.5rem'        # vertical rhythm
extra_css: []
footer_links: []
footer:
    show_hours: true
```

| key | meaning |
|---|---|
| `label` | the theme's human name |
| `tokens.<group>.<name>` | each token becomes the CSS custom property `--theme-<group>-<name>` (`_` → `-`) in an inline `<style>`. A value containing `<`, `>`, `{`, `}` or `;` is dropped, so a typo cannot break out of the rule. `theme.css` repeats every default, so the page is styled even if the `<style>` is blocked (a strict `style-src` CSP). |
| `extra_css` | stylesheets linked after `theme.css`, in order. Only root-absolute paths (`/css/custom.css`) are linked; anything else, `https://…`, `//…` and `/\…` included, or a path with a tab or line break, is ignored. |
| `footer_links` | the footer's legal links: `{ label, href }`. `label` goes through `t()`; `href` is a path or a `{ <lang>: path }` map, and an entry without a path for the page's language is left out. |
| `footer.show_hours` | `false` leaves the opening hours out of the footer |

A site in English and German with an imprint and a privacy page:

```yaml
# your site's config/theme.yaml
footer_links:
    - label: Imprint
      href: { en: /imprint.html, de: /de/impressum.html }
    - label: Privacy
      href: { en: /privacy.html, de: /de/datenschutz.html }
```

**Fonts.** The theme ships two families from `@fontsource-variable` 5.3.0, Latin subset, under `assets/fonts/tresen/` (in your output: `/fonts/tresen/`), with `font-display: swap` and relative URLs, so they work under a `base_path`: Bodoni Moda (variable in optical size, upright and italic, `bodoni-moda-latin-opsz-normal.woff2` and `bodoni-moda-latin-opsz-italic.woff2`) for headings, the brand, the fact values and the menu dishes, set in italics; Karla (variable in weight, `karla-latin-wght-normal.woff2`) for text. Both are under the SIL Open Font License 1.1; their licence texts ship beside the files (`LICENSE-bodoni-moda.txt`, `LICENSE-karla.txt`). To use another family, self-host it (the files in `theme/assets/fonts/`, an `@font-face` in your `custom.css`) and name it in `tokens.font.*`; the theme's own files are only downloaded where their families are used. Never a font CDN.

**Another colour.** The tokens carry the whole palette, so a different colour is a `tokens:` block in your `config/theme.yaml`, for example a wine bar's deep red instead of the raspberry:

```yaml
tokens:
    color:
        accent: '#7a1f2b'
```

Keep the contrast pairs listed under [Accessibility](#accessibility-and-privacy) at 4.5:1 when you change colours.

## Translations

Every string the theme renders goes through `t()` with an English key, so an English site needs nothing. For other languages add the keys under `translations.<lang>` in `config/app.yaml`:

```yaml
translations:
    en:
        language_name: English
    de:
        language_name: Deutsch
        Skip to content: Zum Inhalt springen
        Main navigation: Hauptnavigation
        Language: Sprache
        Legal: Rechtliches
        Opening hours: Öffnungszeiten
        Closed: Geschlossen
        Contact details: Kontakt
        Phone: Telefon
        Email: E-Mail
        # your footer_links labels
        Imprint: Impressum
        Privacy: Datenschutz
        # your app.business.hours days and hours_note
        Tue–Fri: Di–Fr
        Sat–Sun: Sa–So
        Mon: Mo
        Kitchen until 3 pm.: Küche bis 15 Uhr.
```

| key | where |
|---|---|
| `Skip to content` | the skip link |
| `Main navigation` | `aria-label` of the header navigation |
| `Language` | `aria-label` of the language switch |
| `Legal` | `aria-label` of the footer's legal links |
| `Opening hours` | heading of the hours in the footer, on the contact page, and on home and default pages with `show_hours: true` |
| `Closed` | an hours row with `closed: true` |
| `Contact details` | heading of the address on the contact page and in the home's visit block |
| `Phone`, `Email` | the labels before the phone number and the email address |
| `language_name` | each language's own name in the language switch (falls back to the upper-case code) |

The language switch appears when `translations` has two or more languages. For each other language it links the page with the same `slug` in that language, else that language's home page (its `index.html` with the shortest path), else leaves the language out. When no other language is left, there is no switch.

## Overriding the theme

| to change | do this | keeps theme updates for |
|---|---|---|
| a colour, a font, a width | the token in your `config/theme.yaml` | everything |
| a few CSS rules | `theme/assets/css/custom.css` + `extra_css: ['/css/custom.css']` | everything |
| where plugin output goes | override a seam | every other file |
| one partial or page type | copy it to `theme/views/<same path>` | every other file |
| the whole shell | override `layouts/layout.pug` | page types, partials, CSS |
| a new page type | `theme/views/pages/<name>.pug` with `extends ../layouts/layout.pug` | everything |

Never override `assets/css/theme.css` unless you accept losing its updates.

The layout defines these blocks, for your own page types:

| block | where | default |
|---|---|---|
| `head` | end of `<head>`, after `head-extra.pug` | empty |
| `header` | start of `<body>`, after the skip link | the site header |
| `main` | inside `main#main.site-main` | the page's content |
| `footer` | after `</main>` | the site footer |
| `scripts` | end of `<body>` | `scripts-extra.pug` |

```pug
//- theme/views/pages/event.pug
extends ../layouts/layout.pug

block main
    include ../partials/page-header.pug
    .page__body
        != content
    include ../partials/cards.pug
```

The views and partials, all part of the contract: `layouts/layout.pug`; `partials/head.pug`, `tokens.pug`, `helpers.pug`, `header.pug`, `lang-switch.pug`, `footer.pug`, `scripts.pug`, `page-header.pug` (the page's `<h1>` and lead), `cards.pug` (the `cards` of the page), `opening-hours.pug` and `address.pug` (from `app.business`), `facts.pug` (the `facts` of the page); the seams above; `pages/home.pug`, `default.pug`, `contact.pug`, `list.pug`, `gallery.pug`.

`partials/helpers.pug` defines the functions the views call: `pageLang(page)`, `sameLang(page)`, `homeHref(lang)`, `formatDate(value, lang)`, `isoDate(value)` and `hrefFor(value, lang)`. `pageLang(page)` is the page's `lang`, else the site's, else `en`, each trimmed. A layout of your own includes it first (`include ../partials/helpers.pug`). It also defines `neraTheme`, the object every Nera theme keeps its internal helpers in; it is not part of the contract.

### Classes

The theme's public classes, safe to style in your `custom.css`:

- shell: `skip-link`, `site-header`, `site-header__inner`, `site-header__brand`, `site-header__nav`, `lang-switch`, `lang-switch__list`, `lang-switch__item`, `lang-switch__link`, `site-main`, `page__header`, `page__title`, `page__lead`, `page__body`, `site-footer`, `site-footer__inner`, `site-footer__cols`, `site-footer__col`, `site-footer__heading`, `site-footer__legal`, `site-footer__copy`
- hero: `hero`, `hero__inner`, `hero__title`, `hero__text`, `hero__actions`, `hero__media`, `hero__image`, `button`, `button--secondary`
- cards: `cards`, `cards--list`, `cards__title`, `card`, `card__media`, `card__image`, `card__title`, `card__link`, `card__text`
- contact and business facts: `contact`, `contact__form`, `contact__aside`, `opening-hours`, `opening-hours__row`, `opening-hours__days`, `opening-hours__time`, `opening-hours__note`, `address`, `address__line`, `address__link`
- home and facts: `facts`, `facts__item`, `facts__label`, `facts__value`, `visit`, `visit__col`, and the stack group a site fills the `stack-group` seam with: `stack-group`, `stack-group__item`, `stack-group__body`, `stack-group__title`
- gallery: `gallery`

The theme's own custom properties carry its prefix (`--tresen-accent`, `--tresen-arch`, …); they are internal. Set the `--theme-*` tokens instead.

The plugin classes the theme styles, all optional peer dependencies:

| plugin | peer range | classes |
|---|---|---|
| `@nera-static/plugin-contact-form` | `^2.0.0` | `contact-form` and its elements (`__intro`, `__field`, `__label`, `__label--checkbox`, `__label--radio`, `__label-text`, `__input`, `__input--textarea`, `__input--select`, `__input--checkbox`, `__input--radio`, `__input--error`, `__options`, `__consent`, `__status`, `__submit`); never `__decoy` or `__recipient`, which must stay hidden |
| `@nera-static/plugin-images` | `^1.0.2` | `nera-image`, `nera-image__caption` |
| `@nera-static/plugin-navigation` | `^3.1.0` | `nav`, `nav--list`, `nav__item`, `nav__link`, `nav__link--active`, `nav__link--active-path` — only inside `.site-header__nav`; keep the plugin's default class names |
| `@nera-static/plugin-social-media-links` | `^3.0.0` | `social-media-links`, `social-media-links__list`, `__item`, `__link`, `__icon`, `__label` — only inside `.site-footer` |

`@nera-static/plugin-stacks` and `@nera-static/plugin-one-page` need no peer: the stack group's classes are the theme's own, and one-page sections are bare `<section>` elements.

## What your site must do

The theme guarantees its own markup. Your content and the plugin output are yours; for `nera check` to report nothing:

1. Keep a `theme/views/` folder (optional with core 4.16.0 or later), and delete the `nera:scaffold-default` starter files from it.
2. Publish every plugin template you use (`npx nera-<plugin>`) and fill the seams; keep plugin-navigation's default class names and call `+linkListNav` (with `rootPath` for a language folder).
3. plugin-contact-form: every build copies its client script to `/_nera/contact-form.js`, which the published form loads; the theme itself ships none. Give every field a `label`.
4. Load no icon font from another host (plugin-social-media-links 3 no longer ships `fontawesome-cdn-link.pug`; delete an old copy); set `open_in_new_tab: false` in `config/social-media-links.yaml`.
5. Set `footer_links` to your imprint and privacy pages, per language, with labels the legal checks recognise (`Imprint`/`Impressum`, `Privacy`/`Datenschutz`); legal texts cite § 5 DDG and the TDDDG, not the TMG or TTDSG.
6. Translate every theme key, `language_name` per language, your `footer_links` labels and the `days` and `hours_note` of your opening hours.
7. Start page bodies at `##`, give every image an `alt`, and the translations of one page the same `slug`.

`test/site/` in this repository is a complete example: the café "Café Lotte" in English and German, with menu pages built from Markdown tables, the week's board from plugin-stacks and a one-page section "This week" on the home page, every step above applied, checked in CI with every `nera check` rule on. **Its photographs are not covered by the MIT licence of this repository:** they are from [Unsplash](https://unsplash.com) and used under the [Unsplash License](https://unsplash.com/license); `test/site/CREDITS.md` names the photographer of each. They are not part of the npm package.

## Accessibility and privacy

- Skip link first, one `<main id="main">`, one `<h1>`, no skipped heading level, every theme `<nav>` labelled, `<html lang>` always set, a zoomable viewport, no `target="_blank"`.
- `:focus-visible` gets a 3px outline in the `focus` colour, in the `bg` colour on the green board and the green footer. No animation, no smooth scrolling; the few transitions run only for visitors without a reduced-motion preference.
- The default colour pairs of text reach at least 4.5:1: `text` on `bg` 10.4 and on `surface` 8.7, `muted` 5.7 and 4.8, `accent` 6.5 and 5.4, `accent_text` on `accent` 7.8, `focus` on `bg` 6.3; on the green board and footer `bg` on `text` 10.4. The border of a contact-form field is drawn in `muted`, 6.6:1 on the field, so the control's edge passes WCAG 1.4.11 (3:1); the other hairlines use `border` and are decoration.
- No JavaScript, no cookies or device storage, no request to another host: the fonts come from your own site. Narrow screens are handled by CSS alone: the header navigation scrolls sideways, the grids and the footer columns stack.

## Versioning

The theme follows semantic versioning over its contract: view, partial, seam and block paths; token names and every `config/theme.yaml` key; the `t()` keys; the frontmatter and `app.*` keys it reads (`app.business` included); the public classes; the plugin classes it styles.

| change | release |
|---|---|
| remove or rename any of these, change an element or its nesting under a public class, change what a key means, raise the `nera.generator` floor, drop a plugin major | major |
| add a view, seam, block, token, key or class; add a plugin major to a peer range; change a token's default | minor (a new `t()` key is named in the [changelog](CHANGELOG.md)) |
| a CSS or markup fix that keeps the contract, an accessibility fix, docs | patch |

## Development

```bash
npm ci
npm run lint
npm test           # builds the fixture site in temporary copies and checks it (npm run test:watch watches)
```

The first run encodes the fixture's photographs into `test/site/.nera-cache` (a minute or two); later runs reuse it. To look at the fixture site: `cd test/site && npx nera build && npx nera serve`. `npm run lint` runs [`nera-stan`](https://www.npmjs.com/package/@nera-static/stan), the Nera style check. See the [Nera contributing guide](https://github.com/seebaermichi/nera/blob/main/CONTRIBUTING.md) and the [style guide](https://nera.js.org/docs/style-guide/).

## License

MIT. Bodoni Moda and Karla under `assets/fonts/tresen/` are under the SIL Open Font License 1.1 (`LICENSE-bodoni-moda.txt` and `LICENSE-karla.txt` beside them). The photographs of the fixture site (`test/site/theme/assets/images/`) are under the Unsplash License; see `test/site/CREDITS.md`.
