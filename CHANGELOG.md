# Changelog

All notable changes to `@nera-static/theme-tresen` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and the theme follows [semantic versioning](https://semver.org/) over its contract (see the README).

## [1.2.0] - 2027-01-01

### Changed

-   The peer range of the optional `@nera-static/plugin-images` is `^1.1.1` (was `^1.0.2`), the first version without `cheerio`, whose current release depends on a vulnerable `domutils`. It requires Node.js 22.12 or later, like the theme. No change to views, styles, classes or `config/theme.yaml`.

## [1.1.0] - 2026-12-27

### Changed

-   The peer range of the optional `@nera-static/plugin-contact-form` is `^2.1.0` (was `^2.0.0`), so the theme is tested with the version whose `subject_field` lets a form field supply the email's subject. No change to views, styles, classes or tokens. `npm update` moves the theme and the plugin together; to use `subject_field`, publish the form's template again with `npx nera-contact-form --force`.

## [1.0.2] - 2026-12-08

### Changed

-   README: a live-demo badge under the title and a "Live demo" line before the documentation link, both pointing to [nera.js.org/themes/business/tresen/](https://nera.js.org/themes/business/tresen/): the demo nera.js.org builds from `@nera-static/starter-business` with `--variant tresen`. No change to views, styles or tokens.

## [1.0.1] - 2026-12-07

### Fixed

-   README: "Accessibility and privacy" names the contrast of the contact-form field border (`muted`, 6.6:1 on the field, WCAG 1.4.11), which 1.0.0's README left out. No change to views, styles or tokens.

## [1.0.0] - 2026-12-07

### Added

-   The "Tresen" business theme for cafés and restaurants: picture first, the headline on an arch rising into the hero photograph, bottle green on blush, a raspberry accent, pill-shaped buttons, everything centred. `views/`, `assets/css/theme.css`, `config/theme.yaml` and two self-hosted webfonts, presentation only — no JavaScript, no third-party request.
-   The whole contract of `@nera-static/theme-business` 3.0.0 (its views are those of 2.1.0), so a site switches between the two by changing `theme:` alone: the page types `pages/home.pug`, `default.pug`, `contact.pug`, `list.pug` and `gallery.pug`; the shell `layouts/layout.pug` with the blocks `head`, `header`, `main`, `footer` and `scripts`; the partials `head.pug`, `tokens.pug`, `helpers.pug`, `header.pug`, `lang-switch.pug`, `footer.pug`, `scripts.pug`, `page-header.pug`, `cards.pug`, `address.pug`, `opening-hours.pug` and `facts.pug`; the seams `head-extra.pug`, `nav-main.pug`, `footer-extra.pug`, `scripts-extra.pug`, `hero-media.pug`, `card-media.pug`, `contact-form.pug` and `stack-group.pug`; `facts` frontmatter, the visit block on the home page, `app.business` and styles for `@nera-static/plugin-one-page` sections. No phone link in the header.
-   The look: the hero always one column with the picture above the headline, and without a picture the arch on `surface`; facts as a ruled row; `cards` and the child-page pictures under arches; Markdown tables as menu cards with dotted rules and an empty header row hidden; two pictures in one paragraph side by side; blockquotes in Bodoni italics and ordered lists as numbered steps with Bodoni numerals; a one-page section as a double-ruled box; the stack group as a full-width green board; a green footer.
-   Tokens: the sixteen of the Nera themes, with Tresen's defaults; keys `label`, `tokens`, `extra_css`, `footer_links`, `footer.show_hours`.
-   `t()` keys: `Skip to content`, `Main navigation`, `Language`, `Legal`, `Opening hours`, `Closed`, `Contact details`, `Phone`, `Email`.
-   Fonts from `@fontsource-variable` 5.3.0, Latin, under the SIL Open Font License 1.1, in `assets/fonts/tresen/` with their licence texts: Bodoni Moda (optical size, upright and italic) for headings, Karla (weight) for text.
-   Optional peers, styled when present: `@nera-static/plugin-contact-form` `^2.0.0`, `plugin-images` `^1.0.2`, `plugin-navigation` `^3.1.0`, `plugin-social-media-links` `^3.0.0`.
